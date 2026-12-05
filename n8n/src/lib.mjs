// Logika murni workflow n8n (tanpa variabel global n8n), diuji di
// n8n/lib.test.ts. build.mjs menyalin fungsi yang dipakai tiap Code node ke
// dalam node itu (kata `export` dibuang), karena Code node tidak bisa import.
//
// Aturan menulis TIDAK disalin di sini: diambil dari Playbook lewat
// GET .../context (writing.generalRules, writing.siteGuidance,
// writing.answerSchema), sumber yang sama dengan jalur manual brief.ts.

/** Config bawaan + OVERRIDES dari .env (objek digabung per kunci, nilai lain diganti). */
export function mergeConfig(base, overrides) {
  const out = { ...base }
  for (const [k, v] of Object.entries(overrides ?? {})) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' ? mergeConfig(base[k], v) : v
  }
  return out
}

/** Site yang diproses run ini: permintaan form, atau bergiliran per slot (pagi/sore) per hari. */
export function pickSiteCode(siteCodes, now, requested) {
  const list = (siteCodes ?? []).map((s) => String(s).trim()).filter(Boolean)
  const want = String(requested ?? '').trim()
  if (want) {
    if (list.length && !list.includes(want)) throw new Error(`site "${want}" tidak ada di daftar siteCodes node Config`)
    return want
  }
  if (!list.length) throw new Error('isi siteCodes di node Config (kode site Playbook)')
  // Hitung di WIB: jadwal 06:00 WIB = 23:00 UTC hari sebelumnya.
  const wib = new Date(now.getTime() + 7 * 3_600_000)
  const day = Math.floor(wib.getTime() / 86_400_000)
  const slot = day * 2 + (wib.getUTCHours() >= 12 ? 1 : 0)
  return list[slot % list.length]
}

/** JSON dari teks model: boleh dibungkus ```json atau diawali kalimat lain. */
export function parseJsonLoose(text, what = 'jawaban model') {
  const raw = String(text ?? '').trim()
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw)
  const body = fenced ? fenced[1] : raw
  const start = body.indexOf('{')
  const end = body.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error(`${what} bukan JSON: ${raw.slice(0, 200)}`)
  try {
    return JSON.parse(body.slice(start, end + 1))
  } catch (error) {
    throw new Error(`${what} bukan JSON yang sah (${error.message}): ${raw.slice(0, 200)}`, { cause: error })
  }
}

/** Body request Gemini generateContent. search = Google Search grounding. */
export function geminiRequest({ system, prompt, json = false, search = false, temperature = 0.4 }) {
  const request = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature },
  }
  if (system) request.systemInstruction = { parts: [{ text: system }] }
  if (search) request.tools = [{ google_search: {} }]
  if (json) request.generationConfig.responseMimeType = 'application/json'
  return request
}

/** Teks jawaban Gemini (tanpa bagian "thought"); galat jelas bila diblokir/kosong. */
export function geminiText(response) {
  const candidate = response?.candidates?.[0]
  const text = (candidate?.content?.parts ?? []).filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('')
  if (text.trim()) return text
  const reason = response?.promptFeedback?.blockReason ?? candidate?.finishReason ?? 'tanpa kandidat'
  throw new Error(`Gemini tidak memberi jawaban (${reason})`)
}

/** Tanggal YYYY-MM-DD di WIB. */
export function wibDate(now) {
  return new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10)
}

export function contextLines(ctx) {
  const lines = ['Kategori yang boleh dipakai (slug: nama):']
  for (const c of ctx.categories) lines.push(`- ${c.slug}: ${c.name}${c.parentSlug ? ` (sub dari ${c.parentSlug})` : ''}`)
  if (ctx.tags?.length) lines.push('', `Tag yang sudah ada: ${ctx.tags.slice(0, 120).join(', ')}`)
  if (ctx.recentTitles?.length) lines.push('', 'Judul yang sudah pernah dibuat (jangan diulang):', ...ctx.recentTitles.map((t) => `- ${t}`))
  if (ctx.rejections?.length) lines.push('', 'Alasan redaksi menolak hasil sebelumnya (hindari kesalahan yang sama):', ...ctx.rejections.map((r) => `- ${r}`))
  return lines.join('\n')
}

