// Kontrak M7: kategori, cari, dan 404 civic (heading berurutan, tanpa path
// mentah, saran saat cari kosong), serta maskot hanya di tempat yang boleh.
import base from '@framework/template-base'
import { CHROME_KEY, OPTIONS_KEY } from '@framework/template-base/chrome'
import {
  createTemplateRegistry,
  type ArticleCardView,
  type CategoryView,
  type ChromeView,
  type ImageView,
  type MascotView,
  type MenuItemView,
  type NotFoundView,
  type SearchView,
  type ViewName,
} from '@framework/template-kit'
import { createSSRApp, h, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import civic from './index'

const registry = createTemplateRegistry([base, civic], { fallback: 'base' })
const options = registry.resolveTheme({ templateKey: 'civic', templateVersion: '1.0.0', tokens: {}, options: { copy: { disclaimer: 'Penafian uji.' } } }).options

const link = (label: string, href: string): MenuItemView => ({ label, href, external: false, openInNewTab: false, children: [] })
const card = (n: number): ArticleCardView => ({
  href: `/panduan/artikel-${n}`, title: `Judul ${n}`, excerpt: null, category: { label: 'Panduan', href: '/category/panduan' }, author: null,
  publishedAt: { iso: '2026-12-07T03:00:00.000Z', label: '7 Desember 2026' }, image: null, isFeatured: false, format: 'standard', keyFact: null,
})
const bust = (state: string): ImageView => ({ src: `/media/x/brand/bust-${state}.svg`, srcset: null, alt: '', width: 512, height: 512, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null })
const mascot: MascotView = {
  name: 'Tokoh Uji', lore: 'Gelar uji', bust: { confused: bust('confused'), surprised: bust('surprised'), idle: bust('idle') },
  lines: { searchEmpty: 'Kalimat cari kosong.', notFound: 'Kalimat 404.', about: 'Kalimat tentang.' },
  seriousCategories: [], noMascotCategories: [], aboutHref: '/p/tentang',
}
const chrome: ChromeView = {
  site: { name: 'Portal Contoh', tagline: null, locale: 'id', logo: null, icon: null, homeHref: '/', searchHref: '/search', searchLabel: 'Cari panduan', searchPlaceholder: null, searchHints: [] },
  menus: { header: [link('Beranda', '/'), link('Panduan', '/category/panduan')], footer: [], shortcuts: [link('Cek bantuan', '/search?q=bantuan')] },
  today: { iso: '2026-12-11', label: 'Jumat, 11 Desember 2026' },
  activeHrefs: [], ads: null, analytics: null,
}
const pagination = { page: 2, totalPages: 3, prevHref: '/category/ujian', nextHref: '/category/ujian?page=3', pages: [{ number: 1, href: '/category/ujian', current: false }, { number: 2, href: '/category/ujian?page=2', current: true }] }
const onePage = { page: 1, totalPages: 1, prevHref: null, nextHref: null, pages: [] }

async function render(name: ViewName, vm: unknown, chromeExtra: Partial<ChromeView> = {}): Promise<string> {
  const view = (await civic.views[name]() as { default: Component }).default
  return renderToString(createSSRApp({
    render: () => h({ provide: { [CHROME_KEY as symbol]: ref({ ...chrome, ...chromeExtra }), [OPTIONS_KEY as symbol]: ref(options) }, render: () => h(view, { vm }) }),
  }))
}

const headings = (html: string) => [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]))
const images = (html: string) => (html.match(/class="mascot-image"/g) ?? []).length

