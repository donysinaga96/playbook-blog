// Entry ./manifest template civic: data dan skema saja, tanpa .vue/.css
// (ADR-008). Komponen ada di ./index.ts.
//
// Civic (ADR-015) = portal panduan. Section dan slot iklan diwarisi dari
// base. Yang ditambahkan: lokasi menu `shortcuts` (tautan cepat), token
// huruf/warna bawaan portal, dan opsi teks `copy.*` (teks khas site ditulis
// di data site, bukan di kode).
//
// Riwayat versi:
//   1.0.0  rilis pertama
//          (M5) beranda: layout bawaan netral (kotak cari + Urusan cepat, sorotan, terbaru)
//          (M7) view kategori, cari, 404; potret maskot di halaman Tentang
import baseManifest, { baseOptionsSchema } from '@framework/template-base/manifest'
import { defineManifest, z } from '@framework/template-kit'

export const civicOptionsSchema = baseOptionsSchema.extend({
  copy: z.object({
    disclaimer: z.string().trim().max(160).meta({
      title: 'Kalimat penafian di footer',
      description: 'Satu kalimat tetap di bawah menu footer, mis. bahwa situs ini bukan situs pemerintah',
    }),
    homeDek: z.string().trim().max(120).meta({
      title: 'Kalimat pembuka beranda',
      description: 'Satu kalimat di bawah judul beranda; usahakan dua baris di HP',
    }),
    editorialHref: z.string().trim().max(200).regex(/^(\/(?!\/)\S*)?$/).meta({
      title: 'Halaman cara kami menulis',
      description: 'Alamat internal halaman pedoman redaksi, ditautkan di bawah artikel. Kosong = tanpa tautan',
    }),
  }).meta({ title: 'Teks khas site' }),
})

export type CivicOptions = z.output<typeof civicOptionsSchema>

export default defineManifest({
  key: 'civic',
  version: '1.0.0',
  name: 'Civic',
  extends: baseManifest,
  // Menimpa milik induk, jadi header dan footer disebut ulang.
  menuLocations: ['header', 'footer', 'shortcuts'],
  tokens: {
    defaults: {
      color: { primary: '#0e2f56', surface: '#ffffff', text: '#0f172a', accent: '#ffc93c' },
      font: { heading: 'Zilla Slab', body: 'Source Sans 3' },
      weight: { heading: '700' },
      radius: { card: '2px' },
    },
  },
  // Bawaan netral. Susunan khas site (panduan pilihan, band latihan, rubrik
  // berpasangan) ada di site_themes.layouts, bukan di kode template.
  defaultLayouts: {
    home: [
      { type: 'search-box' },
      { type: 'hero', props: { source: 'featured', limit: 1 } },
      { type: 'latest-grid', props: { limit: 6 } },
    ],
  },
  options: {
    schema: civicOptionsSchema,
    defaults: {
      header: { style: 'compact', showDate: false },
      cards: { image: 'thumb' },
      copy: {
        disclaimer: 'Situs ini bukan situs pemerintah.',
        homeDek: 'Urusan warga, dijelaskan sampai tuntas.',
        editorialHref: '',
      },
    },
  },
})
