// Komponen maskot civic (ADR-016): papan + tokoh, dan jaminan "tanpa maskot = tanpa DOM".
import { mascotSlot } from '@framework/template-base/mascot'
import type { ImageView, MascotView } from '@framework/template-kit'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import SpeechBoard from './components/SpeechBoard.vue'

const image = (name: string): ImageView => ({ src: `/media/x/brand/${name}.svg`, srcset: null, alt: '', width: 512, height: 512, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null })
const mascot: MascotView = {
  name: 'Tokoh Uji',
  lore: null,
  bust: { welcoming: image('w') },
  lines: { home: 'Ketik urusan Anda di kotak cari.', notFound: 'Halaman tidak ditemukan.' },
  seriousCategories: [],
  noMascotCategories: [],
}
const render = (entry: ReturnType<typeof mascotSlot>, loading?: 'lazy' | 'eager') =>
  renderToString(createSSRApp({ render: () => h(SpeechBoard, { entry, loading }) }))

describe('SpeechBoard', () => {
  it('state ada: figure dekoratif + papan dengan nama dan kalimat sebagai teks', async () => {
    const html = await render(mascotSlot(mascot, 'home', 'welcoming'))
    expect(html).toContain('<figure class="cv-mascot" aria-hidden="true"><img class="mascot-image"')
    expect(html).toMatch(/ alt(?:=""| )/) // Vue menulis alt kosong sebagai atribut tanpa nilai
    expect(html).toContain('width="512" height="512"')
    expect(html).toContain('<p class="cv-board__name">Tokoh Uji</p>')
    expect(html).toContain('<p class="cv-board__line">Ketik urusan Anda di kotak cari.</p>')
    expect(html.match(/<img/g)).toHaveLength(1)
  })

  it('state tidak ada: papan tanpa tokoh dan tanpa gambar state lain', async () => {
    const html = await render(mascotSlot(mascot, 'notFound', 'surprised'))
    expect(html).not.toContain('<img')
    expect(html).not.toContain('cv-mascot')
    expect(html).toContain('Halaman tidak ditemukan.')
    expect(html).not.toContain('data-state')
  })

  it('tanpa maskot atau tanpa kalimat: tidak ada DOM sama sekali', async () => {
    for (const entry of [mascotSlot(null, 'home', 'welcoming'), mascotSlot(mascot, 'arenaMenu', 'welcoming')]) {
      const html = await render(entry)
      expect(html).not.toContain('<img')
      expect(html).not.toContain('cv-speech')
    }
  })

  it('eager untuk 404/cari kosong', async () => {
    expect(await render(mascotSlot(mascot, 'home', 'welcoming'), 'eager')).toContain('loading="eager"')
  })
})
