import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BUST_VIEWBOX, EXPORT_STATES, MAX_BUST_GZIP_BYTES, buildBust, buildWordmark, bustFileName, checkBust, checkWordmark, gzipSize, parseSheet, wordmarkFileName } from './mascot-export'

const master = new URL('../../../../docs/New-UI-UX/deliverables/mascot/r2/a-galuh-ekspresi.svg', import.meta.url)
const brandDir = new URL('../sites/beritakonoha/brand/', import.meta.url)
const sheet = parseSheet(readFileSync(master, 'utf8'))

describe('ekspor bust dari master', () => {
  it('lembar punya ketujuh state web', () => {
    for (const state of EXPORT_STATES) expect(sheet.states.has(state), state).toBe(true)
  })

  it.each(EXPORT_STATES)('%s: viewBox identik, tanpa panel/label/efek, rujukan lengkap, <= 8 KB gzip', (state) => {
    const svg = buildBust(sheet, state)
    expect(svg).toContain(`viewBox="${BUST_VIEWBOX}"`)
    expect(checkBust(svg)).toEqual([])
    expect(gzipSize(svg)).toBeLessThanOrEqual(MAX_BUST_GZIP_BYTES)
  })

  it.each(EXPORT_STATES)('%s: berkas di repo sama dengan hasil ekspor master (tanpa suntingan tangan)', (state) => {
    expect(readFileSync(new URL(bustFileName(state), brandDir), 'utf8')).toBe(buildBust(sheet, state))
  })

  it('state tidak ada: galat, bukan diam-diam state lain', () => {
    expect(() => buildBust(sheet, 'bahagia')).toThrow(/state tidak ada/)
  })
})

describe('checkBust', () => {
  const ok = '<svg viewBox="0 0 512 512"><g id="x"/></svg>'
  it('lolos untuk berkas bersih', () => expect(checkBust(ok)).toEqual([]))
  it('menandai viewBox lain, <text>, latar panel, rujukan menggantung, dan skrip', () => {
    const problems = checkBust('<svg viewBox="0 0 300 350"><text>x</text><rect width="300" height="350" fill="#f4efe4"/><use xlink:href="#hilang"/><script>1</script></svg>')
    expect(problems).toEqual(expect.arrayContaining(['viewBox bukan 0 0 512 512', 'memuat <text>', 'memuat latar panel/lembar', 'rujukan #hilang tidak ada', 'memuat <script>']))
  })
  it('menandai berkas di atas anggaran gzip', () => {
    const noisy = `<svg viewBox="0 0 512 512">${Array.from({ length: 4000 }, (_, i) => `<path d="M${i * 7919 % 997} ${i * 104729 % 991} L${i * 31 % 499} ${i * 17 % 487}"/>`).join('')}</svg>`
    expect(checkBust(noisy).some((problem) => problem.startsWith('gzip'))).toBe(true)
  })
})

describe('wordmark berwarna tetap', () => {
  const master = readFileSync(new URL('wordmark.v1.svg', brandDir), 'utf8')
  const spec = JSON.parse(readFileSync(new URL('export.json', brandDir), 'utf8')) as { wordmarkVariants: { suffixFromX: number, ink: { main: string, suffix: string }, light: { main: string, suffix: string } } }
  const { suffixFromX } = spec.wordmarkVariants

  it.each(['ink', 'light'] as const)('%s: berkas di repo sama dengan hasil ekspor, dua path, tanpa currentColor', (variant) => {
    const svg = buildWordmark(master, suffixFromX, spec.wordmarkVariants[variant])
    expect(readFileSync(new URL(wordmarkFileName(variant), brandDir), 'utf8')).toBe(svg)
    expect(checkWordmark(svg)).toEqual([])
    expect(svg).toContain(`fill="${spec.wordmarkVariants[variant].suffix}"`)
  })

  it('akhiran = tepat lima subpath (".", titik i, batang i, badan d, lubang d); huruf master tidak berubah', () => {
    const svg = buildWordmark(master, suffixFromX, spec.wordmarkVariants.ink)
    const paths = [...svg.matchAll(/<path fill="[^"]+" d="([^"]+)"/g)].map((m) => m[1] ?? '')
    expect(paths).toHaveLength(2)
    expect((paths[1] ?? '').match(/M/g)).toHaveLength(5)
    const original = /<path[^>]*\bd="([^"]+)"/.exec(master)?.[1]
    expect(`${paths[0]}${paths[1]}`).toBe(original)
  })

  it('menolak pemisah yang tidak membagi huruf, dan warna selain #rrggbb', () => {
    expect(() => buildWordmark(master, 0, spec.wordmarkVariants.ink)).toThrow(/tidak membagi/)
    expect(() => buildWordmark(master, 99999, spec.wordmarkVariants.ink)).toThrow(/tidak membagi/)
    expect(() => buildWordmark(master, suffixFromX, { main: 'currentColor', suffix: '#ffffff' })).toThrow(/#rrggbb/)
  })

  it('checkWordmark menandai currentColor dan <text>', () => {
    expect(checkWordmark('<svg viewBox="0 0 1 1"><path fill="currentColor" d="M0 0"/><text>x</text></svg>')).toEqual(expect.arrayContaining(['memuat currentColor']))
  })
})
