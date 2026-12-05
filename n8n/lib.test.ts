// Logika workflow n8n (n8n/src/lib.mjs) + sinkron n8n/workflows dengan sumber.
// Uji ujung-ke-ujung dengan n8n sungguhan: n8n/test/e2e.sh.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { agentQualityIssues } from '../packages/core/src/generated/agent-quality'
import { answerToPayload as coreAnswerToPayload, briefAnswerSchema } from '../packages/core/src/generated/brief'
import { parseGeneratedPayload } from '../packages/core/src/generated/payload'
import { OVERRIDES_LINE, WORKFLOW_FILES } from './build.mjs'
import { overridesFromEnv, renderCredentials, renderWorkflows, UNSET } from './render.mjs'
import * as lib from './src/lib.mjs'

const SRC = 'https://contoh.go.id/layanan'
const SRC2 = 'https://berita.contoh.id/artikel'
const sources = [
  { url: SRC, title: 'Layanan', publisher: 'Instansi', text: 'Biaya layanan Rp30.000. '.repeat(20) },
  { url: SRC2, title: 'Artikel', publisher: null, text: 'Jadwal buka pukul 08.00. '.repeat(20) },
]

function answer(overrides: Record<string, unknown> = {}) {
  const para = (n: number) => ({ type: 'paragraph', text: `Paragraf ${n} ${'kata '.repeat(60).trim()}.` })
  return {
    title: 'Cara mengurus layanan',
    slug: 'cara-mengurus-layanan',
    excerpt: 'Ringkasan singkat cara mengurus layanan.',
    category: 'panduan',
    tags: ['layanan'],
    blocks: [
      { type: 'facts', items: [{ label: 'Biaya', value: 'Rp30.000', highlight: true }], source: { label: 'Instansi', url: SRC } },
      para(1),
      { type: 'heading', level: 2, text: 'Syarat' },
      para(2),
      para(3),
      { type: 'heading', level: 2, text: 'Langkah' },
      para(4),
      { type: 'list', style: 'numbered', items: ['Daftar', 'Bayar'] },
      para(5),
      { type: 'link', url: SRC, label: 'Halaman resmi' },
    ],
    references: [{ title: 'Layanan', url: SRC, publisher: 'Instansi', kind: 'ARTICLE' }],
    seoDescription: 'Cara mengurus layanan beserta biaya dan syaratnya.',
    agentNote: 'Biaya dicek di halaman resmi.',
    ...overrides,
  }
}

describe('config dan site', () => {
  it('mergeConfig menggabung objek per kunci, nilai lain diganti', () => {
    const base = { a: 1, list: [1], nested: { x: 1, y: 2 } }
    expect(lib.mergeConfig(base, { list: [2], nested: { y: 3 } })).toEqual({ a: 1, list: [2], nested: { x: 1, y: 3 } })
    expect(lib.mergeConfig(base, undefined)).toEqual(base)
  })

  it('pickSiteCode bergiliran per slot pagi/sore WIB', () => {
    const sites = ['a', 'b', 'c']
    // 06:00 WIB = 23:00 UTC hari sebelumnya; 15:00 WIB = 08:00 UTC.
    const pagi = lib.pickSiteCode(sites, new Date('2026-12-05T23:00:00Z'))
    const sore = lib.pickSiteCode(sites, new Date('2026-12-06T08:00:00Z'))
    const besokPagi = lib.pickSiteCode(sites, new Date('2026-12-06T23:00:00Z'))
    expect(new Set([pagi, sore, besokPagi]).size).toBe(3)
    expect(lib.pickSiteCode(['a'], new Date())).toBe('a')
  })

  it('pickSiteCode: permintaan form harus ada di daftar; daftar kosong = galat', () => {
    expect(lib.pickSiteCode(['a', 'b'], new Date(), ' b ')).toBe('b')
    expect(lib.pickSiteCode([], new Date(), 'x')).toBe('x')
    expect(() => lib.pickSiteCode(['a'], new Date(), 'x')).toThrow(/tidak ada di daftar/)
    expect(() => lib.pickSiteCode([], new Date())).toThrow(/siteCodes/)
  })
})

