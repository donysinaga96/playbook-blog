import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BUST_VIEWBOX, EXPORT_STATES, MAX_BUST_GZIP_BYTES, buildBust, buildWordmark, bustFileName, checkBust, checkWordmark, gzipSize, parseSheet, wordmarkFileName } from './mascot-export'

const legacyMaster = new URL('../../../../docs/New-UI-UX/deliverables/mascot/r2/a-galuh-ekspresi.svg', import.meta.url)
const v2MasterDir = new URL('../../../../docs/New-UI-UX-v2-proposal/master/', import.meta.url)
const brandDir = new URL('../sites/beritakonoha/brand/', import.meta.url)
const sheet = parseSheet(readFileSync(legacyMaster, 'utf8'))

describe('ekspor bust dari master SVG (unit)', () => {
  it('lembar punya ketujuh state web', () => {
    for (const state of EXPORT_STATES) expect(sheet.states.has(state), state).toBe(true)
  })

  it.each(EXPORT_STATES)('%s: viewBox identik, tanpa panel/label/efek, rujukan lengkap, <= 8 KB gzip', (state) => {
    const svg = buildBust(sheet, state)
    expect(svg).toContain(`viewBox="${BUST_VIEWBOX}"`)
    expect(checkBust(svg)).toEqual([])
    expect(gzipSize(svg)).toBeLessThanOrEqual(MAX_BUST_GZIP_BYTES)
  })

  it('state tidak ada: galat, bukan diam-diam state lain', () => {
    expect(() => buildBust(sheet, 'bahagia')).toThrow(/state tidak ada/)
  })
})

describe('aset brand v2 BeritaKonoha', () => {
  const spec = JSON.parse(readFileSync(new URL('export.json', brandDir), 'utf8')) as {
    version: string
    bustExt: 'webp' | 'png'
    icon: string
    glyph: string
    og: string
    wordmarkVersion: string
    wordmarkVariants: { suffixFromX: number, ink: { main: string, suffix: string }, light: { main: string, suffix: string } }
  }

  it.each(EXPORT_STATES)('%s: bust 3D WebP v2 di repo sama dengan master dan <= 100 KB', (state) => {
    const outFile = bustFileName(state, spec.version, spec.bustExt)
    const exported = readFileSync(new URL(outFile, brandDir))
    const master = readFileSync(new URL(`bust-${state}.${spec.bustExt}`, v2MasterDir))
    expect(Buffer.compare(exported, master)).toBe(0)
    expect(exported.length).toBeLessThanOrEqual(100 * 1024)
  })

  it('glif & favicon SVG v2 sama dengan master Civic Diamond Crest', () => {
    const master = readFileSync(new URL(spec.glyph, v2MasterDir), 'utf8')
    expect(readFileSync(new URL(`glyph.${spec.version}.svg`, brandDir), 'utf8')).toBe(master)
    expect(readFileSync(new URL(`favicon.${spec.version}.svg`, brandDir), 'utf8')).toBe(master)
    expect(master).not.toMatch(/<script\b|<foreignObject\b/i)
  })

  it('OG default v2 ada di repo, sama dengan master, dan <= 200 KB', () => {
    const ogName = `og-default.${spec.version}.png`
    expect(existsSync(new URL(ogName, brandDir))).toBe(true)
    const exported = readFileSync(new URL(ogName, brandDir))
    const master = readFileSync(new URL(spec.og, v2MasterDir))
    expect(Buffer.compare(exported, master)).toBe(0)
    expect(exported.length).toBeLessThanOrEqual(200 * 1024)
  })

  it('wordmark berwarna tetap', () => {
    const master = readFileSync(new URL('wordmark.v1.svg', brandDir), 'utf8')
    const { suffixFromX } = spec.wordmarkVariants
    for (const variant of ['ink', 'light'] as const) {
      const svg = buildWordmark(master, suffixFromX, spec.wordmarkVariants[variant])
      expect(readFileSync(new URL(wordmarkFileName(variant, spec.wordmarkVersion), brandDir), 'utf8')).toBe(svg)
      expect(checkWordmark(svg)).toEqual([])
      expect(svg).toContain(`fill="${spec.wordmarkVariants[variant].suffix}"`)
    }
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

describe('wordmark berwarna tetap (unit)', () => {
  const master = readFileSync(new URL('wordmark.v1.svg', brandDir), 'utf8')
  const spec = JSON.parse(readFileSync(new URL('export.json', brandDir), 'utf8')) as { wordmarkVariants: { suffixFromX: number, ink: { main: string, suffix: string }, light: { main: string, suffix: string } } }
  const { suffixFromX } = spec.wordmarkVariants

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
