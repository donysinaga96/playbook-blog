#!/usr/bin/env node
// Tiruan Gemini API + Wikimedia Commons + halaman sumber untuk uji E2E
// workflow n8n tanpa API key (n8n/README.md, "Uji lokal").
//
//   node n8n/test/mock-services.mjs [port]     (bawaan 5690)
//
//   POST /v1beta/models/<model>:generateContent  jawaban sesuai tahap:
//        riset (ada tool google_search), penulis (draf pertama SENGAJA cacat:
//        Markdown + excerpt = paragraf pertama), editor (draf benar),
//        cek fakta (lolos). Env MOCK_FACT_FAIL=1 = cek fakta selalu gagal.
//   GET  /w/api.php          hasil pencarian Commons (1 foto CC BY-SA)
//   GET  /gambar.png         PNG 1280x720 sungguhan (zlib bawaan Node)
//   GET  /sumber/<n>         halaman sumber HTML
//   POST /bot<token>/sendMessage  tiruan Telegram (credential baseUrl)
//   GET  /calls              log tahap yang dipanggil (untuk diperiksa)
import http from 'node:http'
import { crc32, deflateSync } from 'node:zlib'

const port = Number(process.argv[2] ?? 5690)
const base = process.env.MOCK_BASE_URL ?? `http://localhost:${port}`
const calls = []

/** PNG RGB polos yang sah (bisa diolah sharp di Playbook untuk varian). */
function solidPng(width, height, [r, g, b]) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body))
    return Buffer.concat([len, body, crc])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr.set([8, 2, 0, 0, 0], 8)
  const row = Buffer.alloc(1 + width * 3)
  for (let x = 0; x < width; x++) row.set([r, g, b], 1 + x * 3)
  const raw = Buffer.concat(Array.from({ length: height }, () => row))
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const png = solidPng(1280, 720, [200, 120, 60])

const filler = (n, topic) => Array.from({ length: n }, (_, i) => `Kalimat penjelasan ${i + 1} tentang ${topic} yang ditulis dari sumber uji.`).join(' ')

function draft(category, { broken }) {
  const first = `Pembuka artikel uji yang langsung menjawab inti topik. ${filler(20, 'pembuka')}`
  return {
    title: 'Cara Uji Otomasi Redaksi',
    slug: `cara-uji-otomasi-redaksi-${Date.now().toString(36)}`,
    excerpt: broken ? first : 'Ringkasan singkat artikel uji otomasi.',
    category,
    tags: ['Uji Otomasi'],
    blocks: [
      { type: 'facts', items: [{ label: 'Biaya', value: 'Gratis', highlight: true }], source: { label: 'Sumber uji 1', url: `${base}/sumber/1` } },
      { type: 'paragraph', text: first },
      { type: 'heading', level: 2, text: 'Bagian pertama' },
      { type: 'paragraph', text: broken ? `Ini **penting**. ${filler(25, 'bagian pertama')}` : filler(25, 'bagian pertama') },
      { type: 'list', style: 'numbered', items: ['Langkah satu', 'Langkah dua', 'Langkah tiga'] },
      { type: 'heading', level: 2, text: 'Bagian kedua' },
      { type: 'paragraph', text: filler(25, 'bagian kedua') },
      { type: 'link', label: 'Buka sumber uji', url: `${base}/sumber/1` },
    ],
    references: [
      { title: 'Sumber uji 1', url: `${base}/sumber/1`, publisher: 'Mock', kind: 'ARTICLE' },
      { title: 'Sumber uji 2', url: `${base}/sumber/2`, publisher: 'Mock', kind: 'ARTICLE' },
    ],
    seoDescription: 'Deskripsi SEO artikel uji otomasi.',
    agentNote: 'Draf dari mock Gemini.',
  }
}

function gemini(body) {
  const system = body.systemInstruction?.parts?.[0]?.text ?? ''
  const prompt = body.contents?.[0]?.parts?.[0]?.text ?? ''
  const category = /^- ([a-z0-9-]+):/m.exec(prompt)?.[1] ?? /Kategori: ([a-z0-9-]+)/.exec(prompt)?.[1] ?? 'umum'
  let stage
  let answer
  if (body.tools?.some((t) => t.google_search)) {
    stage = 'riset'
    answer = {
      title: 'Cara Uji Otomasi Redaksi', category, angle: 'uji', imageQuery: 'kitchen spices',
      sources: [
        { url: `${base}/sumber/1`, title: 'Sumber uji 1', publisher: 'Mock' },
        { url: `${base}/sumber/2`, title: 'Sumber uji 2', publisher: 'Mock' },
        { url: `${base}/tidak-ada`, title: 'Halaman hilang', publisher: 'Mock' },
      ],
    }
  } else if (system.includes('pemeriksa fakta')) {
    stage = 'cek-fakta'
    answer = process.env.MOCK_FACT_FAIL
      ? { passed: false, issues: [{ claim: 'Gratis', problem: 'sumber menyebut berbayar', field: 'blocks.0' }], summary: 'Ada klaim biaya yang salah.' }
      : { passed: true, issues: [], summary: 'Biaya dan langkah sesuai sumber uji 1.' }
  } else if (prompt.includes('Temuan yang wajib diperbaiki')) {
    stage = 'editor'
    answer = draft(/"category":"([a-z0-9-]+)"/.exec(prompt)?.[1] ?? category, { broken: false })
  } else {
    stage = 'penulis'
    answer = draft(category, { broken: true })
  }
  calls.push(stage)
  return { candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(answer) }] }, finishReason: 'STOP' }] }
}

const commons = {
  query: {
    pages: {
      1: {
        index: 1, title: 'File:Uji rempah.png',
        imageinfo: [{
          mime: 'image/png', width: 1280, height: 720, url: `${base}/gambar.png`, thumburl: `${base}/gambar.png`,
          descriptionurl: 'https://commons.wikimedia.org/wiki/File:Uji_rempah.png',
          extmetadata: { LicenseShortName: { value: 'CC BY-SA 4.0' }, Artist: { value: '<a href="#">Fotografer Uji</a>' }, ImageDescription: { value: 'Rempah di dapur' } },
        }],
      },
    },
  },
}

http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', base)
  let body = ''
  req.on('data', (c) => { body += c })
  req.on('end', () => {
    const json = (status, data) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)) }
    if (req.method === 'POST' && /:generateContent$/.test(url.pathname)) {
      if (!req.headers['x-goog-api-key']) return json(401, { error: { message: 'API key hilang' } })
      return json(200, gemini(JSON.parse(body)))
    }
    if (url.pathname === '/w/api.php') { calls.push('commons'); return json(200, commons) }
    if (url.pathname === '/gambar.png') { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(png) }
    if (/^\/sumber\/\d+$/.test(url.pathname)) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      return res.end(`<html><head><title>Sumber</title><script>var x=1</script></head><body><h1>Sumber ${url.pathname}</h1><p>${filler(40, 'isi sumber')}</p><p>Biaya: Gratis.</p></body></html>`)
    }
    if (/^\/bot[^/]+\/sendMessage$/.test(url.pathname)) {
      const msg = JSON.parse(body || '{}')
      calls.push(String(msg.text ?? '').startsWith('GAGAL') ? 'telegram-galat' : 'telegram')
      return json(200, { ok: true, result: { message_id: calls.length, chat: { id: Number(msg.chat_id) || 0 }, date: 0, text: msg.text } })
    }
    if (url.pathname === '/calls') return json(200, calls)
    res.writeHead(404, { 'content-type': 'text/plain' })
    res.end('tidak ada')
  })
}).listen(port, () => console.log(`[mock] ${base}`))