describe('Gemini', () => {
  it('parseJsonLoose menerima blok ```json dan kalimat pembuka', () => {
    expect(lib.parseJsonLoose('```json\n{"a":1}\n```')).toEqual({ a: 1 })
    expect(lib.parseJsonLoose('Berikut hasilnya: {"a":{"b":2}} semoga membantu')).toEqual({ a: { b: 2 } })
    expect(() => lib.parseJsonLoose('tidak ada json')).toThrow(/bukan JSON/)
    expect(() => lib.parseJsonLoose('{a:1}')).toThrow(/bukan JSON yang sah/)
  })

  it('geminiRequest: grounding, JSON, dan instruksi sistem hanya bila diminta', () => {
    const plain = lib.geminiRequest({ prompt: 'p' })
    expect(plain).toEqual({ contents: [{ role: 'user', parts: [{ text: 'p' }] }], generationConfig: { temperature: 0.4 } })
    const full = lib.geminiRequest({ system: 's', prompt: 'p', json: true, search: true, temperature: 0.2 })
    expect(full.systemInstruction).toEqual({ parts: [{ text: 's' }] })
    expect(full.tools).toEqual([{ google_search: {} }])
    expect(full.generationConfig).toEqual({ temperature: 0.2, responseMimeType: 'application/json' })
  })

  it('geminiText melewati bagian thought dan menggabung teks', () => {
    const res = { candidates: [{ content: { parts: [{ text: 'pikir', thought: true }, { text: '{"a"' }, { text: ':1}' }] } }] }
    expect(lib.geminiText(res)).toBe('{"a":1}')
    expect(() => lib.geminiText({ candidates: [] })).toThrow()
  })
})

