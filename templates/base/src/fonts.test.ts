import { describe, expect, it } from 'vitest'
import { FONTS, HEADING_WEIGHTS } from './config'
import { fontPreloads } from './fonts'

describe('fontPreloads', () => {
  it('Zilla Slab: judul 700 dan isi 400', () => {
    const urls = fontPreloads({ heading: 'Zilla Slab', body: 'Source Sans 3' }, '700')
    expect(urls).toHaveLength(2)
    expect(urls[0]).toContain('zilla-slab-latin-700-normal')
    expect(urls[1]).toContain('source-sans-3-latin-400-normal')
  })

  it('Zilla Slab tanpa bobot 800 memakai file 700', () => {
    expect(fontPreloads({ heading: 'Zilla Slab' }, '800')).toEqual(fontPreloads({ heading: 'Zilla Slab' }, '700'))
  })

  it('bobot isi tambahan: 700 ikut di-preload hanya bila diminta', () => {
    const font = { heading: 'Zilla Slab', body: 'Source Sans 3' }
    const urls = fontPreloads(font, '700', ['400', '700'])
    expect(urls).toHaveLength(3)
    expect(urls[2]).toContain('source-sans-3-latin-700-normal')
    expect(urls.slice(0, 2)).toEqual(fontPreloads(font, '700'))
  })

  it('tanpa preload judul (m14): hanya font isi yang dimuat', () => {
    const urls = fontPreloads({ heading: 'Zilla Slab', body: 'Source Sans 3' }, '700', ['400'], false)
    expect(urls).toHaveLength(1)
    expect(urls[0]).toContain('source-sans-3-latin-400-normal')
  })

  it('setiap font punya file untuk semua bobot judul', () => {
    for (const heading of FONTS) {
      for (const weight of HEADING_WEIGHTS) expect(fontPreloads({ heading }, weight)).toHaveLength(1)
    }
  })
})
