// Gate M5 5.2 [H] & 5.4: kontrak reverse proxy dan cache publik di CI.
//
// Menjalankan server hasil build (.output) dengan TRUST_PROXY=true dan
// PUBLIC_CACHE_TTL pendek (bawaan 2 detik) di belakang reverse proxy lokal
// yang menerapkan kontrak deploy/Caddyfile + cache bersama berkunci
// Host + path + query:
//
//   A. Kontrak proxy (5.2, usulan M5-H):
//      - /api/internal/* diblokir proxy (404), termasuk API agent n8n
//      - X-Forwarded-Proto: https -> login admin butuh Origin https://,
//        cookie sesi ber-atribut Secure + HttpOnly + SameSite=Lax, satu POST
//        terautentikasi lolos cek Origin
//      - X-Forwarded-For ditambahkan proxy di kanan (nilai palsu klien tidak
//        menimpa); rate limit login memakai IP klien asli, bukan IP proxy
//      - x-request-id diteruskan saat TRUST_PROXY=true
//   B. Cache reverse proxy (5.4, usulan M5-D):
//      - Kunci cache = Host + path + query (dua domain dan dua query tidak
//        saling tertukar); cookie blog_admin dan status 404 (no-store) melewati
//        cache
//      - Gate paralel M2 dijalankan ulang melewati cache
//   C. Artikel terjadwal melewati cache (5.4):
//      - Sebelum jadwal: 404 (no-store, tidak di-cache) dan beranda (di-cache)
//        belum memuat artikel
//      - Setelah jadwal: URL artikel langsung 200; beranda menampilkan artikel
//        paling lambat TTL setelah published_at
//
//   pnpm build && pnpm --filter @framework/web gate:proxy
import http from 'node:http'
import { requestWithHost, startBuiltServer } from './lib/built-server.mjs'

const appPort = process.env.GATE_PROXY_APP_PORT ?? '3994'
const proxyPort = Number(process.env.GATE_PROXY_PORT ?? '3995')
const cacheTtlSec = Number(process.env.GATE_PROXY_CACHE_TTL ?? '2')
const adminHost = process.env.ADMIN_HOST
const email = process.env.ADMIN_EMAIL ?? 'admin@local.test'
const password = process.env.ADMIN_PASSWORD

if (!adminHost || !password || !process.env.ADMIN_SESSION_SECRET) {
  console.error('[gate-proxy] ADMIN_HOST, ADMIN_SESSION_SECRET, dan ADMIN_PASSWORD wajib diisi')
  process.exit(1)
}

const SESSION_COOKIE = /(?:^|;\s*)blog_admin=/
const S_MAXAGE = /(?:^|,\s*)s-maxage=(\d+)/i

/**
 * Reverse proxy lokal dengan kontrak Caddyfile + cache HTTP bersama
 * berkunci Host + path + query. Header `x-test-client-ip` hanya dipakai
 * harness uji ini untuk menyimulasikan dua IP klien berbeda dan dihapus
 * sebelum diteruskan ke aplikasi.
 */
