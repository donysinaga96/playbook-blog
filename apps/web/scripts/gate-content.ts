// Gate M5a (ADR-010, usulan K5) terhadap server hasil build.
//
// Meniru AI agent: hasil AI ditulis langsung ke database sebagai role agent
// (blog_agent), lalu dibuktikan bahwa:
//  - agent tidak bisa menulis tabel konten atau mengisi status/keputusan;
//  - hasil AI tidak tampil di web (URL artikel, home, sitemap, RSS, pencarian);
//  - hasil yang rusak tidak bisa di-approve, dan tolak = ARCHIVED;
//  - approve lewat API admin membuat artikel tampil di semua tempat itu,
//    dengan bagian referensi, sumber gambar, tautan sumber video, dan JSON-LD citation;
//  - hasil yang sudah diputuskan tidak bisa diubah agent;
//  - API internal agent (otomasi n8n, /api/internal/agent/*): token wajib,
//    konteks site, unggah gambar, masuk Antrian terbit sebagai N8N
//    (idempoten, 409 slug, 422 issues), tetap tidak tampil sebelum approve.
// Pemilik proyek tidak menulis SQL apa pun. Artikel uji diarsipkan di akhir.
//
// Koneksi agent:
//  - AGENT_DATABASE_URL (CI): login langsung sebagai role agent, sekaligus
//    membuktikan role itu bisa login;
//  - tanpa itu (lokal, role agent NOLOGIN): koneksi pemilik schema
//    (POSTGRES_USER/POSTGRES_PASSWORD/POSTGRES_DB, host PGHOST atau localhost)
//    lalu SET LOCAL ROLE <AGENT_DB_USER> di setiap transaksi.
// Butuh juga MEDIA_DIR (file gambar uji ditulis ke sana) dan env gate admin
// (ADMIN_HOST, ADMIN_SESSION_SECRET, ADMIN_PASSWORD).
//
//   pnpm build && pnpm --filter @framework/web gate:content
import { randomBytes } from 'node:crypto'
import { access, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { createDatabase, sql, type Database } from '@framework/db'
import { requestWithHost, startBuiltServer } from './lib/built-server.mjs'

const env = process.env
const port = env['GATE_CONTENT_PORT'] ?? '3995'
const adminHost = env['ADMIN_HOST']
const password = env['ADMIN_PASSWORD']
const mediaDir = env['MEDIA_DIR']
const agentUser = env['AGENT_DB_USER'] ?? 'blog_agent'
const siteCode = 'dapur-nusantara'
const siteHost = env['GATE_CONTENT_SITE_HOST'] ?? 'kuliner.localhost'

if (!adminHost || !password || !env['ADMIN_SESSION_SECRET'] || !mediaDir) {
  console.error('[gate-content] ADMIN_HOST, ADMIN_SESSION_SECRET, ADMIN_PASSWORD, dan MEDIA_DIR wajib diisi')
  process.exit(1)
}

const ownerUrl = () => {
  const user = env['PGUSER'] ?? env['POSTGRES_USER']
  const pass = env['PGPASSWORD'] ?? env['POSTGRES_PASSWORD']
  const db = env['PGDATABASE'] ?? env['POSTGRES_DB']
  const host = env['PGHOST'] ?? 'localhost'
  const dbPort = env['PGPORT'] ?? env['POSTGRES_PORT'] ?? '5432'
  if (!user || !pass || !db) throw new Error('tanpa AGENT_DATABASE_URL, isi POSTGRES_USER/POSTGRES_PASSWORD/POSTGRES_DB (pemilik schema)')
  return `postgres://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${dbPort}/${db}`
}

const direct = Boolean(env['AGENT_DATABASE_URL'])
const agentDb: Database = createDatabase({ connectionString: env['AGENT_DATABASE_URL'] ?? ownerUrl(), max: 1, applicationName: 'gate-content' })

/** Jalankan SQL sebagai agent, dalam transaksi; `rollback` = jangan simpan. */
async function asAgent<T>(run: (tx: Database) => Promise<T>, { rollback = false } = {}): Promise<T> {
  const ROLLBACK = Symbol('rollback')
  let result: T | undefined
  try {
    await agentDb.transaction(async (tx) => {
      if (!direct) await tx.execute(sql.raw(`SET LOCAL ROLE "${agentUser.replace(/"/g, '""')}"`))
      result = await run(tx as unknown as Database)
      if (rollback) throw ROLLBACK
    })
  } catch (error) {
    if (error !== ROLLBACK) throw error
  }
  return result as T
}

/** Kode SQLSTATE dari galat pg (juga yang dibungkus Drizzle). */
async function sqlState(run: () => Promise<unknown>): Promise<string | null> {
  try {
    await run()
    return null
  } catch (error) {
    for (let e: unknown = error; e; e = (e as { cause?: unknown }).cause) {
      const code = (e as { code?: unknown }).code
      if (typeof code === 'string') return code
    }
    return 'unknown'
  }
}

const failures: string[] = []
let passed = 0
function check(label: string, condition: boolean, detail = '') {
  if (condition) passed++
  else failures.push(`${label}${detail ? `: ${detail}` : ''}`)
}

const adminOrigin = `http://${adminHost}:${port}`
function admin(path: string, { method = 'GET', body, cookie }: { method?: string; body?: unknown; cookie?: string } = {}) {
  const headers: Record<string, string> = {}
  if (method !== 'GET') headers['origin'] = adminOrigin
  if (cookie) headers['cookie'] = cookie
  return requestWithHost(port, { method, path, host: `${adminHost}:${port}`, headers, body })
}
const site = (path: string) => requestWithHost(port, { path, host: siteHost })
const json = (body: string) => JSON.parse(body) as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

/** PNG minimal yang lolos pemeriksaan isi gambar (signature + IHDR). */
function png(width: number, height: number): Uint8Array {
  const b = new Uint8Array(33)
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52])
  new DataView(b.buffer).setUint32(16, width)
  new DataView(b.buffer).setUint32(20, height)
  return b
}

