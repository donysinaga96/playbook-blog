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

  it('setiap font punya file untuk semua bobot judul', () => {
    for (const heading of FONTS) {
      for (const weight of HEADING_WEIGHTS) expect(fontPreloads({ heading }, weight)).toHaveLength(1)
    }
  })
})
