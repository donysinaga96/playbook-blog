import { describe, expect, it } from 'vitest'
import { agentQualityIssues } from './agent-quality'
import { parseGeneratedPayload, type GeneratedPayload } from './payload'

const SOURCE = 'https://contoh.test/layanan'

function payload(overrides: Record<string, unknown> = {}, blocks?: unknown[]): GeneratedPayload {
  const raw = {
    version: 1,
    title: 'Cara Mengurus Layanan Contoh',
    category: 'panduan',
    body: {
      version: 3,
      blocks: blocks ?? [
        { type: 'facts', items: [{ label: 'Biaya', value: 'Gratis', highlight: true }], source: { label: 'Situs resmi', url: SOURCE } },
        { type: 'paragraph', text: 'Pembuka yang langsung menjawab.' },
        { type: 'heading', level: 2, text: 'Syarat' },
        { type: 'list', style: 'bullet', items: ['KTP', 'KK'] },
        { type: 'heading', level: 3, text: 'Langkah' },
        { type: 'link', label: 'Buka situs resmi', url: SOURCE },
      ],
    },
    references: [{ title: 'Situs resmi', url: SOURCE }],
    ...overrides,
  }
  const parsed = parseGeneratedPayload(raw)
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.issues))
  return parsed.payload
}

const paths = (p: GeneratedPayload) => agentQualityIssues(p).map((i) => i.path)

describe('agentQualityIssues', () => {
  it('payload rapi lolos', () => {
    expect(agentQualityIssues(payload())).toEqual([])
  })

  it('tanpa referensi ditolak', () => {
    expect(paths(payload({ references: [] }, [
      { type: 'paragraph', text: 'Isi.' },
      { type: 'heading', level: 2, text: 'A' },
      { type: 'heading', level: 2, text: 'B' },
    ]))).toEqual(['references'])
  })

  it.each([
    ['tebal Markdown', 'Ini **penting** sekali.'],
    ['heading Markdown', '## Syarat'],
    ['tautan Markdown', 'Lihat [situs](https://contoh.test).'],
    ['tag HTML', 'Baris satu<br>baris dua'],
    ['paragraf HTML', '<p>Isi</p>'],
  ])('%s di teks polos ditolak', (_label, text) => {
    const p = payload({}, [
      { type: 'paragraph', text },
      { type: 'heading', level: 2, text: 'A' },
      { type: 'heading', level: 2, text: 'B' },
    ])
    expect(paths(p)).toEqual(['body.blocks.0.text'])
  })

  it('tanda biasa tidak dianggap markup', () => {
    const p = payload({}, [
      { type: 'paragraph', text: 'Suhu < 30 derajat dan harga > Rp10.000; pakai tanda * untuk catatan, #1 di daftar.' },
      { type: 'heading', level: 2, text: 'A' },
      { type: 'heading', level: 2, text: 'B' },
    ])
    expect(agentQualityIssues(p)).toEqual([])
  })

  it('markup di item list dan facts ikut diperiksa', () => {
    const p = payload({}, [
      { type: 'facts', items: [{ label: 'Biaya', value: '**Gratis**' }] },
      { type: 'heading', level: 2, text: 'A' },
      { type: 'list', style: 'bullet', items: ['aman', '<b>tebal</b>'] },
      { type: 'heading', level: 2, text: 'B' },
    ])
    expect(paths(p)).toEqual(['body.blocks.0.items.0.value', 'body.blocks.2.items.1'])
  })

  it('kurang dari 2 subjudul level 2/3 ditolak (level 4 tidak dihitung)', () => {
    const p = payload({}, [
      { type: 'paragraph', text: 'Isi.' },
      { type: 'heading', level: 2, text: 'A' },
      { type: 'heading', level: 4, text: 'B' },
    ])
    expect(paths(p)).toEqual(['body.blocks'])
  })

  it('facts bukan block pertama ditolak', () => {
    const p = payload({}, [
      { type: 'paragraph', text: 'Isi.' },
      { type: 'facts', items: [{ label: 'Biaya', value: 'Gratis' }] },
      { type: 'heading', level: 2, text: 'A' },
      { type: 'heading', level: 2, text: 'B' },
    ])
    expect(paths(p)).toEqual(['body.blocks.1'])
  })

  it('URL facts.source dan block link wajib ada di references (mailto tidak)', () => {
    const p = payload({}, [
      { type: 'facts', items: [{ label: 'Biaya', value: 'Gratis' }], source: { label: 'Lain', url: 'https://lain.test/a' } },
      { type: 'heading', level: 2, text: 'A' },
      { type: 'link', label: 'Situs lain', url: 'https://lain.test/b' },
      { type: 'link', label: 'Email redaksi', url: 'mailto:redaksi@contoh.test' },
      { type: 'heading', level: 2, text: 'B' },
    ])
    expect(paths(p)).toEqual(['body.blocks.0.source.url', 'body.blocks.2.url'])
  })
})
