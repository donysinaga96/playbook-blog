// Entry ./manifest template news: data dan skema saja, tanpa .vue/.css
// (ADR-008). Komponen dan CSS ditambahkan di ./index.ts.
//
// News membuktikan kontrak template (ADR-005): tampil jelas berbeda dari
// magazine hanya lewat token, opsi, layout section, dan CSS. Halaman depan
// dibuka dengan daftar judul (headline-list), bukan kartu besar bergambar.
//
// Riwayat versi:
//   1.0.0  rilis pertama
//   1.1.0  opsi `ornament` (hiasan nomor langkah dan peringkat; karcis
//          bertakik dulu selalu aktif, kini pilihan site) dan token
//          weight.heading dari base (bawaan news 800, sama dengan CSS lama).
//          Tanpa migrateConfig: config lama mendapat bawaan, yaitu tanpa
//          hiasan; site yang memakai karcis mengisi ornament: 'ticket'.
import baseManifest, { baseOptionsSchema } from '@framework/template-base/manifest'
import { defineManifest, z } from '@framework/template-kit'

/** Hiasan nomor bulat (langkah dan peringkat): none = kotak polos, ticket = karcis antrean bertakik. */
export const NEWS_ORNAMENTS = ['none', 'ticket'] as const

export const newsOptionsSchema = baseOptionsSchema.extend({
  ornament: z.enum(NEWS_ORNAMENTS).meta({
    title: 'Hiasan nomor langkah dan peringkat',
    description: 'none = kotak polos, ticket = karcis antrean bertakik di kiri dan kanan',
  }),
})

export default defineManifest({
  key: 'news',
  version: '1.1.0',
  name: 'News',
  extends: baseManifest,
  tokens: {
    defaults: {
      color: { primary: '#b3261e', surface: '#fffbf5', text: '#1d1b16', accent: '#ffc93c' },
      font: { heading: 'Merriweather', body: 'Source Sans 3' },
      weight: { heading: '800' },
      radius: { card: '2px' },
    },
  },
  options: {
    schema: newsOptionsSchema,
    defaults: { header: { style: 'left', showDate: true }, cards: { image: 'thumb' }, ornament: 'none' },
  },
  defaultLayouts: {
    home: [
      { type: 'headline-list', props: { source: 'latest', limit: 7 } },
      { type: 'latest-grid', props: { limit: 6 } },
    ],
  },
})