function startCachingProxy(targetPort) {
  const cache = new Map()

  const proxy = http.createServer((req, res) => {
    const rawUrl = req.url ?? '/'
    const pathOnly = rawUrl.split('?')[0] ?? '/'
    if (pathOnly === '/api/internal' || pathOnly.startsWith('/api/internal/')) {
      res.writeHead(404, { 'content-type': 'text/plain' })
      res.end('Not Found')
      return
    }

    const host = (req.headers.host ?? '').toLowerCase()
    const method = req.method ?? 'GET'
    const cookie = req.headers.cookie ?? ''
    const isCacheableMethod = method === 'GET' || method === 'HEAD'
    const hasAdminCookie = SESSION_COOKIE.test(cookie)
    const cacheKey = `${host} ${rawUrl}`

    if (isCacheableMethod && !hasAdminCookie) {
      const hit = cache.get(cacheKey)
      if (hit && hit.expiresAt > Date.now()) {
        res.writeHead(hit.status, { ...hit.headers, 'x-cache': 'HIT' })
        res.end(method === 'HEAD' ? undefined : hit.body)
        return
      }
      if (hit) cache.delete(cacheKey)
    }

    const simIp = typeof req.headers['x-test-client-ip'] === 'string'
      ? req.headers['x-test-client-ip']
      : (req.socket.remoteAddress ?? '127.0.0.1')
    const clientXff = typeof req.headers['x-forwarded-for'] === 'string' ? req.headers['x-forwarded-for'] : ''
    // Tambahkan IP klien asli di paling kanan (seperti nginx $proxy_add_x_forwarded_for):
    // menguji bahwa aplikasi mengambil entri paling kanan dan mengabaikan spoofing di kiri.
    const forwardedFor = clientXff ? `${clientXff}, ${simIp}` : simIp

    const upstreamHeaders = { ...req.headers }
    delete upstreamHeaders['x-test-client-ip']
    upstreamHeaders['x-forwarded-proto'] = 'https'
    upstreamHeaders['x-forwarded-for'] = forwardedFor

    const upstream = http.request(
      { host: '127.0.0.1', port: targetPort, path: rawUrl, method, headers: upstreamHeaders },
      (upRes) => {
        const chunks = []
        upRes.on('data', (chunk) => chunks.push(chunk))
        upRes.on('end', () => {
          const body = Buffer.concat(chunks)
          const status = upRes.statusCode ?? 502
          const cc = String(upRes.headers['cache-control'] ?? '')
          const canStore = isCacheableMethod
            && !hasAdminCookie
            && !/\b(?:no-store|private)\b/i.test(cc)
            && /\bpublic\b/i.test(cc)
          const match = canStore ? cc.match(S_MAXAGE) : null
          const ttl = match ? Number(match[1]) : 0

          let cacheStatus = 'BYPASS'
          if (canStore && ttl > 0) {
            cache.set(cacheKey, { status, headers: upRes.headers, body, expiresAt: Date.now() + ttl * 1000 })
            cacheStatus = 'MISS'
          }
          res.writeHead(status, { ...upRes.headers, 'x-cache': cacheStatus })
          res.end(method === 'HEAD' ? undefined : body)
        })
      },
    )
    upstream.on('error', (error) => {
      res.writeHead(502, { 'content-type': 'text/plain' })
      res.end(error.message)
    })
    req.pipe(upstream)
  })

  return new Promise((resolve, reject) => {
    proxy.on('error', reject)
    proxy.listen(proxyPort, '127.0.0.1', () => {
      resolve({
        cache,
        stop: () => new Promise((done) => proxy.close(() => done())),
      })
    })
  })
}

const failures = []
let passed = 0
function check(label, condition, detail = '') {
  if (condition) passed++
  else failures.push(`${label}${detail ? `: ${detail}` : ''}`)
}

function sessionCookie(response) {
  const setCookie = [response.headers['set-cookie'] ?? []].flat()
  const found = setCookie.find((c) => c.startsWith('blog_admin='))
  return found ? { header: found.split(';')[0], raw: found } : null
}

const httpsOrigin = `https://${adminHost}`
function adminViaProxy(path, { method = 'GET', body, cookie, origin = httpsOrigin, clientIp = '198.51.100.1', spoofXff, requestId } = {}) {
  const headers = { 'x-test-client-ip': clientIp }
  if (method !== 'GET' && origin) headers.origin = origin
  if (cookie) headers.cookie = cookie
  if (spoofXff) headers['x-forwarded-for'] = spoofXff
  if (requestId) headers['x-request-id'] = requestId
  return requestWithHost(proxyPort, { method, path, host: adminHost, headers, body })
}

const SITES = {
  'tekno.localhost': {
    title: /<title>[^<]*Kabar Tekno[^<]*<\/title>/,
    markers: ['class="tpl tpl-magazine"', '.tpl-magazine{--color-primary:#0f62fe', '/media/kabar-tekno/logo.svg', '>Gadget</a>', 'Kabar Tekno'],
    paths: [['/', 200], ['/review/ponsel-lipat-makin-murah', 200], ['/category/gadget', 200], ['/tag/android', 200], ['/search?q=ponsel', 200], ['/tidak/ada', 404]],
  },
  'kuliner.localhost': {
    title: /<title>[^<]*Dapur Nusantara[^<]*<\/title>/,
    markers: ['class="tpl tpl-news"', '.tpl-news{--color-primary:#b3261e', '/media/dapur-nusantara/logo.svg', '>Resep</a>', 'Dapur Nusantara'],
    paths: [['/', 200], ['/sumatera/rendang-padang-empuk', 200], ['/category/resep', 200], ['/p/kontak', 200], ['/search?q=rendang', 200], ['/tidak/ada', 404]],
  },
}

