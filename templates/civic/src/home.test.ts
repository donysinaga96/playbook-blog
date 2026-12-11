// Kontrak beranda civic: satu h1, semua section dirender (tanpa kehilangan
// artikel), pasangan rubrik, ketahanan (strip 1 artikel, lead tanpa gambar,
// practice-callout tanpa data), dan maskot (null = tanpa DOM maskot).
import base from '@framework/template-base'
import { CHROME_KEY, OPTIONS_KEY } from '@framework/template-base/chrome'
import {
  createTemplateRegistry,
  type ArticleCardView,
  type ChromeView,
  type HomeView,
  type ImageView,
  type MascotView,
  type MenuItemView,
  type SectionView,
} from '@framework/template-kit'
import { createSSRApp, h, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import civic from './index'

const link = (label: string, href: string): MenuItemView => ({ label, href, external: false, openInNewTab: false, children: [] })
const photo: ImageView = { src: '/media/x/a.webp', srcset: null, alt: 'Foto uji', width: 1600, height: 900, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null }
const date = { iso: '2026-12-07T03:00:00.000Z', label: '7 Desember 2026' }

const card = (n: number, extra: Partial<ArticleCardView> = {}): ArticleCardView => ({
  href: `/panduan/artikel-${n}`,
  title: `Judul panduan ${n}`,
  excerpt: `Ringkasan ${n}`,
  category: { label: 'Panduan', href: '/category/panduan' },
  author: null,
  publishedAt: date,
  image: null,
  isFeatured: false,
  format: 'standard',
  keyFact: null,
  ...extra,
})

const section = (type: string, articles: ArticleCardView[], props: Record<string, unknown> = {}, linkLabel: string | null = null): SectionView => ({
  type, props, articles, link: linkLabel ? { label: linkLabel, href: `/category/${linkLabel.toLowerCase()}` } : null,
})

const bust = (state: string): ImageView => ({ src: `/media/x/brand/bust-${state}.svg`, srcset: null, alt: '', width: 512, height: 512, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null })
const mascot: MascotView = {
  name: 'Tokoh Uji', lore: null, bust: { idle: bust('idle') }, lines: { home: 'Sapaan uji di halaman beranda.' }, seriousCategories: [], noMascotCategories: [],
}

const chrome: ChromeView = {
  site: { name: 'Portal Contoh', tagline: null, locale: 'id', logo: null, icon: null, homeHref: '/', searchHref: '/search', searchLabel: 'Cari panduan', searchPlaceholder: null, searchHints: [] },
  menus: { header: [], footer: [], shortcuts: [link('Cek bantuan', '/search?q=bantuan'), link('KTP & KK', '/search?q=ktp'), link('Latihan', '/p/latihan')] },
  today: { iso: '2026-12-11', label: 'Jumat, 11 Desember 2026' },
  activeHrefs: [],
  ads: null,
  analytics: null,
}

const practice: NonNullable<HomeView['practice']> = {
  href: '/p/latihan', label: 'Uji pemahaman Anda.', cta: 'Mulai latihan', eyebrow: 'Akademi',
  sets: [
    { key: 'a', code: 'TWK', title: 'Tes A', guide: { name: 'Kak Bima', character: 'bima' } },
    { key: 'b', code: 'TIU', title: 'Tes B', guide: { name: 'Prof. Sena', character: 'sena' } },
  ],
}

const fullSections = (): SectionView[] => [
  section('search-box', [], { title: 'Mau mengurus apa hari ini?' }),
  section('hero', [card(1, { image: photo, isFeatured: true, keyFact: { label: 'Biaya', value: 'Gratis' } })]),
  section('guide-list', [card(2), card(3)], { title: 'Panduan pilihan redaksi' }),
  section('practice-callout', [card(4), card(5)], { title: 'Latihan soal' }, 'Ujian'),
  section('latest-grid', [card(6, { image: photo }), card(7)], { title: 'Terbaru' }),
  section('category-strip', [card(8, { image: photo }), card(9), card(10)], { title: 'Bantuan sosial' }, 'Bansos'),
  section('category-strip', [card(11), card(12)], { title: 'Berita' }, 'Berita'),
]

const home = (sections: SectionView[], extra: Partial<HomeView> = {}): HomeView => ({
  view: 'home', sections, featured: [], latest: [], archive: { label: 'Indeks berita', href: '/archive', hint: 'Semua berita per hari' }, ...extra,
})

const registry = createTemplateRegistry([base, civic], { fallback: 'base' })

async function render(vm: HomeView, chromeExtra: Partial<ChromeView> = {}, options: unknown = {}): Promise<string> {
  const view = (await civic.views.home() as { default: Component }).default
  const resolved = registry.resolveTheme({ templateKey: 'civic', templateVersion: '1.0.0', tokens: {}, options })
  return renderToString(createSSRApp({
    setup() {
      const provided = ref({ ...chrome, ...chromeExtra })
      return () => h(
        { provide: { [CHROME_KEY as symbol]: provided, [OPTIONS_KEY as symbol]: ref(resolved.options) }, render: () => h(view, { vm }) },
      )
    },
  }))
}

const count = (html: string, pattern: RegExp) => (html.match(pattern) ?? []).length

describe('beranda civic', () => {
  it('satu h1 = nama site, dek dari opsi copy.homeDek, kotak cari berlabel, Urusan cepat', async () => {
    const html = await render(home(fullSections()), {}, { copy: { homeDek: 'Dek uji dari data.', disclaimer: 'x' } })
    expect(count(html, /<h1\b/g)).toBe(1)
    expect(html).toContain('<h1 class="cv-opening__name">Portal Contoh</h1>')
    expect(html).toContain('<p class="cv-opening__dek">Dek uji dari data.</p>')
    expect(html).toMatch(/<label for="[^"]+-q">Mau mengurus apa hari ini\?<\/label>/)
    expect(html).toContain('role="search"')
    expect(count(html, /class="cv-doors__link"/g)).toBe(3)
    expect(html).toContain('Urusan cepat')
    // Dek bawaan manifest netral; tidak ada teks khas site di kode.
    expect(await render(home(fullSections()))).toContain('Urusan warga, dijelaskan sampai tuntas.')
  })

  it('semua section dirender dan tidak ada artikel yang hilang', async () => {
    const sections = fullSections()
    const html = await render(home(sections, { practice }))
    for (const article of sections.flatMap((s) => s.articles)) expect(html, article.href).toContain(`href="${article.href}"`)
    expect(html).toContain('cv-spot')
    expect(html).toContain('Panduan pilihan redaksi')
    expect(html).toContain('cv-academy')
    expect(html).toContain('class="section cv-latest"')
    expect(html).toContain('home__archive')
    expect(count(html, /<h2\b/g)).toBeGreaterThanOrEqual(6)
  })

  it('practice-callout: tanpa data practice dilewati; dengan data memuat teks dan pemandu (alt kosong)', async () => {
    expect(await render(home(fullSections()))).not.toContain('cv-academy')
    const html = await render(home(fullSections(), { practice }))
    expect(html).toContain('Akademi')
    expect(html).toContain('href="/p/latihan"')
    expect(html).toContain('Mulai latihan')
    expect(html).toContain('Kak Bima')
    expect(html).toContain('Prof. Sena')
    expect(html).toContain('Bacaan terbaru: Ujian')
    const academy = html.slice(html.indexOf('cv-academy'), html.indexOf('class="section cv-latest"'))
    const portraits = academy.match(/<img\b[^>]*>/g) ?? []
    expect(portraits).toHaveLength(2)
    // alt kosong (dekoratif); width/height selalu ada, lazy.
    for (const tag of portraits) expect(tag).toMatch(/ alt(="")?[ >][^>]*width="258" height="369" loading="lazy"/)
  })

  it('rubrik berpasangan: lengkap (lead + baris) lalu ringkas (tanpa gambar), dalam satu .cv-pair', async () => {
    const html = await render(home(fullSections()))
    expect(count(html, /class="cv-pair"/g)).toBe(1)
    const pair = html.slice(html.indexOf('class="cv-pair"'), html.indexOf('home__archive'))
    expect(pair.indexOf('cv-strip--full')).toBeGreaterThan(-1)
    expect(pair.indexOf('cv-strip--compact')).toBeGreaterThan(pair.indexOf('cv-strip--full'))
    expect(pair.slice(pair.indexOf('cv-strip--full'), pair.indexOf('cv-strip--compact'))).toContain('cv-lead__media')
    expect(pair.slice(pair.indexOf('cv-strip--compact'))).not.toContain('<img')
  })

  it('tiga strip berurutan: dua berpasangan, ketiga berdiri sendiri (ringkas)', async () => {
    const strips = [11, 14, 17].map((n, i) => section('category-strip', [card(n), card(n + 1), card(n + 2)], { title: `Rubrik ${i}` }, `R${i}`))
    const html = await render(home([section('search-box', []), ...strips]))
    expect(count(html, /class="cv-pair"/g)).toBe(1)
    expect(count(html, /cv-strip--compact/g)).toBe(2)
    expect(count(html, /cv-strip--full/g)).toBe(1)
    const pair = /<div class="cv-pair">(.*?)<\/section><\/div>/.exec(html)?.[1] ?? ''
    expect(pair).toContain('Rubrik 0')
    expect(pair).toContain('Rubrik 1')
    expect(pair).not.toContain('Rubrik 2')
    expect(html).toContain('Rubrik 2')
  })

  it('ketahanan: strip satu artikel = baris ringkas; strip kosong dan hero kosong tidak merender; lead tanpa gambar tidak memesan gambar', async () => {
    const html = await render(home([
      section('search-box', []),
      section('hero', []),
      section('category-strip', [card(20)], { title: 'Satu saja' }, 'Satu'),
      section('category-strip', [], { title: 'Kosong' }, 'Kosong'),
      section('category-strip', [card(21, { excerpt: null }), card(22)], { title: 'Dua' }, 'Dua'),
    ]))
    expect(html).not.toContain('Sorotan')
    expect(html).not.toContain('Kosong')
    expect(html).toContain('Satu saja')
    expect(html).toContain('href="/panduan/artikel-20"')
    expect(html).not.toContain('<img')
    expect(html).toContain('cv-lead--plain')
  })

  it('section tanpa komponen dilewati; tanpa layout = sorotan + terbaru dari vm', async () => {
    const html = await render(home([section('tidak-dikenal', [card(30)])]))
    expect(html).not.toContain('artikel-30')
    const fallback = await render(home([], { featured: [card(31, { image: photo })], latest: [card(32), card(33)] }))
    expect(count(html, /<h1\b/g)).toBe(1)
    for (const n of [31, 32, 33]) expect(fallback).toContain(`artikel-${n}`)
  })

  it('maskot: tanpa chrome.mascot tidak ada DOM maskot; dengan maskot satu sapaan setelah Urusan cepat', async () => {
    for (const extra of [{}, { mascot: null }]) {
      const html = await render(home(fullSections()), extra)
      expect(html).not.toMatch(/cv-speech|cv-board|cv-mascot|mascot-image/)
    }
    const html = await render(home(fullSections()), { mascot })
    expect(count(html, /class="mascot-image"/g)).toBe(1)
    expect(html).toContain('Sapaan uji di halaman beranda.')
    expect(html).toContain('Tokoh Uji')
    expect(html.indexOf('cv-doors')).toBeLessThan(html.indexOf('cv-speech'))
    expect(html).toMatch(/<img class="mascot-image" src="\/media\/x\/brand\/bust-idle.svg" alt(="")? width="512" height="512" loading="lazy"/)
  })

  it('maskot tanpa gambar state idle: papan teks saja, state lain tidak dipakai', async () => {
    const html = await render(home(fullSections()), { mascot: { ...mascot, bust: { welcoming: bust('welcoming') } } })
    expect(html).toContain('Sapaan uji di halaman beranda.')
    expect(html).not.toContain('mascot-image')
  })
})
