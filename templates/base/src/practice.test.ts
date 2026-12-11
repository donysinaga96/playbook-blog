// Arena latihan (M8): satu h1, sasaran tautan #set-<key>, dan host maskot yang
// hanya muncul bila site punya data maskot.
import type { ChromeView, PageView } from '@framework/template-kit'
import { createSSRApp, h, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { CHROME_KEY } from './chrome'
import base from './index'

const guide = { name: 'Kak Uji', role: 'Pemandu', character: 'bima' as const, greeting: 'Sapaan pemandu', briefing: ['a'], correct: ['b'], wrong: ['c'], finishPass: 'd', finishFail: 'e' }
const vm: PageView = {
  view: 'page',
  title: 'Latihan Ujian',
  viewKey: 'practice',
  blocks: [],
  practice: {
    title: 'Akademi · Latihan',
    intro: 'Pengantar',
    facts: [],
    source: null,
    reading: [{ label: 'Bacaan satu', href: '/ujian/bacaan-satu' }],
    sets: [{ key: 'twk', code: 'TWK', title: 'Wawasan', summary: 'Ringkas', scoring: 'right-wrong', durationMinutes: 5, threshold: null, guide, questions: [{ id: 'q', topic: 't', prompt: 'p', options: ['x', 'y'], scores: [5, 0], hint: null, explanation: null, source: null }] }],
  },
}
const mascot = {
  name: 'Tokoh Uji',
  lore: null,
  bust: { welcoming: { src: '/media/x/brand/bust-welcoming.svg', srcset: null, alt: '', width: 512, height: 512, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null } },
  lines: { arenaMenu: 'Kalimat arena.' },
  seriousCategories: [],
  noMascotCategories: [],
}

async function render(chrome: Partial<ChromeView> | null): Promise<string> {
  const view = (await base.views.page() as { default: Component }).default
  return renderToString(createSSRApp({
    render: () => h({ provide: chrome ? { [CHROME_KEY as symbol]: ref(chrome) } : {}, render: () => h(view, { vm }) }),
  }))
}

describe('arena latihan', () => {
  it('satu h1 = judul halaman, kartu ber-id set-<key>, dan bahan bacaan', async () => {
    const html = await render(null)
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toMatch(/<h1[^>]*>\s*Latihan Ujian\s*<\/h1>/)
    expect(html).toContain('id="set-twk"')
    expect(html).toContain('href="/ujian/bacaan-satu"')
    expect(html).toContain('aria-live="polite"')
  })

  it('dengan data maskot: tokoh welcoming dan kalimatnya, bukan sapaan pemandu', async () => {
    const html = await render({ mascot })
    expect(html).toContain('bust-welcoming.svg')
    expect(html).toContain('Kalimat arena.')
    expect(html).not.toContain('Sapaan pemandu')
  })

  it('tanpa data maskot: sapaan pemandu sebagai teks, tanpa gambar maskot', async () => {
    const html = await render({ mascot: null })
    expect(html).toContain('Sapaan pemandu')
    expect(html).not.toContain('mascot-image')
    expect(html).not.toContain('practice__host--mascot')
  })
})