describe('kategori civic', () => {
  const vm: CategoryView = {
    view: 'category', breadcrumb: [{ label: 'Beranda', href: '/' }, { label: 'Ujian', href: '/category/ujian' }], name: 'Ujian', description: 'Deskripsi.',
    children: [{ label: 'Anak', href: '/category/anak' }], articles: [card(1), card(2)], pagination,
  }

  it('h1, h2, h3 berurutan; subkategori, ledger, dan "Halaman X dari Y"; tanpa maskot', async () => {
    const html = await render('category', vm, { mascot })
    expect(headings(html)).toEqual([1, 2, 3, 3])
    expect(html).toContain('Terbaru di Ujian')
    expect(html).toContain('href="/category/anak"')
    expect(html).toContain('Halaman 2 dari 3')
    expect(html).not.toContain('mascot-image')
    expect(html).not.toContain('cv-drill')
  })

  it('kartu ajakan latihan hanya bila vm.practice ada', async () => {
    const html = await render('category', {
      ...vm,
      practice: { href: '/p/latihan', label: 'Ajakan uji.', cta: 'Mulai', sets: [{ key: 'a', code: 'A', title: 'Tes A', guide: { name: 'Pemandu Uji', character: 'bima' } }] },
    })
    expect(html).toContain('Ajakan uji.')
    expect(html).toContain('href="/p/latihan"')
    expect(html).toContain('Pemandu Uji')
  })
})

describe('cari civic', () => {
  const search = (query: string, articles: ArticleCardView[]): SearchView => ({ view: 'search', action: '/search', query, articles, pagination: onePage })

  it('ada hasil: ledger, tanpa total, tanpa maskot dan tanpa saran', async () => {
    const html = await render('search', search('ktp', [card(1)]), { mascot })
    expect(headings(html)).toEqual([1, 2, 3])
    expect(html).toContain('Hasil untuk “ktp”')
    expect(html).not.toMatch(/mascot-image|cv-doors|cv-explore/)
  })

  it('kosong: satu maskot confused, Urusan cepat, rubrik tanpa Beranda', async () => {
    const html = await render('search', search('zzz', []), { mascot })
    expect(html).toContain('Belum ketemu “zzz”')
    expect(images(html)).toBe(1)
    expect(html).toContain('bust-confused.svg')
    expect(html).toContain('Kalimat cari kosong.')
    expect(html).toContain('cv-doors__link')
    expect(html).toContain('href="/category/panduan"')
    expect(html).not.toMatch(/<a href="\/"[^>]*>Beranda/)
  })

  it('kosong tanpa maskot: kalimat bantu biasa; tanpa kata kunci tidak ada judul "Belum ketemu"', async () => {
    const html = await render('search', search('zzz', []))
    expect(html).toContain('Coba kata yang lebih umum')
    expect(html).not.toContain('mascot')
    expect(await render('search', search('', []), { mascot })).not.toMatch(/Belum ketemu|mascot-image/)
  })
})

describe('404 civic', () => {
  const vm: NotFoundView = { view: 'not-found', path: '/rahasia/alamat-mentah' }

  it('tanpa path mentah; kotak cari, Urusan cepat, rubrik, beranda; maskot surprised', async () => {
    const html = await render('not-found', vm, { mascot })
    expect(html).not.toContain('alamat-mentah')
    expect(headings(html)).toEqual([1, 2, 2])
    expect(html).toContain('role="search"')
    expect(html).toContain('Kembali ke beranda')
    expect(images(html)).toBe(1)
    expect(html).toContain('bust-surprised.svg')
    expect(await render('not-found', vm)).not.toContain('mascot')
  })
})

describe('potret Tentang', () => {
  async function layout(activeHrefs: string[], extra: Partial<ChromeView> = { mascot }): Promise<string> {
    const component = (await civic.layout() as { default: Component }).default
    return renderToString(createSSRApp({ render: () => h(component, { chrome: { ...chrome, activeHrefs, ...extra }, options }) }))
  }

  it('hanya di alamat Tentang dari data: idle, gelar, penafian', async () => {
    const html = await layout(['/p/tentang'])
    expect(images(html)).toBe(1)
    expect(html).toContain('bust-idle.svg')
    expect(html).toContain('Gelar uji')
    expect(html).toContain('<p class="cv-about__note">Penafian uji.</p>')
    expect(await layout(['/p/kontak'])).not.toContain('cv-about')
    expect(await layout(['/p/tentang'], {})).not.toContain('cv-about')
  })
})
