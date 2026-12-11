import type { ImageView, MascotView } from '@framework/template-kit'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import MascotImage from './components/MascotImage.vue'
import { articleMascotSlot, mascotSlot } from './mascot'

const image = (name: string, width: number | null = 512, height: number | null = 512): ImageView => ({ src: `/media/x/brand/${name}.svg`, srcset: null, alt: '', width, height, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null })

const mascot: MascotView = {
  name: 'Tokoh Uji',
  lore: null,
  bust: { welcoming: image('w'), teaching: image('t'), serious: image('s'), surprised: image('u', null, null) },
  lines: { home: 'Sapaan.', articleNext: 'Lanjut.', articleSerious: 'Hati-hati.', notFound: 'Tidak ada.', searchEmpty: 'Kosong.' },
  seriousCategories: ['bansos'],
  noMascotCategories: ['berita'],
}

describe('mascotSlot', () => {
  it('tanpa maskot: tidak ada slot', () => {
    expect(mascotSlot(null, 'home', 'welcoming')).toBeNull()
    expect(mascotSlot(undefined, 'home', 'welcoming')).toBeNull()
  })

  it('kalimat penempatan kosong: dilewati', () => {
    expect(mascotSlot(mascot, 'about', 'idle')).toBeNull()
  })

  it('state ada: gambar state itu; state tidak ada: papan tanpa tokoh, tidak pernah state lain', () => {
    expect(mascotSlot(mascot, 'home', 'welcoming')?.image?.src).toBe('/media/x/brand/w.svg')
    const missing = mascotSlot(mascot, 'searchEmpty', 'confused')
    expect(missing).toMatchObject({ line: 'Kosong.', image: null, state: 'confused' })
  })

  it('gambar tanpa width/height dianggap tidak ada (CLS 0)', () => {
    expect(mascotSlot(mascot, 'notFound', 'surprised')?.image).toBeNull()
  })

  it('rubrik tanpa maskot: tidak ada slot', () => {
    expect(mascotSlot(mascot, 'articleNext', 'teaching', 'berita')).toBeNull()
  })
})

describe('articleMascotSlot', () => {
  it('rubrik serius memakai articleSerious dan state serious', () => {
    expect(articleMascotSlot(mascot, 'bansos')).toMatchObject({ placement: 'articleSerious', state: 'serious', line: 'Hati-hati.' })
  })
  it('rubrik biasa memakai articleNext dan teaching; rubrik tanpa maskot tidak ada', () => {
    expect(articleMascotSlot(mascot, 'panduan')).toMatchObject({ placement: 'articleNext', state: 'teaching' })
    expect(articleMascotSlot(mascot, 'berita')).toBeNull()
    expect(articleMascotSlot(null, 'panduan')).toBeNull()
  })
})

describe('MascotImage', () => {
  const render = (props: { image: ImageView | null, loading?: 'lazy' | 'eager' }) => renderToString(createSSRApp({ render: () => h(MascotImage, props) }))

  it('satu <img> dekoratif dengan width, height, lazy, async, prioritas rendah', async () => {
    const html = await render({ image: image('w') })
    // Vue menulis alt kosong sebagai atribut tanpa nilai (sama artinya di HTML).
    expect(html).toBe('<img class="mascot-image" src="/media/x/brand/w.svg" alt width="512" height="512" loading="lazy" decoding="async" fetchpriority="low">')
  })

  it('eager (404, cari kosong): tanpa fetchpriority rendah', async () => {
    expect(await render({ image: image('w'), loading: 'eager' })).toContain('loading="eager"')
    expect(await render({ image: image('w'), loading: 'eager' })).not.toContain('fetchpriority')
  })

  it('tanpa gambar atau tanpa ukuran: tidak merender apa pun', async () => {
    expect(await render({ image: null })).not.toContain('<img')
    expect(await render({ image: image('x', null, null) })).not.toContain('<img')
  })
})
