import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { MASCOT_PLACEMENTS, MASCOT_STATES, MAX_LINE_LENGTH, brandFileNames, buildBrandView, buildMascotView, buildWebManifest, parseBrandConfig } from './site-brand-config'

const base = { version: 1 as const, icons: {}, mascot: null }
const mascot = {
  name: 'Tokoh Uji',
  lore: null,
  bust: { welcoming: { file: 'bust-welcoming.v1.svg', width: 512, height: 512 } },
  lines: { home: 'Sapaan uji.' },
  seriousCategories: ['bansos'],
  noMascotCategories: [],
}

describe('parseBrandConfig', () => {
  it('menerima brand.json minimal tanpa maskot', () => {
    const config = parseBrandConfig({ version: 1 }, 'uji')
    expect(config.mascot ?? null).toBeNull()
    expect(buildMascotView(config, 'uji')).toBeNull()
  })

  it('menolak versi lain, kunci tak dikenal, nama berkas berbahaya, state/penempatan asing, warna salah', () => {
    expect(() => parseBrandConfig({ version: 2 }, 'uji')).toThrow(/version/)
    expect(() => parseBrandConfig({ version: 1, lain: true }, 'uji')).toThrow(/lain/)
    expect(() => parseBrandConfig({ ...base, icons: { faviconSvg: '../x.svg' } }, 'uji')).toThrow(/icons\.faviconSvg/)
    expect(() => parseBrandConfig({ ...base, icons: { faviconSvg: 'a/b.svg' } }, 'uji')).toThrow(/faviconSvg/)
    expect(() => parseBrandConfig({ ...base, icons: { icon192: 'x.exe' } }, 'uji')).toThrow(/icon192/)
    expect(() => parseBrandConfig({ ...base, themeColor: 'biru' }, 'uji')).toThrow(/themeColor/)
    expect(() => parseBrandConfig({ ...base, mascot: { ...mascot, bust: { gembira: mascot.bust.welcoming } } }, 'uji')).toThrow(/bust/)
    expect(() => parseBrandConfig({ ...base, mascot: { ...mascot, lines: { halaman: 'x' } } }, 'uji')).toThrow(/lines/)
  })

  it('menolak ucapan lebih dari 120 karakter, kosong, dan slug tidak sah', () => {
    const lines = (home: string) => ({ ...base, mascot: { ...mascot, lines: { home } } })
    expect(parseBrandConfig(lines('x'.repeat(MAX_LINE_LENGTH)), 'uji')).toBeTruthy()
    expect(() => parseBrandConfig(lines('x'.repeat(MAX_LINE_LENGTH + 1)), 'uji')).toThrow(/lines\.home/)
    expect(() => parseBrandConfig(lines('   '), 'uji')).toThrow(/lines\.home/)
    expect(() => parseBrandConfig({ ...base, mascot: { ...mascot, seriousCategories: ['Bansos!'] } }, 'uji')).toThrow(/seriousCategories/)
  })

  it('menolak gambar tanpa ukuran', () => {
    expect(() => parseBrandConfig({ ...base, mascot: { ...mascot, bust: { welcoming: { file: 'a.svg' } } } }, 'uji')).toThrow(/width/)
  })
})