describe('riset dan sumber', () => {
  const ctx = { categories: [{ slug: 'panduan', name: 'Panduan' }] }

  it('parseResearch: kategori aktif, URL unik dan sah, tanpa URL redirect Google, maks sumber', () => {
    const text = JSON.stringify({
      title: ' Judul ',
      category: 'panduan',
      angle: 'sudut',
      imageQuery: 'kantor',
      sources: [
        { url: SRC, title: 'A' },
        { url: SRC },
        { url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/x' },
        { url: 'bukan url' },
        { url: SRC2, publisher: 'P' },
        { url: 'https://c.id/3' },
      ],
    })
    const r = lib.parseResearch(text, ctx, { maxSources: 2 })
    expect(r.title).toBe('Judul')
    expect(r.sources).toEqual([
      { url: SRC, title: 'A', publisher: null },
      { url: SRC2, title: SRC2, publisher: 'P' },
    ])
    expect(() => lib.parseResearch(JSON.stringify({ category: 'lain', sources: [{ url: SRC }] }), ctx)).toThrow(/tidak aktif/)
    expect(() => lib.parseResearch(JSON.stringify({ category: 'panduan', sources: [] }), ctx)).toThrow(/tanpa URL/)
  })

  it('htmlToText membuang script/style/tag dan mengurai entitas', () => {
    const html = '<html><head><style>x{}</style><script>alert(1)</script></head><body><h1>Judul</h1><p>Biaya &amp; syarat&nbsp;Rp30.000 &#8211; &#x41;</p><!-- c --></body></html>'
    expect(lib.htmlToText(html)).toBe('Judul\nBiaya & syarat Rp30.000 – A')
  })

  it('verifySources: hanya HTTP 200 berisi teks cukup; alasan penolakan dicatat', () => {
    const long = `<p>${'isi '.repeat(100)}</p>`
    const cands = [{ url: 'u1' }, { url: 'u2' }, { url: 'u3' }, { url: 'u4' }, { url: 'u5' }]
    const res = [
      { statusCode: 200, headers: { 'content-type': 'text/html' }, body: long },
      { statusCode: 404, body: '' },
      { statusCode: 200, headers: { 'content-type': 'application/pdf' }, body: 'x' },
      { statusCode: 200, headers: { 'content-type': 'text/html' }, body: '<p>pendek</p>' },
    ]
    const { verified, rejected } = lib.verifySources(cands, res, { maxChars: 50 })
    expect(verified).toHaveLength(1)
    expect(verified[0].url).toBe('u1')
    expect(verified[0].text).toHaveLength(50)
    expect(rejected.map((r: { reason: string }) => r.reason)).toEqual(['HTTP 404', 'bukan halaman teks (application/pdf)', 'isi terlalu sedikit', 'HTTP gagal'])
  })
})

describe('draf', () => {
  it('wordCount menghitung paragraf, judul, daftar, dan lembar fakta', () => {
    expect(lib.wordCount({ blocks: [
      { type: 'paragraph', text: 'satu dua' },
      { type: 'heading', text: 'tiga' },
      { type: 'list', items: ['empat', 'lima enam'] },
      { type: 'facts', items: [{ label: 'tujuh', value: 'delapan', note: 'sembilan' }] },
      { type: 'link', label: 'tidak dihitung' },
    ] })).toBe(9)
  })

  it('precheckAnswer: panjang, excerpt, dan referensi hanya dari sumber terverifikasi', () => {
    const ok = answer()
    expect(lib.precheckAnswer(ok, { sources, minWords: 100, maxWords: 1_200 })).toEqual([])
    const bad = answer({
      excerpt: ok.blocks[1].text,
      references: [{ title: 'X', url: 'https://karangan.id', kind: 'ARTICLE' }],
    })
    const fields = lib.precheckAnswer(bad, { sources, minWords: 1_000, maxWords: 1_200 }).map((i: { field: string }) => i.field)
    expect(fields).toEqual(['blocks', 'excerpt', 'references.0.url'])
    expect(lib.precheckAnswer(null, { sources, minWords: 1, maxWords: 2 })).toHaveLength(1)
  })

  it('answerToPayload sama dengan jalur manual (brief.ts) dan lolos skema + mutu Playbook', () => {
    const a = answer()
    expect(briefAnswerSchema(['panduan']).safeParse(a).success).toBe(true)
    const payload = lib.answerToPayload(a, { author: 'redaksi' })
    expect(payload).toEqual(coreAnswerToPayload(briefAnswerSchema(['panduan']).parse(a), 'redaksi'))
    const parsed = parseGeneratedPayload(payload)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) expect(agentQualityIssues(parsed.payload)).toEqual([])
  })

  it('answerToPayload dengan gambar: sampul memakai kunci cover', () => {
    const image = { storageKey: 'site/2026/12/x.png', alt: 'Kantor', credit: 'Foto: A / Wikimedia Commons (CC BY 4.0)' }
    const payload = lib.answerToPayload(answer(), { image })
    expect(payload.images).toEqual([{ key: 'cover', ...image }])
    expect(payload.cover).toBe('cover')
    expect(payload.author).toBeUndefined()
  })

  it('playbookIssues: 2xx lolos, 409/422 jadi temuan tanpa awalan payload., lainnya galat', () => {
    expect(lib.playbookIssues({ statusCode: 200 })).toBeNull()
    expect(lib.playbookIssues({ statusCode: 201 })).toBeNull()
    expect(lib.playbookIssues({ statusCode: 422, body: { data: { issues: [{ field: 'payload.excerpt', message: 'm' }] } } }))
      .toEqual([{ field: 'excerpt', message: 'm' }])
    expect(lib.playbookIssues({ statusCode: 409, body: { statusMessage: 'Slug sudah dipakai' } }))
      .toEqual([{ field: '', message: 'Slug sudah dipakai' }])
    expect(() => lib.playbookIssues({ statusCode: 503, body: { message: 'mati' } })).toThrow(/HTTP 503/)
    expect(() => lib.playbookIssues({})).toThrow(/HTTP gagal/)
  })

  it('parseFactCheck: lolos hanya bila passed true tanpa temuan', () => {
    expect(lib.parseFactCheck('{"passed":true,"issues":[],"summary":" ok "}')).toEqual({ passed: true, issues: [], summary: 'ok' })
    const r = lib.parseFactCheck(JSON.stringify({ passed: true, issues: [{ claim: 'Rp20.000', problem: 'sumber Rp30.000', field: 'blocks.1.text' }, {}] }))
    expect(r.passed).toBe(false)
    expect(r.issues).toEqual([{ field: 'blocks.1.text', message: 'Klaim "Rp20.000": sumber Rp30.000' }])
  })

  it('prompt penulis/editor memakai aturan dan skema dari konteks Playbook', () => {
    const ctx = {
      site: { code: 's', name: 'Situs', primaryDomain: 'situs.test' },
      categories: [{ slug: 'panduan', name: 'Panduan' }],
      authors: [], tags: [], recentTitles: ['Judul lama'], rejections: [],
      writing: { generalRules: 'ATURAN-UMUM', siteGuidance: 'ARAHAN-SITE', answerSchema: { type: 'object', marker: 'SKEMA' } },
    }
    const research = { title: 'T', category: 'panduan', angle: 'A', imageQuery: '', sources }
    const w = lib.writerPrompt(ctx, research, sources, { now: new Date('2026-12-06T00:00:00Z'), minWords: 600, maxWords: 1_200 })
    expect(w.system).toContain('ATURAN-UMUM')
    expect(w.system + w.prompt).toContain('ARAHAN-SITE')
    expect(w.prompt).toContain('"marker":"SKEMA"')
    expect(w.prompt).toContain(SRC)
    const e = lib.editorPrompt(ctx, answer(), [{ field: 'excerpt', message: 'perbaiki' }], sources, { minWords: 600, maxWords: 1_200 })
    expect(e.system).toContain('ATURAN-UMUM')
    expect(e.prompt).toContain('- [excerpt] perbaiki')
    expect(e.prompt).toContain('"marker":"SKEMA"')
  })
})

