import { describe, expect, it } from 'vitest'
import { createMediaUrlResolver } from './storage'
import { buildSrcset, variantKey, variantWidthsFor } from './variants'

describe('varian gambar', () => {
  it('hanya lebar yang lebih kecil dari aslinya', () => {
    expect(variantWidthsFor(1600)).toEqual([320, 640, 960])
    expect(variantWidthsFor(4000)).toEqual([320, 640, 960, 1600])
    expect(variantWidthsFor(700)).toEqual([320, 640])
    expect(variantWidthsFor(320)).toEqual([])
    expect(variantWidthsFor(null)).toEqual([])
  })

  it('nama file varian di folder yang sama, selalu .webp', () => {
    expect(variantKey('berita/2026/11/abc.jpg', 640)).toBe('berita/2026/11/abc.w640.webp')
    expect(variantKey('berita/2026/11/abc.webp', 320)).toBe('berita/2026/11/abc.w320.webp')
    expect(() => variantKey('../x.jpg', 320)).toThrow()
    expect(() => variantKey('berita/abc.jpg', 0)).toThrow()
  })

  it('srcset: varian yang tercatat + asli dengan lebar aslinya, urut kecil ke besar; tanpa varian -> null', () => {
    const url = createMediaUrlResolver()
    expect(buildSrcset({ storageKey: 'berita/2026/11/a.jpg', width: 1200, variantWidths: [960, 320, 640] }, url)).toBe(
      '/media/berita/2026/11/a.w320.webp 320w, /media/berita/2026/11/a.w640.webp 640w, /media/berita/2026/11/a.w960.webp 960w, /media/berita/2026/11/a.jpg 1200w',
    )
    expect(buildSrcset({ storageKey: 'berita/2026/11/a.jpg', width: 1200, variantWidths: [] }, url)).toBeNull()
    expect(buildSrcset({ storageKey: 'berita/2026/11/a.jpg', width: null, variantWidths: [320] }, url)).toBeNull()
  })
})
