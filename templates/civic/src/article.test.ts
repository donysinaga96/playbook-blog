// Kontrak artikel civic: tidak ada isi yang hilang dibanding view base (semua
// block, sumber, tag, saran, slot iklan, satu h1), "Langkah berikutnya", dan
// aturan maskot/pemandu.
import base from '@framework/template-base'
import { CHROME_KEY, OPTIONS_KEY } from '@framework/template-base/chrome'
import { chrome, views } from '../../base/src/test-fixtures'
import { createTemplateRegistry, type ArticleView, type ChromeView, type ImageView, type MascotView } from '@framework/template-kit'
import { createSSRApp, h, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import civic from './index'

const registry = createTemplateRegistry([base, civic], { fallback: 'base' })
const bust = (state: string): ImageView => ({ src: `/media/x/brand/bust-${state}.svg`, srcset: null, alt: '', width: 512, height: 512, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null })
const mascot: MascotView = {
  name: 'Tokoh Uji', lore: null, bust: { teaching: bust('teaching'), serious: bust('serious') },
  lines: { articleNext: 'Kalimat biasa.', articleSerious: 'Kalimat serius.' },
  seriousCategories: ['bantuan'], noMascotCategories: ['berita'],
}
const withAds: ChromeView['ads'] = { provider: 'adsense', client: 'ca-pub-1234567890123456', slots: { 'in-article': '111' } }

async function render(vm: ArticleView, chromeExtra: Partial<ChromeView> = {}, template: 'base' | 'civic' = 'civic', options: unknown = {}): Promise<string> {
  const loader = (template === 'civic' ? civic : base).views.article
  const view = (await loader!() as { default: Component }).default
  const resolved = registry.resolveTheme({ templateKey: template, templateVersion: '1.0.0', tokens: {}, options })
  return renderToString(createSSRApp({
    setup() {
      const provided = ref({ ...chrome, ...chromeExtra })
      return () => h({ provide: { [CHROME_KEY as symbol]: provided, [OPTIONS_KEY as symbol]: ref(resolved.options) }, render: () => h(view, { vm }) })
    },
  }))
}

const count = (html: string, pattern: RegExp) => (html.match(pattern) ?? []).length
const fixture = views.article
const inCategory = (slug: string, extra: Partial<ArticleView> = {}): ArticleView => ({
  ...fixture,
  category: { label: slug, href: `/category/${slug}` },
  breadcrumb: [{ label: 'Beranda', href: '/' }, { label: slug, href: `/category/${slug}` }, { label: 'Judul', href: '/panduan/judul' }],
  ...extra,
})

describe('artikel civic', () => {
  it('tidak kehilangan isi dibanding base: block, sumber, tag, saran, iklan, satu h1', async () => {
    const [own, original] = await Promise.all([render(fixture, { ads: withAds }), render(fixture, { ads: withAds }, 'base')])
    expect(count(own, /<h1\b/g)).toBe(1)
    const texts = ['Intinya', 'Rp30.000', 'dibayar di', 'skck.polri.go.id', 'Paragraf &lt;b&gt;', 'Subjudul', 'Keterangan gambar', 'Kutipan', 'Narasumber', 'Satu', 'Butir', 'youtube-nocookie', 'Lihat di X', 'Sumber uji', 'Video uji', 'Android', 'Mungkin ini yang Anda cari', 'Baca juga', 'ad-slot--in-article']
    for (const text of texts) {
      expect(original, text).toContain(text)
      expect(own, text).toContain(text)
    }
    for (const related of fixture.related) expect(own).toContain(`href="${related.href}"`)
    expect(own).not.toContain('<script>alert')
    expect(own.indexOf('class="facts"')).toBeLessThan(own.indexOf('class="article__image"'))
    expect(own).not.toContain('article__category')
  })

  it('daftar isi: sampai 6 terbuka, lebih dari itu sisanya di details', async () => {
    const heads = (n: number): ArticleView => ({ ...fixture, blocks: Array.from({ length: n }, (_, i) => ({ type: 'heading', level: 2, text: `Bagian ${i + 1}` })) })
    expect(await render(heads(6))).not.toContain('cv-toc__more')
    const html = await render(heads(8))
    expect(html).toContain('Lihat semua bagian (8)')
    expect(html).toContain('start="7"')
    // Bilah bagian tersembunyi sampai judul lewat (hanya di klien).
    expect(html).toMatch(/class="cv-readbar" hidden/)
  })

  it('Langkah berikutnya: sumber resmi hanya untuk panduan ber-Intinya; kotak cari selalu ada', async () => {
    const guide = await render(fixture)
    expect(guide).toContain('Cek langsung di sumber resmi')
    const news = await render({ ...fixture, blocks: fixture.blocks.slice(1) })
    expect(news).toContain('Langkah berikutnya')
    expect(news).not.toContain('Cek langsung di sumber resmi')
    expect(news).not.toContain('Cek di sumber rujukan')
    expect(news).toContain('Cari panduan lain')
  })

  it('maskot: teaching biasa, serious di rubrik serius (termasuk anaknya), tidak ada di rubrik tanpa maskot', async () => {
    const plain = await render(inCategory('panduan'), { mascot })
    expect(plain).toContain('bust-teaching.svg')
    expect(plain).toContain('Kalimat biasa.')
    expect(plain).not.toContain('Tokoh Uji')
    const serious = await render(inCategory('bantuan'), { mascot })
    expect(serious).toContain('bust-serious.svg')
    expect(serious).toContain('Kalimat serius.')
    const child = inCategory('anak')
    child.breadcrumb.splice(1, 0, { label: 'Bantuan', href: '/category/bantuan' })
    expect(await render(child, { mascot })).toContain('bust-serious.svg')
    for (const vm of [inCategory('berita'), { ...child, breadcrumb: [child.breadcrumb[0]!, { label: 'Berita', href: '/category/berita' }, ...child.breadcrumb.slice(2)] }]) {
      expect(await render(vm, { mascot })).not.toMatch(/cv-next__mascot|mascot-image/)
    }
    expect(await render(inCategory('panduan'))).not.toContain('mascot-image')
  })

  it('maskot dilewati bila terlalu dekat slot iklan', async () => {
    expect(await render(inCategory('panduan'), { mascot, ads: withAds })).toContain('mascot-image')
    const short = inCategory('panduan', { blocks: fixture.blocks.slice(0, 4) })
    expect(await render(short, { mascot, ads: withAds })).not.toContain('mascot-image')
    expect(await render(short, { mascot })).toContain('mascot-image')
  })

  it('ajakan latihan menggantikan maskot (satu tokoh)', async () => {
    const practice: ArticleView['practice'] = { href: '/p/latihan', label: 'Ajakan uji.', cta: 'Mulai', sets: [{ key: 'a', code: 'TWK', title: 'Tes A', guide: { name: 'Kak Bima', character: 'bima' } }] }
    const html = await render(inCategory('panduan', { practice }), { mascot })
    expect(html).toContain('cv-next__guide')
    expect(html).toContain('href="/p/latihan"')
    expect(html).not.toContain('mascot-image')
  })

  it('"Cara kami menulis" hanya bila alamatnya diisi di data', async () => {
    expect(await render(fixture)).not.toContain('Cara kami menulis')
    expect(await render(fixture, {}, 'civic', { copy: { editorialHref: '/p/pedoman' } })).toContain('<a href="/p/pedoman">Cara kami menulis</a>')
  })
})