describe('gambar dan kiriman', () => {
  const page = (index: number, info: Record<string, unknown>, license: string) => ({
    index,
    title: `File:Gambar ${index}.jpg`,
    imageinfo: [{
      mime: 'image/jpeg', width: 1_600, url: `https://upload.test/${index}.jpg`, thumburl: `https://upload.test/thumb/${index}.jpg`,
      descriptionurl: `https://commons.test/File:${index}`,
      extmetadata: { LicenseShortName: { value: license }, Artist: { value: '<a href="x">Fotografer</a>' }, ImageDescription: { value: '<p>Kantor</p>' } },
      ...info,
    }],
  })

  it('pickCommonsImage: lisensi bebas, format dan lebar cukup, urutan hasil pencarian', () => {
    const api = { query: { pages: {
      a: page(1, {}, 'All rights reserved'),
      b: page(2, { width: 400 }, 'CC BY 4.0'),
      c: page(3, { mime: 'image/svg+xml' }, 'CC0'),
      d: page(5, {}, 'CC BY-SA 3.0'),
      e: page(4, {}, 'Public domain'),
    } } }
    expect(lib.pickCommonsImage(api)).toEqual({
      downloadUrl: 'https://upload.test/thumb/4.jpg',
      sourceUrl: 'https://commons.test/File:4',
      credit: 'Foto: Fotografer / Wikimedia Commons (Public domain)',
      description: 'Kantor',
      title: 'Gambar 4',
    })
    expect(lib.pickCommonsImage({ query: { pages: { a: page(1, {}, 'CC BY-NC 4.0') } } })).toBeNull()
    expect(lib.pickCommonsImage({})).toBeNull()
  })

  it('externalIdFor stabil per run dan dibatasi 200 karakter', () => {
    expect(lib.externalIdFor(42, 'judul')).toBe('n8n-42-judul')
    expect(lib.externalIdFor(1, 'x'.repeat(300))).toHaveLength(200)
  })

  it('buildAgentNote memuat cek fakta, sumber, sumber ditolak, dan model', () => {
    const note = lib.buildAgentNote({
      answer: answer(), factCheck: { passed: true, summary: 'Biaya cocok', issues: [] }, sources,
      rejected: [{ url: 'https://mati.test', reason: 'HTTP 404' }], models: 'm1', attempts: 1, imageNote: 'Gambar: x',
    })
    expect(note).toContain('Biaya dicek di halaman resmi.')
    expect(note).toContain('Cek fakta otomatis: Biaya cocok')
    expect(note).toContain(`Sumber terverifikasi (HTTP 200): ${SRC}, ${SRC2}`)
    expect(note).toContain('Sumber ditolak: https://mati.test (HTTP 404)')
    expect(note).toContain('Otomasi n8n: model m1; perbaikan editor 1x.')
  })
})