const run = `${Date.now().toString(36)}${process.pid}`
const slug = `gate-konten-${run}`
const marker = `penandagate${run}`
const storageKey = `${siteCode}/gate/${run}.png`
const video = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
const payload = {
  version: 1,
  title: `Gate konten ${run}`,
  slug,
  excerpt: 'Hasil AI uji gate.',
  category: 'resep',
  author: 'redaksi',
  tags: ['Pedas'],
  cover: 'sampul',
  images: [{ key: 'sampul', storageKey, altText: 'Gambar uji', credit: 'Foto: Gate', sourceUrl: 'https://contoh.test/gate/foto' }],
  body: { version: 1, blocks: [{ type: 'paragraph', text: `Isi uji ${marker}.` }, { type: 'embed', provider: 'youtube', url: video }] },
  references: [
    { title: `Sumber gate ${run}`, url: `https://contoh.test/gate/${run}`, publisher: 'Contoh' },
    { title: 'Video sumber', url: video, publisher: 'YouTube', kind: 'VIDEO' },
  ],
}

// Token API agent khusus gate ini (server uji dimulai dengan token ini).
const agentToken = randomBytes(24).toString('hex')
const agentApi = (path: string, { method = 'GET', body, token = agentToken, rawBody, headers = {} }: { method?: string; body?: unknown; token?: string | null; rawBody?: Buffer; headers?: Record<string, string> } = {}) =>
  requestWithHost(port, {
    method,
    path: `/api/internal/agent/sites${path}`,
    host: 'app:3000',
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
    body,
    rawBody,
  })

/** multipart/form-data dengan satu file dan field teks. */
function multipart(file: { name: string; type: string; data: Uint8Array }, fields: Record<string, string> = {}) {
  const boundary = `----gate${run}`
  const parts: Buffer[] = []
  for (const [k, v] of Object.entries(fields)) parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`))
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`), Buffer.from(file.data), Buffer.from(`\r\n--${boundary}--\r\n`))
  const raw = Buffer.concat(parts)
  return { rawBody: raw, headers: { 'content-type': `multipart/form-data; boundary=${boundary}`, 'content-length': String(raw.length) } }
}