export function guidanceBlock(ctx) {
  return ctx.writing?.siteGuidance ? `\n\n## Arahan redaksi situs\n\n${ctx.writing.siteGuidance}` : ''
}

/** Prompt Researcher & Selector (dengan Google Search). */
export function researchPrompt(ctx, { topic, now, maxSources = 6 }) {
  const system = [
    `Anda periset redaksi situs ${ctx.site.name}. Tugas Anda memilih SATU topik artikel dan mengumpulkan sumber, bukan menulis artikel.`,
    'Pakai pencarian web. Utamakan sumber primer (situs resmi lembaga, instansi, produsen, atau pihak yang dibahas) lalu media kredibel.',
    'Cantumkan hanya URL halaman yang benar-benar ada di hasil pencarian, URL lengkap halaman aslinya (bukan URL pengalihan pencarian). Jangan mengarang URL.',
    guidanceBlock(ctx),
  ].join('\n')
  const prompt = [
    `Tanggal hari ini: ${wibDate(now)} (WIB).`,
    topic ? `Topik dari redaksi: ${topic}` : 'Pilih sendiri satu topik yang bermanfaat, masih relevan, dan belum pernah dibuat.',
    '',
    contextLines(ctx),
    '',
    `Balas HANYA dengan satu objek JSON (tanpa teks lain) berbentuk:`,
    JSON.stringify({
      title: 'judul kerja artikel',
      category: ctx.categories[0]?.slug ?? 'slug-kategori',
      angle: 'sudut pandang dan pertanyaan pembaca yang dijawab',
      imageQuery: 'kata kunci bahasa Inggris untuk mencari foto ilustrasi umum di Wikimedia Commons (tanpa nama merek atau orang)',
      sources: [{ url: 'https://...', title: 'judul halaman', publisher: 'nama situs/lembaga' }],
    }, null, 1),
    `sources: 2-${maxSources} halaman, sumber primer lebih dulu.`,
  ].join('\n')
  return { system, prompt }
}

export const HTTP_URL = /^https?:\/\/[^\s/]+\S*$/

/** Hasil riset -> rencana artikel yang sah terhadap konteks site. */
export function parseResearch(text, ctx, { maxSources = 6 } = {}) {
  const r = parseJsonLoose(text, 'hasil riset')
  const slugs = ctx.categories.map((c) => c.slug)
  if (!slugs.includes(r.category)) throw new Error(`hasil riset memilih kategori "${r.category}" yang tidak aktif (${slugs.join(', ')})`)
  const seen = new Set()
  const sources = []
  for (const s of Array.isArray(r.sources) ? r.sources : []) {
    const url = String(s?.url ?? '').trim()
    if (!HTTP_URL.test(url) || seen.has(url) || /vertexaisearch\.cloud\.google\.com|google\.com\/url/.test(url)) continue
    seen.add(url)
    sources.push({ url, title: String(s.title ?? '').trim() || url, publisher: String(s.publisher ?? '').trim() || null })
    if (sources.length >= maxSources) break
  }
  if (!sources.length) throw new Error('hasil riset tanpa URL sumber yang sah')
  return {
    title: String(r.title ?? '').trim(),
    category: r.category,
    angle: String(r.angle ?? '').trim(),
    imageQuery: String(r.imageQuery ?? '').trim(),
    sources,
  }
}

export const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

