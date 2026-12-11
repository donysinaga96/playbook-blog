import { describe, expect, it } from 'vitest'
import { brandStructuredData, type StructuredDataPage } from './site-structured-data'

const origin = 'https://contoh.test'
const brand = {
  faviconSvg: null,
  faviconPng: [],
  appleTouch: { href: '/media/uji/brand/ikon-180.png', width: 180, height: 180, type: 'image/png' },
  themeColor: null,
  manifestHref: '/manifest.webmanifest',
}
const article = { '@context': 'https://schema.org', '@type': 'Article', 'headline': 'Judul', 'publisher': { '@type': 'Organization', 'name': 'Situs Uji' } }
const breadcrumb = [{ label: 'Beranda', href: '/' }, { label: 'Rubrik', href: '/category/rubrik' }, { label: 'Judul', href: '/rubrik/judul' }]

function page(view: string, options: { brand?: boolean, jsonLd?: Record<string, unknown> | null, crumbs?: boolean } = {}): StructuredDataPage {
  return {
    vm: { view, ...(options.crumbs ? { breadcrumb } : {}) },
    chrome: { site: { name: 'Situs Uji' }, ...(options.brand === false ? {} : { brand }) },
    seo: { jsonLd: options.jsonLd ?? null },
  } as unknown as StructuredDataPage
}

describe('brandStructuredData', () => {
  it('site tanpa brand: JSON-LD core apa adanya, tanpa tambahan', () => {
    expect(brandStructuredData(page('home', { brand: false }), origin)).toBeNull()
    expect(brandStructuredData(page('category', { brand: false, crumbs: true }), origin)).toBeNull()
    expect(brandStructuredData(page('article', { brand: false, crumbs: true, jsonLd: article }), origin)).toBe(article)
  })

  it('beranda: Organization berlogo, tanpa SearchAction', () => {
    expect(brandStructuredData(page('home'), origin)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      'name': 'Situs Uji',
      'url': 'https://contoh.test/',
      'logo': { '@type': 'ImageObject', 'url': 'https://contoh.test/media/uji/brand/ikon-180.png', 'width': 180, 'height': 180 },
    })
  })

  it('rubrik: BreadcrumbList dengan URL absolut dan posisi berurutan', () => {
    const data = brandStructuredData(page('category', { crumbs: true }), origin)
    expect(data).toMatchObject({ '@type': 'BreadcrumbList' })
    expect(data?.['itemListElement']).toEqual([
      { '@type': 'ListItem', 'position': 1, 'name': 'Beranda', 'item': 'https://contoh.test/' },
      { '@type': 'ListItem', 'position': 2, 'name': 'Rubrik', 'item': 'https://contoh.test/category/rubrik' },
      { '@type': 'ListItem', 'position': 3, 'name': 'Judul', 'item': 'https://contoh.test/rubrik/judul' },
    ])
  })

  it('artikel: @graph berisi Article berlogo penerbit dan BreadcrumbList', () => {
    const data = brandStructuredData(page('article', { crumbs: true, jsonLd: article }), origin)
    const graph = data?.['@graph'] as Record<string, unknown>[]
    expect(graph.map((node) => node['@type'])).toEqual(['Article', 'BreadcrumbList'])
    expect(graph[0]).not.toHaveProperty('@context')
    expect(graph[0]?.['publisher']).toMatchObject({ name: 'Situs Uji', logo: { '@type': 'ImageObject' } })
    expect(article.publisher).not.toHaveProperty('logo')
  })

  it('halaman tanpa breadcrumb (cari, halaman statis): tidak ada JSON-LD', () => {
    expect(brandStructuredData(page('search'), origin)).toBeNull()
    expect(brandStructuredData(page('page'), origin)).toBeNull()
  })
})