const server = await startBuiltServer({ port, label: 'gate-content', env: { AGENT_API_TOKEN: agentToken } })
let articleToArchive: { siteId: string; id: string; cookie: string } | null = null
try {
  if (server.response?.status !== 200) throw new Error(`server/database tidak siap (${server.healthUrl} -> ${server.response?.status ?? 'tidak menjawab'})`)

  // ---- Agent menulis hasil AI -----------------------------------------
  const file = join(mediaDir, ...storageKey.split('/'))
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, png(1200, 630))

  const who = await asAgent(async (tx) => (await tx.execute<{ u: string }>(sql`SELECT current_user AS u`)).rows[0]?.u)
  check('koneksi agent memakai role agent', who === agentUser, String(who))
  const [siteRow] = (await asAgent((tx) => tx.execute<{ id: string }>(sql`SELECT id FROM sites WHERE code = ${siteCode}`))).rows
  if (!siteRow) throw new Error(`site ${siteCode} tidak ada (database belum di-seed?)`)
  const siteId = siteRow.id

  const ids = await asAgent(async (tx) => {
    const insert = (externalId: string, p: unknown) =>
      tx.execute<{ id: string }>(sql`
        INSERT INTO generated_articles (site_id, external_id, payload, agent_note)
        VALUES (${siteId}, ${externalId}, ${JSON.stringify(p)}::jsonb, 'catatan gate')
        RETURNING id`)
    const valid = (await insert(`gate/${run}/valid`, payload)).rows[0]?.id
    const broken = (await insert(`gate/${run}/rusak`, { ...payload, slug: `${slug}-rusak`, category: 'tidak-ada' })).rows[0]?.id
    return { valid: valid ?? '', broken: broken ?? '' }
  })
  check('agent menulis hasil AI', Boolean(ids.valid && ids.broken))

  const denied = (state: string | null) => state === '42501'
  check('agent tidak bisa menulis articles', denied(await sqlState(() => asAgent((tx) => tx.execute(sql`
    INSERT INTO articles (site_id, category_id, title, slug) SELECT ${siteId}, id, 'x', ${`${slug}-langsung`} FROM categories WHERE site_id = ${siteId} LIMIT 1`), { rollback: true }))))
  check('agent tidak bisa mengisi status', denied(await sqlState(() => asAgent((tx) => tx.execute(sql`
    INSERT INTO generated_articles (site_id, external_id, payload, status) VALUES (${siteId}, ${`gate/${run}/status`}, '{}', 'APPROVED')`), { rollback: true }))))
  check('agent tidak bisa menyetujui sendiri', denied(await sqlState(() => asAgent((tx) => tx.execute(sql`
    UPDATE generated_articles SET status = 'APPROVED', reviewed_at = now() WHERE id = ${ids.valid}`), { rollback: true }))))

  // ---- Belum tampil di web ----------------------------------------------
  const articlePath = `/resep/${slug}`
  const publicState = async () => {
    const [page, home, sitemap, rss, search] = await Promise.all([site(articlePath), site('/'), site('/sitemap.xml'), site('/rss.xml'), site(`/search?q=${marker}`)])
    return { page: page.status, home: home.body.includes(slug), sitemap: sitemap.body.includes(slug), rss: rss.body.includes(slug), search: search.body.includes(slug), html: page.body }
  }
  const before = await publicState()
  check('sebelum approve: URL artikel 404', before.page === 404, String(before.page))
  check('sebelum approve: tidak ada di home, sitemap, RSS, pencarian', !before.home && !before.sitemap && !before.rss && !before.search, JSON.stringify({ ...before, html: undefined }))

  // ---- Admin memutuskan ------------------------------------------------
  const login = await admin('/api/admin/login', { method: 'POST', body: { email: env['ADMIN_EMAIL'] ?? 'admin@local.test', password } })
  const cookie = [login.headers['set-cookie'] ?? []].flat().find((c) => c.startsWith('blog_admin='))?.split(';')[0] ?? ''
  check('login admin', login.status === 200 && Boolean(cookie), String(login.status))

  // ---- Jalur manual salin-tempel (Mode A): prompt + jawaban ditempel ----
  const fallback = `/api/admin/sites/${siteId}/generated`
  let r = await admin(`${fallback}/brief`, { method: 'POST', body: {} })
  check('cadangan: prompt tanpa sesi 401', r.status === 401, String(r.status))
  r = await admin(`${fallback}/brief`, { cookie })
  check('cadangan: pilihan kategori aktif', r.status === 200 && JSON.stringify(json(r.body)['categories']).includes('"resep"'), String(r.status))
  r = await admin(`${fallback}/brief`, { method: 'POST', cookie, body: { topic: `topik gate ${run}`, category: 'resep' } })
  const prompt = r.status === 200 ? String(json(r.body)['prompt']) : ''
  check('cadangan: prompt memuat topik, kategori, dan skema', prompt.includes(`topik gate ${run}`) && prompt.includes('- resep:') && prompt.includes('JSON Schema'), `${r.status} ${r.body.slice(0, 120)}`)
  const tempelSlug = `gate-tempel-${run}`
  const pasted = (overrides: Record<string, unknown> = {}) => `Berikut artikelnya.\n\`\`\`json\n${JSON.stringify({
    title: `Gate tempel ${run}`, slug: tempelSlug, excerpt: 'Uji jalur cadangan.', category: 'resep', tags: ['Pedas'],
    blocks: [{ type: 'paragraph', text: 'Pembuka.' }, { type: 'heading', level: 2, text: 'Bagian' }, { type: 'paragraph', text: 'Isi.' }],
    references: [{ title: 'Sumber tempel', url: `https://contoh.test/tempel/${run}`, kind: 'ARTICLE' }],
    seoDescription: 'Uji.', agentNote: 'Catatan gate.', ...overrides,
  })}\n\`\`\`\nSemoga membantu.`
  r = await admin(`${fallback}/import`, { method: 'POST', cookie, body: { text: pasted({ category: 'tidak-ada' }), source: 'CHAT' } })
  check('cadangan: jawaban salah ditolak dengan prompt perbaikan', r.status === 200 && json(r.body)['ok'] === false && String(json(r.body)['repairPrompt']).includes('category'), `${r.status} ${r.body.slice(0, 160)}`)
  r = await admin(`${fallback}/import`, { method: 'POST', cookie, body: { text: pasted(), source: 'CHAT', dryRun: true } })
  check('cadangan: periksa lolos tanpa menyimpan', r.status === 200 && json(r.body)['ok'] === true && json(r.body)['record'] === null, `${r.status} ${r.body.slice(0, 160)}`)
  r = await admin(`${fallback}/import`, { method: 'POST', cookie, body: { text: pasted(), source: 'CHAT' } })
  const tempel = json(r.body)['record'] as Record<string, string> | null
  check('cadangan: tersimpan di antrian sebagai CHAT, menunggu approve', r.status === 200 && tempel?.['status'] === 'READY_TO_PUBLISH' && tempel['source'] === 'CHAT', `${r.status} ${r.body.slice(0, 160)}`)
  const tempelPage = await site(`/resep/${tempelSlug}`)
  check('cadangan: belum tampil di web sebelum approve', tempelPage.status === 404, String(tempelPage.status))
  if (tempel?.['id']) {
    r = await admin(`${fallback}/${tempel['id']}/reject`, { method: 'POST', cookie, body: { note: 'Uji gate (dibersihkan)', expectedUpdatedAt: tempel['updatedAt'] } })
    check('cadangan: hasil uji ditolak (bersih-bersih)', r.status === 200, String(r.status))
  }

  r = await admin('/api/admin/generated', { cookie })
  check('antrian memuat kedua hasil AI', r.status === 200 && [ids.valid, ids.broken].every((id) => r.body.includes(id)), String(r.status))

  const base = `/api/admin/sites/${siteId}/generated`
  r = await admin(`${base}/${ids.broken}`, { cookie })
  const broken = json(r.body)
  check('hasil rusak: pemeriksaan memblokir', r.status === 200 && broken['canApprove'] === false && JSON.stringify(broken['issues']).includes('category'), r.body.slice(0, 200))
  r = await admin(`${base}/${ids.broken}/approve`, { method: 'POST', cookie, body: { mode: 'publish', expectedUpdatedAt: broken['record']?.updatedAt } })
  check('hasil rusak tidak bisa di-approve (422)', r.status === 422, String(r.status))
  r = await admin(`${base}/${ids.broken}/reject`, { method: 'POST', cookie, body: { note: 'Kategori tidak ada (gate)', expectedUpdatedAt: broken['record']?.updatedAt } })
  check('tolak: ARCHIVED dengan alasan', r.status === 200 && json(r.body)['status'] === 'ARCHIVED', `${r.status} ${r.body.slice(0, 120)}`)

  r = await admin(`${base}/${ids.valid}`, { cookie })
  const valid = json(r.body)
  check('hasil valid: bisa di-approve', valid['canApprove'] === true, JSON.stringify(valid['issues']))
  r = await admin(`/admin/preview/${siteCode}/?generated=${ids.valid}`, { cookie })
  check('pratinjau: artikel dengan referensi, noindex', r.status === 200 && r.body.includes(`Gate konten ${run}`) && r.body.includes('Sumber dan referensi') && String(r.headers['x-robots-tag']).includes('noindex'), String(r.status))
  r = await admin(`${base}/${ids.valid}/approve`, { method: 'POST', cookie, body: { mode: 'publish', expectedUpdatedAt: valid['record']?.updatedAt } })
  const approved = json(r.body)
  check('approve: artikel terbit dari hasil AI', r.status === 200 && approved['article']?.status === 'PUBLISHED' && approved['generated']?.status === 'APPROVED', `${r.status} ${r.body.slice(0, 200)}`)
  if (approved['article']?.id) articleToArchive = { siteId, id: approved['article'].id, cookie }

  // ---- Tampil di web, dengan sumbernya ----------------------------------
  const after = await publicState()
  check('setelah approve: URL artikel 200', after.page === 200, String(after.page))
  check('setelah approve: ada di home, sitemap, RSS, pencarian', after.home && after.sitemap && after.rss && after.search, JSON.stringify({ ...after, html: undefined }))
  check('halaman: bagian referensi berurutan', after.html.includes('Sumber dan referensi') && after.html.indexOf(`Sumber gate ${run}`) < after.html.indexOf('Video sumber'))
  check('halaman: sumber gambar dan sumber video', after.html.includes('https://contoh.test/gate/foto') && after.html.includes('Tonton di sumber asli'))
  check('halaman: JSON-LD citation', /application\/ld\+json[^>]*>[^<]*"citation":\[/.test(after.html) && after.html.includes(`https://contoh.test/gate/${run}`))

  check('agent tidak bisa mengubah hasil yang sudah diputuskan', (await sqlState(() => asAgent((tx) => tx.execute(sql`
    UPDATE generated_articles SET payload = '{"version": 1}' WHERE id = ${ids.valid}`), { rollback: true }))) === 'P0001')

  // ---- API internal agent (otomasi n8n) ----------------------------------
  r = await agentApi(`/${siteCode}/context`, { token: null })
  check('agent API: tanpa token 401', r.status === 401, String(r.status))
  r = await agentApi(`/${siteCode}/context`, { token: `${agentToken}x` })
  check('agent API: token salah 401', r.status === 401, String(r.status))
  r = await agentApi('/tidak-ada-site/context')
  check('agent API: site tidak dikenal 404', r.status === 404, String(r.status))
  r = await agentApi(`/${siteCode}/context`)
  const agentCtx = r.status === 200 ? json(r.body) : {}
  check('agent API: konteks site (kategori aktif, slug terbaru, spec), no-store',
    r.status === 200 && JSON.stringify(agentCtx['categories']).includes('"resep"') && Array.isArray(agentCtx['recentSlugs'])
      && (agentCtx['recentSlugs'] as string[]).includes(slug) && agentCtx['specBlocker'] === null && String(r.headers['cache-control']).includes('no-store'),
    `${r.status} ${r.body.slice(0, 160)}`)
  const writing = (agentCtx['writing'] ?? {}) as Record<string, unknown>
  check('agent API: konteks memuat aturan menulis + skema jawaban (kategori aktif)',
    typeof writing['generalRules'] === 'string' && JSON.stringify(writing['answerSchema'] ?? null).includes('"resep"'),
    JSON.stringify(writing).slice(0, 160))

  r = await agentApi(`/${siteCode}/media`, { method: 'POST', ...multipart({ name: 'x.png', type: 'image/png', data: new TextEncoder().encode('<svg/>') }) })
  check('agent API: unggah bukan gambar 415', r.status === 415, String(r.status))
  r = await agentApi(`/${siteCode}/media`, { method: 'POST', ...multipart({ name: 'sampul.png', type: 'image/png', data: png(1280, 720) }, { slugHint: `Gate n8n ${run}` }) })
  const uploaded = r.status === 201 ? json(r.body) : {}
  const agentKey = String(uploaded['storageKey'] ?? '')
  check('agent API: unggah gambar 201, storageKey di site ini',
    r.status === 201 && agentKey.startsWith(`${siteCode}/`) && agentKey.includes(`gate-n8n-${run}`) && uploaded['width'] === 1280 && uploaded['mimeType'] === 'image/png',
    `${r.status} ${r.body.slice(0, 160)}`)
  check('agent API: file tersimpan di storage', await access(join(mediaDir, ...agentKey.split('/'))).then(() => true, () => false), agentKey)

  const n8nSlug = `gate-n8n-${run}`
  const n8nPayload = (overrides: Record<string, unknown> = {}) => ({
    version: 1,
    title: `Gate n8n ${run}`,
    slug: n8nSlug,
    excerpt: 'Hasil otomasi n8n uji gate.',
    category: 'resep',
    author: 'redaksi',
    tags: ['Pedas'],
    cover: 'sampul',
    images: [{ key: 'sampul', storageKey: agentKey, altText: 'Gambar uji n8n', credit: 'Ilustrasi: Gate' }],
    body: {
      version: 3,
      blocks: [
        { type: 'paragraph', text: `Pembuka uji ${run}.` },
        { type: 'heading', level: 2, text: 'Bahan' },
        { type: 'list', style: 'bullet', items: ['Cabai', 'Garam'] },
        { type: 'heading', level: 2, text: 'Cara' },
        { type: 'link', label: 'Sumber resep', url: `https://contoh.test/n8n/${run}` },
      ],
    },
    references: [{ title: `Sumber n8n ${run}`, url: `https://contoh.test/n8n/${run}`, publisher: 'Contoh' }],
    ...overrides,
  })
  const externalId = `gate-n8n-${run}`
  r = await agentApi(`/${siteCode}/generated`, { method: 'POST', body: { externalId: `${externalId}-mutu`, payload: n8nPayload({ references: [] }) } })
  check('agent API: payload melanggar aturan mutu 422 dengan issues', r.status === 422 && JSON.stringify(json(r.body)['data']?.issues).includes('payload.references'), `${r.status} ${r.body.slice(0, 200)}`)
  r = await agentApi(`/${siteCode}/generated`, { method: 'POST', body: { externalId: `${externalId}-slug`, payload: n8nPayload({ slug }) } })
  check('agent API: slug sudah dipakai artikel 409', r.status === 409 && JSON.stringify(json(r.body)['data']?.issues).includes('payload.slug'), `${r.status} ${r.body.slice(0, 200)}`)
  r = await agentApi(`/${siteCode}/generated`, { method: 'POST', body: { externalId: `${externalId}-dry`, payload: n8nPayload(), dryRun: true } })
  check('agent API: dryRun lolos tanpa menyimpan', r.status === 200 && json(r.body)['dryRun'] === true, `${r.status} ${r.body.slice(0, 160)}`)
  r = await agentApi(`/${siteCode}/generated`, { method: 'POST', body: { externalId, payload: n8nPayload(), agentNote: 'Fact-check lolos (gate).' } })
  const n8n = r.status === 201 ? json(r.body) : {}
  check('agent API: masuk Antrian terbit 201 dengan tautan review',
    r.status === 201 && n8n['status'] === 'READY_TO_PUBLISH' && n8n['duplicate'] === false && String(n8n['adminReviewUrl']).endsWith(`/admin/${siteCode}/queue/${n8n['id']}`),
    `${r.status} ${r.body.slice(0, 200)}`)
  r = await agentApi(`/${siteCode}/generated`, { method: 'POST', body: { externalId, payload: n8nPayload({ title: 'Kiriman ulang' }) } })
  check('agent API: kiriman ulang externalId sama 200 duplicate, id sama', r.status === 200 && json(r.body)['duplicate'] === true && json(r.body)['id'] === n8n['id'], `${r.status} ${r.body.slice(0, 160)}`)
  const n8nPage = await site(`/resep/${n8nSlug}`)
  check('agent API: hasil n8n belum tampil di web sebelum approve', n8nPage.status === 404, String(n8nPage.status))
  if (n8n['id']) {
    r = await admin(`${base}/${n8n['id']}`, { cookie })
    const n8nReview = json(r.body)
    check('agent API: di admin bersumber N8N dan bisa di-approve', r.status === 200 && n8nReview['record']?.source === 'N8N' && n8nReview['canApprove'] === true, `${r.status} ${JSON.stringify(n8nReview['issues'])}`)
    r = await admin(`${base}/${n8n['id']}/reject`, { method: 'POST', cookie, body: { note: 'Uji gate n8n (dibersihkan)', expectedUpdatedAt: n8nReview['record']?.updatedAt } })
    check('agent API: hasil uji ditolak (bersih-bersih)', r.status === 200, String(r.status))
  }
} catch (error) {
  failures.push(`galat: ${(error as Error).message}`)
} finally {
  if (articleToArchive) {
    const { siteId, id, cookie } = articleToArchive
    const r = await admin(`/api/admin/sites/${siteId}/articles/${id}/archive`, { method: 'POST', cookie, body: { version: 1 } })
    if (r.status !== 200) failures.push(`arsip artikel uji gagal: ${r.status}`)
  }
  await agentDb.$client.end()
  await server.stop()
}

if (failures.length) {
  console.error(`[gate-content] GAGAL (${failures.length}):`)
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
console.log(`[gate-content] OK: ${passed} pemeriksaan konten AI lulus`)
