import base from '@framework/template-base'
import { createTemplateRegistry, VIEW_NAMES } from '@framework/template-kit'
import { createSSRApp, h, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import civic from './index'
import civicManifest from './manifest'

const registry = createTemplateRegistry([base, civic], { fallback: 'base' })

describe('template civic', () => {
  it('manifest di atas base dengan lokasi menu shortcuts', () => {
    expect(civic).toMatchObject({ key: 'civic', version: '1.0.0', lineage: ['civic', 'base'], menuLocations: ['header', 'footer', 'shortcuts'] })
    expect(civic.sections).toBe(base.sections)
    expect(civic.tokens.schema).toBe(base.tokens.schema)
    // Layout beranda bawaan netral milik civic; halaman lain mewarisi base.
    expect(civic.defaultLayouts.home.map((item) => item.type)).toEqual(['search-box', 'hero', 'latest-grid'])
    expect(civic.tokens).toBe(civicManifest.tokens)
  })

  it('layout sendiri; view home, article, category, search, not-found ditimpa, sisanya dari base', () => {
    expect(civic.layout).not.toBe(base.layout)
    for (const name of VIEW_NAMES) {
      if (['home', 'article', 'category', 'search', 'not-found'].includes(name)) expect(civic.views[name]).not.toBe(base.views[name])
      else expect(civic.views[name]).toBe(base.views[name])
    }
  })

  it('section practice-callout: tanpa kategori tidak mengambil artikel, dengan kategori 3 terbaru', () => {
    const theme = registry.resolveTheme({
      templateKey: 'civic',
      templateVersion: '1.0.0',
      tokens: {},
      options: {},
      layouts: { home: [{ type: 'practice-callout' }, { type: 'practice-callout', props: { title: 'Latihan', categorySlug: 'ujian' } }] },
    })
    expect(theme.issues).toEqual([])
    expect(theme.rootClass).toBe('tpl-civic')
    expect(theme.layouts.home).toEqual([
      { type: 'practice-callout', props: {}, articles: null },
      { type: 'practice-callout', props: { title: 'Latihan', categorySlug: 'ujian' }, articles: { source: 'category', slug: 'ujian', limit: 3 } },
    ])
  })

  it('beranda base melewati practice-callout (komponennya hanya milik civic)', async () => {
    const view = ((await base.views.home()) as { default: Component }).default
    const vm = {
      view: 'home',
      sections: [{ type: 'practice-callout', props: {}, articles: [], link: null }],
      featured: [],
      latest: [],
      archive: { label: 'Indeks', href: '/archive', hint: '' },
    }
    const html = await renderToString(createSSRApp({ render: () => h(view, { vm }) }))
    expect(html).toContain('view--home')
    expect(html).not.toContain('<section')
  })
})