const server = await startBuiltServer({
  port: appPort,
  label: 'gate-proxy',
  env: { TRUST_PROXY: 'true', PUBLIC_CACHE_TTL: String(cacheTtlSec), AGENT_API_TOKEN: '' },
})
let proxy
try {
  if (server.response?.status !== 200) throw new Error(`server/database tidak siap (${server.healthUrl} -> ${server.response?.status ?? 'tidak menjawab'})`)
  proxy = await startCachingProxy(appPort)

  // === A. Kontrak proxy (5.2, usulan M5-H) ===
  let r = await requestWithHost(proxyPort, { path: '/api/internal/tls-ask?domain=tekno.localhost', host: 'tekno.localhost' })
  check('proxy: /api/internal/* diblokir 404', r.status === 404, String(r.status))
  // API agent (otomasi n8n): diblokir proxy walau membawa token; langsung ke app
  // (jaringan compose) route-nya ada (503 karena AGENT_API_TOKEN tidak diisi di gate ini).
  const agentPath = '/api/internal/agent/sites/kabar-tekno/context'
  r = await requestWithHost(proxyPort, { path: agentPath, host: 'tekno.localhost', headers: { authorization: `Bearer ${'x'.repeat(40)}` } })
  check('proxy: /api/internal/agent/* diblokir 404', r.status === 404, String(r.status))
  r = await requestWithHost(appPort, { path: agentPath, host: 'app:3000' })
  check('app langsung: /api/internal/agent/* ada (503 tanpa token di env), bukan 404', r.status === 503, String(r.status))

  r = await adminViaProxy('/api/admin/login', { method: 'POST', body: { email, password }, origin: `http://${adminHost}` })
  check('proxy: login Origin http:// ditolak 403 saat X-Forwarded-Proto=https', r.status === 403 && !sessionCookie(r), String(r.status))

  const reqId = 'proxy-gate-req-12345'
  r = await adminViaProxy('/api/admin/login', { method: 'POST', body: { email, password }, requestId: reqId })
  const cookie = sessionCookie(r)
  check('proxy: login Origin https:// 200 dengan cookie sesi', r.status === 200 && cookie !== null, `${r.status} ${r.body.slice(0, 120)}`)
  check('proxy: cookie sesi ber-atribut Secure + HttpOnly + SameSite=Lax', /\bsecure\b/i.test(cookie?.raw ?? '') && /\bhttponly\b/i.test(cookie?.raw ?? '') && /samesite=lax/i.test(cookie?.raw ?? ''), cookie?.raw)
  check('proxy: x-request-id diteruskan saat TRUST_PROXY=true', r.headers['x-request-id'] === reqId, String(r.headers['x-request-id']))

  const sites = r.status === 200 ? JSON.parse(r.body).sites : []
  const tekno = sites.find((s) => s.code === 'kabar-tekno')

  // Satu POST terautentikasi lewat proxy (theme/preview tidak mengubah DB).
  r = await adminViaProxy(`/api/admin/sites/${tekno?.id}/theme`, { cookie: cookie?.header })
  const theme = r.status === 200 ? JSON.parse(r.body) : null
  const magazine = theme?.templates?.find((t) => t.key === 'magazine')
  r = await adminViaProxy(`/api/admin/sites/${tekno?.id}/theme/preview`, {
    method: 'POST',
    cookie: cookie?.header,
    body: { templateKey: 'magazine', draft: { tokens: magazine?.config?.tokens ?? {}, options: magazine?.config?.options ?? {}, layouts: {} } },
  })
  check('proxy: POST terautentikasi lolos cek Origin https://', r.status === 200, `${r.status} ${r.body.slice(0, 120)}`)

  r = await adminViaProxy('/api/admin/logout', { method: 'POST', cookie: cookie?.header })
  check('proxy: POST logout lolos cek Origin https://', r.status === 200, String(r.status))

  // Rate limit memakai IP klien asli (entri paling kanan X-Forwarded-For):
  // spoofing di kiri tidak membypass limit, dan IP klien lain tetap dilayani.
  const victim = `proxy-rl-${Date.now()}@local.test`
  for (let i = 0; i < 5; i++) {
    await adminViaProxy('/api/admin/login', {
      method: 'POST',
      body: { email: victim, password: 'salah-salah-salah' },
      clientIp: '198.51.100.10',
      spoofXff: `203.0.113.${i + 1}`,
    })
  }
  r = await adminViaProxy('/api/admin/login', {
    method: 'POST',
    body: { email: victim, password: 'salah-salah-salah' },
    clientIp: '198.51.100.10',
    spoofXff: '203.0.113.99',
  })
  check('proxy: rate limit IP A tetap 429 meski X-Forwarded-For klien dipalsukan', r.status === 429 && Number(r.headers['retry-after']) > 0, `${r.status} ${r.headers['retry-after']}`)

  r = await adminViaProxy('/api/admin/login', {
    method: 'POST',
    body: { email: victim, password: 'salah-salah-salah' },
    clientIp: '198.51.100.20',
  })
  check('proxy: rate limit IP B terpisah dari IP A (401, bukan 429)', r.status === 401, String(r.status))

  // === B. Cache reverse proxy (5.4, kunci Host + path + query) ===
  const t1 = await requestWithHost(proxyPort, { path: '/', host: 'tekno.localhost' })
  const t2 = await requestWithHost(proxyPort, { path: '/', host: 'tekno.localhost' })
  check('cache: GET publik pertama MISS, kedua HIT', t1.status === 200 && t1.headers['x-cache'] === 'MISS' && t2.status === 200 && t2.headers['x-cache'] === 'HIT', `${t1.headers['x-cache']} -> ${t2.headers['x-cache']}`)

  const k1 = await requestWithHost(proxyPort, { path: '/', host: 'kuliner.localhost' })
  check('cache: kunci memuat Host (kuliner tidak mendapat cache tekno)', k1.status === 200 && k1.headers['x-cache'] === 'MISS' && k1.body.includes('Dapur Nusantara') && !k1.body.includes('Kabar Tekno'), String(k1.headers['x-cache']))

  const q1 = await requestWithHost(proxyPort, { path: '/search?q=ponsel', host: 'tekno.localhost' })
  const q2 = await requestWithHost(proxyPort, { path: '/search?q=android', host: 'tekno.localhost' })
  const q1Hit = await requestWithHost(proxyPort, { path: '/search?q=ponsel', host: 'tekno.localhost' })
  check('cache: kunci memuat query (?q= berbeda -> MISS, sama -> HIT)', q1.headers['x-cache'] === 'MISS' && q2.headers['x-cache'] === 'MISS' && q1Hit.headers['x-cache'] === 'HIT', `${q1.headers['x-cache']},${q2.headers['x-cache']},${q1Hit.headers['x-cache']}`)

  const withCookie = await requestWithHost(proxyPort, { path: '/', host: 'tekno.localhost', headers: { cookie: 'blog_admin=dummy' } })
  check('cache: request dengan cookie blog_admin melewati cache', withCookie.headers['x-cache'] === 'BYPASS' && withCookie.headers['cache-control'] === 'private, no-store', `${withCookie.headers['x-cache']} ${withCookie.headers['cache-control']}`)

  const nf1 = await requestWithHost(proxyPort, { path: '/tidak/ada', host: 'tekno.localhost' })
  const nf2 = await requestWithHost(proxyPort, { path: '/tidak/ada', host: 'tekno.localhost' })
  check('cache: 404 (no-store) tidak pernah di-cache', nf1.status === 404 && nf1.headers['x-cache'] === 'BYPASS' && nf2.headers['x-cache'] === 'BYPASS', `${nf1.headers['x-cache']},${nf2.headers['x-cache']}`)

  // Gate paralel M2 melewati cache.
  const foreignOf = (h) => Object.entries(SITES).filter(([x]) => x !== h).flatMap(([, s]) => s.markers)
  const jobs = Array.from({ length: 10 }, () =>
    Object.entries(SITES).flatMap(([host, site]) => site.paths.map(([path, status]) => ({ host, path, status })))).flat()
  for (let i = jobs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[jobs[i], jobs[j]] = [jobs[j], jobs[i]]
  }
  let next = 0
  let cacheHits = 0
  const parallelErrors = []
  async function worker() {
    while (next < jobs.length) {
      const job = jobs[next++]
      const res = await requestWithHost(proxyPort, { path: job.path, host: job.host })
      if (res.headers['x-cache'] === 'HIT') cacheHits++
      const site = SITES[job.host]
      if (res.status !== job.status || !site.title.test(res.body) || site.markers.some((m) => !res.body.includes(m)) || foreignOf(job.host).some((m) => res.body.includes(m))) {
        parallelErrors.push(`${job.host}${job.path} (${res.status}, ${res.headers['x-cache']})`)
      }
    }
  }
  await Promise.all(Array.from({ length: 24 }, worker))
  check('cache: gate paralel M2 melewati cache tanpa kebocoran antar-site', parallelErrors.length === 0 && cacheHits > 0, `hits=${cacheHits}, errors=${parallelErrors.slice(0, 3).join('; ')}`)

  // === C. Artikel terjadwal melewati cache (tampil <= TTL setelah published_at) ===
  r = await adminViaProxy('/api/admin/login', { method: 'POST', body: { email, password }, clientIp: '198.51.100.30' })
  const adminCookie = sessionCookie(r)?.header
  r = await adminViaProxy(`/api/admin/sites/${tekno?.id}/categories`, { cookie: adminCookie, clientIp: '198.51.100.30' })
  const category = r.status === 200 ? JSON.parse(r.body).find((c) => c.status === 'ACTIVE') : null
  const run = Date.now().toString(36)
  const slug = `uji-cache-jadwal-${run}`
  const title = `Uji cache terjadwal ${run}`
  const publishAt = new Date(Date.now() + 3500)
  r = await adminViaProxy(`/api/admin/sites/${tekno?.id}/articles`, {
    method: 'POST',
    cookie: adminCookie,
    clientIp: '198.51.100.30',
    body: { title, slug, excerpt: 'Artikel uji cache M5 5.4.', categoryId: category?.id, status: 'PUBLISHED', publishedAt: publishAt.toISOString(), body: { version: 1, blocks: [{ type: 'paragraph', text: 'Artikel uji cache terjadwal.' }] } },
  })
  const scheduled = r.status === 200 ? JSON.parse(r.body) : null
  const articlePath = `/${category?.slug}/${slug}`
  if (scheduled) {
    try {
      proxy.cache.clear()
      const beforePage = await requestWithHost(proxyPort, { path: articlePath, host: 'tekno.localhost' })
      const beforeHome = await requestWithHost(proxyPort, { path: '/', host: 'tekno.localhost' })
      check('jadwal+cache: sebelum jadwal URL artikel 404 BYPASS, beranda ter-cache tanpa artikel', beforePage.status === 404 && beforePage.headers['x-cache'] === 'BYPASS' && beforeHome.status === 200 && !beforeHome.body.includes(slug), `${beforePage.status}/${beforePage.headers['x-cache']}`)

      await new Promise((resolve) => setTimeout(resolve, Math.max(0, publishAt.getTime() - Date.now()) + 100))
      const afterPage = await requestWithHost(proxyPort, { path: articlePath, host: 'tekno.localhost' })
      check('jadwal+cache: URL artikel langsung 200 setelah jadwal (404 tidak di-cache)', afterPage.status === 200 && afterPage.body.includes(title), `${afterPage.status}/${afterPage.headers['x-cache']}`)

      // Tunggu sampai beranda melewati TTL cache (paling lambat TTL + margin 1 detik).
      const deadline = publishAt.getTime() + (cacheTtlSec + 1) * 1000
      let homeVisible = false
      while (Date.now() <= deadline) {
        const home = await requestWithHost(proxyPort, { path: '/', host: 'tekno.localhost' })
        if (home.status === 200 && home.body.includes(slug)) {
          homeVisible = true
          break
        }
        await new Promise((resolve) => setTimeout(resolve, 250))
      }
      const delayMs = Date.now() - publishAt.getTime()
      check(`jadwal+cache: beranda tampil paling lambat TTL (${cacheTtlSec}s) setelah published_at`, homeVisible, `${delayMs} ms setelah jadwal`)
    } finally {
      const latest = await adminViaProxy(`/api/admin/sites/${tekno?.id}/articles/${scheduled.id}`, { cookie: adminCookie, clientIp: '198.51.100.30' })
      const version = latest.status === 200 ? JSON.parse(latest.body).version : scheduled.version
      await adminViaProxy(`/api/admin/sites/${tekno?.id}/articles/${scheduled.id}/archive`, { method: 'POST', cookie: adminCookie, clientIp: '198.51.100.30', body: { version } })
    }
  } else {
    check('jadwal+cache: artikel uji berhasil dibuat', false, `${r.status} ${r.body.slice(0, 120)}`)
  }
} catch (error) {
  failures.push(String(error))
} finally {
  if (proxy) await proxy.stop()
  server.stop()
}

if (failures.length) {
  console.error(`[gate-proxy] GAGAL: ${failures.length} pemeriksaan`)
  for (const f of failures) console.error(`  - ${f}`)
  process.exitCode = 1
} else {
  console.log(`[gate-proxy] OK: ${passed} pemeriksaan kontrak proxy & cache lulus`)
}