/** HTML -> teks polos ringkas untuk bahan penulis dan pemeriksa fakta. */
export function htmlToText(html) {
  return String(html ?? '')
    .replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/(p|div|section|article|h[1-6]|li|tr|br|ul|ol|table|header|footer|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') {
        const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
        return Number.isFinite(code) ? String.fromCodePoint(code) : m
      }
      return ENTITIES[e.toLowerCase()] ?? m
    })
    .replace(/[ \t\f\v\r]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Sumber kandidat + respons HTTP (fullResponse n8n) -> sumber yang terbukti
 * bisa dibuka (HTTP 200, teks/HTML, isi cukup), dengan teksnya.
 */
export function verifySources(candidates, responses, { maxChars = 12_000, minChars = 200 } = {}) {
  const verified = []
  const rejected = []
  candidates.forEach((source, i) => {
    const res = responses[i] ?? {}
    const status = Number(res.statusCode ?? 0)
    const type = String(res.headers?.['content-type'] ?? '')
    if (status !== 200) return rejected.push({ url: source.url, reason: `HTTP ${status || 'gagal'}` })
    if (type && !/text\/html|text\/plain|application\/xhtml/i.test(type)) return rejected.push({ url: source.url, reason: `bukan halaman teks (${type})` })
    const body = typeof res.body === 'string' ? res.body : res.data ?? ''
    const text = /<[a-z!]/i.test(String(body).slice(0, 2_000)) ? htmlToText(body) : String(body).trim()
    if (text.length < minChars) return rejected.push({ url: source.url, reason: 'isi terlalu sedikit' })
    verified.push({ ...source, text: text.slice(0, maxChars) })
  })
  return { verified, rejected }
}

export function sourcesBlock(sources) {
  return sources.map((s, i) => `### Sumber ${i + 1}: ${s.title}\nURL: ${s.url}${s.publisher ? `\nPenerbit: ${s.publisher}` : ''}\n\n${s.text}`).join('\n\n')
}

/** Prompt Writer: aturan dari Playbook + sumber terverifikasi saja. */
export function writerPrompt(ctx, research, sources, { now, minWords, maxWords }) {
  const system = [
    ctx.writing.generalRules,
    '7. Riset sudah dilakukan: tulis HANYA dari teks sumber yang diberikan. Jangan memakai pengetahuan lain untuk angka, tanggal, nama, syarat, atau prosedur. references hanya boleh berisi URL dari daftar sumber yang diberikan.',
    guidanceBlock(ctx),
  ].join('\n')
  const prompt = [
    `# Tugas: tulis satu artikel untuk situs ${ctx.site.name}`,
    `Tanggal hari ini: ${wibDate(now)} (WIB).`,
    `Judul kerja: ${research.title}`,
    `Kategori: ${research.category}`,
    research.angle ? `Sudut pandang: ${research.angle}` : '',
    `Panjang isi: ${minWords}-${maxWords} kata.`,
    '',
    contextLines(ctx),
    '',
    '## Sumber terverifikasi',
    '',
    sourcesBlock(sources),
    '',
    '## Format jawaban',
    '',
    'Balas HANYA dengan satu objek JSON sesuai JSON Schema di bawah, tanpa teks lain.',
    '- blocks: facts (hanya block pertama, opsional), paragraph, heading (level 2 atau 3, minimal 2 heading), quote, list, link. Teks polos, bukan HTML atau Markdown.',
    '- excerpt tidak boleh sama dengan paragraf pertama.',
    '- URL facts.source dan block link wajib juga ada di references.',
    '- agentNote: sumber yang dipakai, klaim yang masih diragukan, hal yang perlu dicek manusia.',
    '',
    'JSON Schema:',
    JSON.stringify(ctx.writing.answerSchema),
  ].filter((l) => l !== '').join('\n')
  return { system, prompt }
}

/** Jumlah kata di teks yang dibaca pembaca. */
export function wordCount(answer) {
  const parts = []
  for (const b of answer?.blocks ?? []) {
    if (b.type === 'paragraph' || b.type === 'heading' || b.type === 'quote') parts.push(b.text)
    if (b.type === 'list') parts.push(...(b.items ?? []))
    if (b.type === 'facts') for (const it of b.items ?? []) parts.push(it.label, it.value, it.note ?? '')
  }
  return parts.join(' ').split(/\s+/).filter(Boolean).length
}

/**
 * Pemeriksaan murah sebelum memanggil Playbook/LLM lagi: panjang, excerpt,
 * dan referensi harus dari sumber terverifikasi (anti URL karangan).
 * Aturan bentuk lainnya diperiksa Playbook (POST .../generated dryRun).
 */
export function precheckAnswer(answer, { sources, minWords, maxWords }) {
  const issues = []
  const add = (field, message) => issues.push({ field, message })
  if (!answer || typeof answer !== 'object') return [{ field: '', message: 'jawaban bukan objek JSON' }]
  const words = wordCount(answer)
  if (words < minWords) add('blocks', `isi terlalu pendek: ${words} kata (minimal ${minWords})`)
  if (words > maxWords * 1.25) add('blocks', `isi terlalu panjang: ${words} kata (maksimal ${maxWords})`)
  const first = (answer.blocks ?? []).find((b) => b.type === 'paragraph')
  if (first && answer.excerpt && first.text.trim() === String(answer.excerpt).trim()) add('excerpt', 'excerpt tidak boleh sama dengan paragraf pertama')
  const allowed = new Set(sources.map((s) => s.url))
  ;(answer.references ?? []).forEach((r, i) => {
    if (!allowed.has(r?.url)) add(`references.${i}.url`, `URL ${r?.url} bukan salah satu sumber terverifikasi; pakai hanya URL dari daftar sumber`)
  })
  return issues
}

/** Jawaban (skema brief) -> payload v1 Playbook, sama dengan answerToPayload di brief.ts. */
export function answerToPayload(answer, { author = null, image = null } = {}) {
  const payload = {
    version: 1,
    title: answer.title,
    slug: answer.slug,
    excerpt: answer.excerpt,
    category: answer.category,
    tags: answer.tags ?? [],
    format: 'STANDARD',
    images: [],
    body: { version: 3, blocks: answer.blocks },
    references: answer.references ?? [],
    seo: { description: answer.seoDescription },
  }
  if (author) payload.author = author
  if (image) {
    payload.images = [{ key: 'cover', ...image }]
    payload.cover = 'cover'
  }
  return payload
}

/** Respons POST .../generated (fullResponse) -> galat per field untuk editor; null = lolos. */
export function playbookIssues(res) {
  const status = Number(res?.statusCode ?? 0)
  if (status === 200 || status === 201) return null
  const data = res?.body?.data ?? res?.body ?? {}
  if (status === 409 || status === 422) {
    const issues = (data.issues ?? []).map((i) => ({ field: String(i.field ?? '').replace(/^payload\./, ''), message: String(i.message ?? '') }))
    return issues.length ? issues : [{ field: '', message: String(res?.body?.statusMessage ?? res?.body?.message ?? `HTTP ${status}`) }]
  }
  throw new Error(`Playbook menjawab HTTP ${status || 'gagal'}: ${JSON.stringify(res?.body ?? '').slice(0, 300)}`)
}

/** Prompt Fact Checker: klaim di draf vs teks sumber mentah. */
export function factCheckPrompt(answer, sources) {
  const system = [
    'Anda pemeriksa fakta redaksi yang teliti dan skeptis. Anda tidak menulis ulang artikel.',
    'Periksa setiap klaim faktual di draf (angka, nominal, tanggal, kuota, syarat, nama, pasal, prosedur, kutipan) terhadap teks sumber yang diberikan.',
    'Klaim yang tidak tertulis di sumber, berbeda dengan sumber, atau disimpulkan terlalu jauh adalah masalah. Gaya bahasa bukan urusan Anda.',
  ].join('\n')
  const prompt = [
    '## Draf (JSON)',
    JSON.stringify(answer),
    '',
    '## Teks sumber',
    sourcesBlock(sources),
    '',
    'Balas HANYA dengan satu objek JSON:',
    JSON.stringify({ passed: true, issues: [{ claim: 'kutipan klaim di draf', problem: 'apa yang salah dan apa kata sumber', field: 'blocks.3.text' }], summary: '1-3 kalimat: apa yang sudah dicek dan hasilnya' }),
    'passed = true hanya bila tidak ada masalah.',
  ].join('\n')
  return { system, prompt }
}

export function parseFactCheck(text) {
  const r = parseJsonLoose(text, 'hasil cek fakta')
  const issues = (Array.isArray(r.issues) ? r.issues : [])
    .filter((i) => i && (i.claim || i.problem))
    .map((i) => ({ field: String(i.field ?? ''), message: `Klaim "${String(i.claim ?? '').slice(0, 300)}": ${String(i.problem ?? '').slice(0, 500)}` }))
  return { passed: r.passed === true && issues.length === 0, issues, summary: String(r.summary ?? '').trim().slice(0, 1_000) }
}

/** Prompt Editor: perbaiki draf sesuai daftar temuan, sumber tetap sama. */
export function editorPrompt(ctx, answer, issues, sources, { minWords, maxWords }) {
  const system = [
    ctx.writing.generalRules,
    '7. Anda editor. Perbaiki draf HANYA sesuai daftar temuan, tetap berdasarkan teks sumber yang diberikan. Klaim yang tidak didukung sumber dihapus atau diluruskan, bukan dicarikan pembenaran.',
    guidanceBlock(ctx),
  ].join('\n')
  const prompt = [
    '## Temuan yang wajib diperbaiki',
    ...issues.map((i) => `- ${i.field ? `[${i.field}] ` : ''}${i.message}`),
    '',
    '## Draf saat ini (JSON)',
    JSON.stringify(answer),
    '',
    '## Sumber terverifikasi',
    sourcesBlock(sources),
    '',
    `Panjang isi: ${minWords}-${maxWords} kata. Balas HANYA dengan draf lengkap yang sudah diperbaiki, satu objek JSON sesuai JSON Schema berikut:`,
    JSON.stringify(ctx.writing.answerSchema),
  ].join('\n')
  return { system, prompt }
}

export const FREE_LICENSE = /^(cc0|public domain|pd\b|pdm|cc[ -]by(-sa)?[ -]\d(\.\d)?)/i

/**
 * Respons API Wikimedia Commons (generator=search, prop=imageinfo) -> gambar
 * berlisensi bebas pertama yang cukup lebar, dengan kredit. null = tidak ada.
 */
export function pickCommonsImage(api, { minWidth = 800 } = {}) {
  const pages = Object.values(api?.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
  for (const page of pages) {
    const info = page.imageinfo?.[0]
    if (!info || !/^image\/(jpeg|png|webp)$/.test(info.mime ?? '') || (info.width ?? 0) < minWidth) continue
    const meta = info.extmetadata ?? {}
    const license = htmlToText(meta.LicenseShortName?.value ?? '')
    if (!FREE_LICENSE.test(license)) continue
    const artist = htmlToText(meta.Artist?.value ?? '').replace(/\s+/g, ' ').slice(0, 150) || 'Tidak diketahui'
    const description = htmlToText(meta.ImageDescription?.value ?? '').replace(/\s+/g, ' ')
    return {
      downloadUrl: info.thumburl ?? info.url,
      sourceUrl: info.descriptionurl,
      credit: `Foto: ${artist} / Wikimedia Commons (${license})`.slice(0, 300),
      description: description.slice(0, 300),
      title: String(page.title ?? '').replace(/^File:/, '').replace(/\.[a-z]+$/i, ''),
    }
  }
  return null
}

/** Kunci idempotensi per run n8n: ulang kirim di run yang sama = hasil yang sama. */
export function externalIdFor(executionId, slug) {
  return `n8n-${executionId}-${slug}`.slice(0, 200)
}

/** Catatan untuk redaksi di Antrian terbit (maks 5.000 karakter). */
export function buildAgentNote({ answer, factCheck, sources, rejected = [], models, attempts, imageNote }) {
  return [
    answer.agentNote,
    `Cek fakta otomatis: ${factCheck.summary || (factCheck.passed ? 'lolos' : 'ada temuan')}`,
    `Sumber terverifikasi (HTTP 200): ${sources.map((s) => s.url).join(', ')}`,
    rejected.length ? `Sumber ditolak: ${rejected.map((r) => `${r.url} (${r.reason})`).join(', ')}` : '',
    imageNote,
    `Otomasi n8n: model ${models}; perbaikan editor ${attempts}x.`,
  ].filter(Boolean).join('\n\n').slice(0, 5_000)
}