describe('build dan render', () => {
  // Lewat proses node terpisah: vitest mentransformasi sumber, sehingga
  // fn.toString() di sini berbeda dari hasil build.mjs yang sebenarnya.
  it('n8n/workflows sinkron dengan n8n/src (jalankan: node n8n/build.mjs)', () => {
    expect(() => execFileSync(process.execPath, [fileURLToPath(new URL('./build.mjs', import.meta.url)), '--check'], { stdio: 'pipe' })).not.toThrow()
  })

  it('setiap Code node bisa diparse dan tidak memakai API yang tidak ada di sandbox n8n', () => {
    for (const file of Object.keys(WORKFLOW_FILES)) {
      for (const node of JSON.parse(readFileSync(new URL(`./workflows/${file}`, import.meta.url), 'utf8')).nodes) {
        const code = node.parameters?.jsCode
        if (typeof code !== 'string') continue
        expect(() => new Function(code), node.name).not.toThrow()
        expect(code, node.name).not.toMatch(/\bURLSearchParams\b|\bprocess\.env\b|\brequire\(/)
      }
    }
  })

  it('overridesFromEnv: hanya kunci yang diisi; fallback chat Telegram ke ALERT_*', () => {
    expect(overridesFromEnv({})).toEqual({})
    expect(overridesFromEnv({
      N8N_SITE_CODES: ' a, b ,', ALERT_TELEGRAM_CHAT_ID: '9', N8N_GEMINI_MODEL: 'm', N8N_GEMINI_MODEL_WRITER: 'w', N8N_IMAGE_ENABLED: 'false',
    })).toEqual({
      siteCodes: ['a', 'b'], telegramChatId: '9',
      models: { research: 'm', writer: 'w', checker: 'w', editor: 'm' },
      image: { enabled: false },
    })
  })

  it('renderWorkflows mengganti baris OVERRIDES di node Config', async () => {
    const [, pipeline] = await renderWorkflows({ N8N_SITE_CODES: 'site-uji' })
    const config = pipeline.nodes.find((n: { name: string }) => n.name === 'Config')
    expect(config.parameters.jsCode).not.toContain(OVERRIDES_LINE)
    expect(config.parameters.jsCode).toContain('const OVERRIDES = {"siteCodes":["site-uji"]}')
  })

  it('renderCredentials: tiga credential selalu ada; nilai kosong = BELUM-DIATUR', () => {
    const empty = renderCredentials({})
    expect(empty.credentials.map((c: { name: string }) => c.name)).toEqual(['Playbook Agent API', 'Gemini API', 'Telegram Playbook'])
    expect(empty.skipped).toHaveLength(3)
    expect(empty.credentials[0].data.value).toBe(`Bearer ${UNSET}`)
    const full = renderCredentials({ AGENT_API_TOKEN: 't', N8N_GEMINI_API_KEY: 'g', ALERT_TELEGRAM_BOT_TOKEN: 'b' })
    expect(full.skipped).toEqual([])
    expect(full.credentials.map((c: { data: Record<string, string> }) => c.data.value ?? c.data.accessToken)).toEqual(['Bearer t', 'g', 'b'])
  })
})
