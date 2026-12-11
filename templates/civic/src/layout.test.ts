// Render SSR kerangka civic (header, laci, footer) tanpa Nuxt.
import base from '@framework/template-base'
import { createTemplateRegistry, type ChromeView, type MascotView, type MenuItemView } from '@framework/template-kit'
import { createSSRApp, h, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import civic from './index'
import { civicOptionsSchema } from './manifest'

const link = (label: string, href: string, children: MenuItemView[] = []): MenuItemView => ({ label, href, external: false, openInNewTab: false, children })

const chrome: ChromeView = {
  site: { name: 'Portal Contoh', tagline: 'Panduan jernih', locale: 'id', logo: null, icon: null, homeHref: '/', searchHref: '/search', searchLabel: 'Cari panduan', searchPlaceholder: 'mis. paspor', searchHints: [] },
  menus: {
    header: [link('Beranda', '/'), link('Panduan', '/category/panduan', [link('Perizinan', '/category/perizinan')]), link('Berita', '/category/berita')],
    footer: [link('Redaksi', '/p/redaksi', [link('Tentang Kami', '/p/tentang-kami')]), link('Kontak', '/p/kontak')],
    shortcuts: [link('Cek bantuan', '/search?q=bantuan'), link('Latihan', '/p/latihan')],
  },
  today: { iso: '2026-12-11', label: 'Jumat, 11 Desember 2026' },
  activeHrefs: ['/category/perizinan', '/category/panduan'],
  ads: null,
  analytics: null,
}

const registry = createTemplateRegistry([base, civic], { fallback: 'base' })

async function render(options: unknown, menus = chrome.menus): Promise<string> {
  const layout = (await civic.layout() as { default: Component }).default
  const resolved = registry.resolveTheme({ templateKey: 'civic', templateVersion: '1.0.0', tokens: {}, options })
  return renderToString(createSSRApp({
    render: () => h(layout, { chrome: { ...chrome, menus }, options: resolved.options }, { default: () => h('p', 'Isi halaman') }),
  }))
}

describe('layout civic dan maskot (ADR-016)', () => {
  const mascot: MascotView = {
    name: 'Tokoh Uji', lore: null,
    bust: { welcoming: { src: '/media/x/brand/w.svg', srcset: null, alt: '', width: 512, height: 512, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null } },
    lines: { home: 'Sapaan uji.' }, seriousCategories: [], noMascotCategories: [],
  }
  const renderChrome = async (extra: Partial<ChromeView>) => {
    const layout = (await civic.layout() as { default: Component }).default
    const resolved = registry.resolveTheme({ templateKey: 'civic', templateVersion: '1.0.0', tokens: {}, options: {} })
    return renderToString(createSSRApp({ render: () => h(layout, { chrome: { ...chrome, ...extra }, options: resolved.options }, { default: () => h('p', 'Isi') }) }))
  }

  it('mascot null atau tidak ada: tidak ada DOM maskot dan tidak ada gambar', async () => {
    for (const extra of [{}, { mascot: null }, { mascot: null, brand: null }]) {
      const html = await renderChrome(extra)
      expect(html).not.toMatch(/cv-mascot|cv-speech|cv-board|mascot-image/)
      expect(html).not.toContain('<img')
    }
  })

  it('kerangka tidak memasang tokoh sendiri sebelum slot dipasang di view', async () => {
    const html = await renderChrome({ mascot })
    expect(html).not.toMatch(/cv-mascot|cv-speech|mascot-image|\/media\/x\/brand/)
  })
})

describe('layout civic', () => {
  it('satu header, skip link, main #isi, satu footer', async () => {
    const html = await render({})
    expect(html.match(/<header/g)).toHaveLength(1)
    expect(html.match(/<footer/g)).toHaveLength(1)
    expect(html).toContain('<a class="skip-link" href="#isi">Lompat ke isi</a>')
    expect(html).toContain('<main id="isi"')
    expect(html).toContain('Isi halaman')
    expect(html.indexOf('skip-link')).toBeLessThan(html.indexOf('<header'))
  })

  it('nav berlabel berbeda: Rubrik, Menu lengkap, Menu footer', async () => {
    const html = await render({})
    const labels = [...html.matchAll(/<nav[^>]*aria-label="([^"]+)"/g)].map((m) => m[1])
    expect(labels).toEqual(['Rubrik', 'Menu lengkap', 'Menu footer'])
  })

  it('header: nama site sebagai teks, glif dekoratif, tombol Cari dan Menu, rubrik aktif', async () => {
    const html = await render({})
    expect(html).toContain('<span class="cv-brand__name">Portal Contoh</span>')
    expect(html).toMatch(/<svg class="cv-glyph[^>]*aria-hidden="true"/)
    expect(html).toContain('<span class="cv-tool__label">Cari</span>')
    expect(html).toContain('<span class="cv-tool__label">Menu</span>')
    expect(html).toContain('href="#menu-situs"')
    expect(html).toMatch(/href="\/category\/perizinan" aria-current="page"/)
    expect(html).toContain('Semua Panduan')
  })

  it('laci tertutup berisi pohon menu, Urusan cepat, dan halaman Tentang', async () => {
    const html = await render({})
    const drawer = html.slice(html.indexOf('<dialog'), html.indexOf('</dialog>'))
    expect(drawer).toContain('aria-label="Menu lengkap"')
    expect(drawer).toContain('Perizinan')
    expect(drawer).toContain('Urusan cepat')
    expect(drawer).toContain('Cek bantuan')
    expect(drawer).toContain('Tentang')
    expect(drawer.match(/href="\/p\/tentang-kami"/g)).toHaveLength(1)
  })

  it('footer: kalimat penafian dari opsi copy.disclaimer, bawaan netral, bisa diganti', async () => {
    const byDefault = await render({})
    expect(byDefault).toContain('Situs ini bukan situs pemerintah.')
    const custom = await render({ copy: { disclaimer: 'Bukan situs resmi lembaga.' } })
    expect(custom).toContain('<p class="cv-footer__disclaimer">Bukan situs resmi lembaga.</p>')
    expect(custom).not.toContain('Situs ini bukan situs pemerintah.')
    expect(custom).toContain('Urusan cepat')
    expect(custom).toContain('© 2026 Portal Contoh')
  })

  it('tanpa menu shortcuts: tidak ada bagian Urusan cepat', async () => {
    const html = await render({}, { header: chrome.menus['header']!, footer: chrome.menus['footer']! })
    expect(html).not.toContain('Urusan cepat')
  })

  it('opsi copy: skema menolak teks terlalu panjang, bawaan tersedia', () => {
    expect(civicOptionsSchema.safeParse({ ...civic.options.defaults, copy: { disclaimer: 'x'.repeat(161), homeDek: '' } }).success).toBe(false)
    expect(civic.options.defaults).toMatchObject({ copy: { homeDek: 'Urusan warga, dijelaskan sampai tuntas.' } })
  })

  it('token bawaan civic: warna merek, Zilla Slab 700, sudut 2 px', () => {
    expect(civic.tokens.defaults).toEqual({
      color: { primary: '#0e2f56', surface: '#ffffff', text: '#0f172a', accent: '#ffc93c' },
      font: { heading: 'Zilla Slab', body: 'Source Sans 3' },
      weight: { heading: '700' },
      radius: { card: '2px' },
    })
  })
})
