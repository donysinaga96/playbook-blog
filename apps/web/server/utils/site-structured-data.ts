// Data terstruktur tambahan untuk site ber-brand.json (opt-in data):
// Organization di beranda, BreadcrumbList di halaman yang menampilkan
// breadcrumb, dan publisher.logo pada Article buatan core. Murni; site tanpa
// brand mendapat kembali JSON-LD core apa adanya.
import type { ChromeView, PageViewModel } from '@framework/template-kit'

type Node = Record<string, unknown>

const CONTEXT = 'https://schema.org'

export interface StructuredDataPage {
  vm: PageViewModel
  chrome: ChromeView
  seo: { jsonLd: Record<string, unknown> | null }
}

export function brandStructuredData(page: StructuredDataPage, origin: string): Record<string, unknown> | null {
  const { vm, chrome } = page
  const article = page.seo.jsonLd
  const brand = chrome.brand
  if (!brand) return article

  const absolute = (href: string) => new URL(href, `${origin}/`).href
  const icon = brand.appleTouch
  const logo = icon ? { '@type': 'ImageObject', url: absolute(icon.href), width: icon.width, height: icon.height } : null

  const nodes: Node[] = []
  if (article) {
    // @context pindah ke akar dokumen.
    const node: Node = Object.fromEntries(Object.entries(article).filter(([key]) => key !== '@context'))
    const publisher = node['publisher'] as Node | undefined
    nodes.push(logo && publisher ? { ...node, publisher: { ...publisher, logo } } : node)
  }
  if (vm.view === 'home') {
    nodes.push({
      '@type': 'Organization',
      'name': chrome.site.name,
      'url': absolute('/'),
      ...(logo && { logo }),
    })
  }
  if ('breadcrumb' in vm && vm.breadcrumb.length > 1) {
    nodes.push({
      '@type': 'BreadcrumbList',
      'itemListElement': vm.breadcrumb.map((crumb, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': crumb.label,
        'item': absolute(crumb.href),
      })),
    })
  }

  if (nodes.length === 0) return null
  return nodes.length === 1 ? { '@context': CONTEXT, ...nodes[0] } : { '@context': CONTEXT, '@graph': nodes }
}