describe('view dari brand.json', () => {
  const config = parseBrandConfig({
    version: 1,
    shortName: 'Uji',
    themeColor: '#0e2f56',
    icons: { faviconSvg: 'f.svg', favicon16: 'f16.png', favicon32: 'f32.png', appleTouch: 'a.png', icon192: 'i192.png', icon512: 'i512.png', iconMaskable512: 'm512.png' },
    mascot,
  }, 'uji')

  it('maskot: URL di bawah /media/<kode>/brand, alt kosong, width/height selalu ada, state yang tidak ada tidak muncul', () => {
    const view = buildMascotView(config, 'uji')
    expect(view?.bust.welcoming).toMatchObject({ src: '/media/uji/brand/bust-welcoming.v1.svg', alt: '', width: 512, height: 512 })
    expect(view?.bust.serious).toBeUndefined()
    expect(view?.lines).toEqual({ home: 'Sapaan uji.' })
    expect(view?.seriousCategories).toEqual(['bansos'])
  })

  it('brand: ikon, apple-touch, warna, tautan manifest', () => {
    expect(buildBrandView(config, 'uji')).toEqual({
      faviconSvg: '/media/uji/brand/f.svg',
      faviconPng: [
        { href: '/media/uji/brand/f16.png', width: 16, height: 16, type: 'image/png' },
        { href: '/media/uji/brand/f32.png', width: 32, height: 32, type: 'image/png' },
      ],
      appleTouch: { href: '/media/uji/brand/a.png', width: 180, height: 180, type: 'image/png' },
      themeColor: '#0e2f56',
      manifestHref: '/manifest.webmanifest',
      wordmark: null,
    })
  })

  it('wordmark: dua varian berwarna tetap lewat URL media; ikut daftar berkas; berkas asing ditolak', () => {
    const wordmark = { ink: { file: 'w-ink.svg', width: 723, height: 74 }, light: { file: 'w-light.svg', width: 723, height: 74 } }
    const withWordmark = parseBrandConfig({ ...base, wordmark }, 'uji')
    expect(buildBrandView(withWordmark, 'uji').wordmark).toEqual({
      ink: { src: '/media/uji/brand/w-ink.svg', width: 723, height: 74 },
      light: { src: '/media/uji/brand/w-light.svg', width: 723, height: 74 },
    })
    expect(brandFileNames(withWordmark)).toEqual(['w-ink.svg', 'w-light.svg'])
    expect(() => parseBrandConfig({ ...base, wordmark: { ink: wordmark.ink } }, 'uji')).toThrow(/wordmark\.light/)
    expect(() => parseBrandConfig({ ...base, wordmark: { ...wordmark, ink: { ...wordmark.ink, file: '../x.svg' } } }, 'uji')).toThrow(/wordmark\.ink\.file/)
  })

  it('manifest: 192, 512, maskable 512; nama dan warna dari data', () => {
    const manifest = buildWebManifest(config, { code: 'uji', name: 'Situs Uji', tagline: 'Tagline' })
    expect(manifest).toMatchObject({ name: 'Situs Uji', short_name: 'Uji', description: 'Tagline', start_url: '/', theme_color: '#0e2f56', display: 'standalone' })
    expect(manifest.icons.map((icon) => [icon.sizes, icon.purpose])).toEqual([['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']])
  })

  it('daftar berkas yang dirujuk: unik dan terurut', () => {
    expect(brandFileNames(config)).toEqual(['a.png', 'bust-welcoming.v1.svg', 'f.svg', 'f16.png', 'f32.png', 'i192.png', 'i512.png', 'm512.png'])
  })
})

describe('brand.json BeritaKonoha', () => {
  const dir = new URL('../../scripts/sites/beritakonoha/', import.meta.url)
  const config = parseBrandConfig(JSON.parse(readFileSync(new URL('brand.json', dir), 'utf8')), 'beritakonoha')

  it('sah, tujuh state, semua penempatan berkalimat, tanpa jam', () => {
    const view = buildMascotView(config, 'beritakonoha')
    expect(Object.keys(view?.bust ?? {}).sort()).toEqual([...MASCOT_STATES].sort())
    expect(Object.keys(view?.lines ?? {}).sort()).toEqual([...MASCOT_PLACEMENTS].sort())
    for (const line of Object.values(view?.lines ?? {})) expect(line).not.toMatch(/selamat (pagi|siang|sore|malam)|nanti saya/i)
  })

  it('wordmark dua varian tanpa currentColor (jalan <img>, bukan teks)', () => {
    const view = buildBrandView(config, 'beritakonoha')
    expect(view.wordmark?.ink.src).toBe('/media/beritakonoha/brand/wordmark-ink.v1.svg')
    expect(view.wordmark?.light.src).toBe('/media/beritakonoha/brand/wordmark-light.v1.svg')
    for (const name of ['wordmark-ink.v1.svg', 'wordmark-light.v1.svg']) expect(readFileSync(new URL(`brand/${name}`, dir), 'utf8')).not.toMatch(/currentColor/i)
  })

  it('semua berkas yang dirujuk ada, dan kategori serius tidak tumpang tindih dengan tanpa maskot', () => {
    for (const name of brandFileNames(config)) expect(existsSync(new URL(`brand/${name}`, dir)), name).toBe(true)
    const view = buildMascotView(config, 'beritakonoha')
    expect(view?.seriousCategories.filter((slug) => view.noMascotCategories.includes(slug))).toEqual([])
  })
})
