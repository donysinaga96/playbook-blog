// Skema token dan opsi template base. Template turunan mewarisinya, jadi
// semua komponen base boleh mengandalkan variabel CSS dan opsi di sini.
// `title` dan `description` (meta) menjadi label form pengaturan tema di
// admin, yang dibangkitkan dari skema ini (M4 4.4).
import { z } from '@framework/template-kit'

/**
 * Font yang file-nya di-self-host (styles/fonts.css). Menambah font = tambah
 * di sini, di fonts.css, dan di peta preload (fonts.ts).
 */
export const FONTS = ['Inter', 'Lexend', 'Merriweather', 'Plus Jakarta Sans', 'Source Sans 3'] as const
export type FontName = (typeof FONTS)[number]

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'warna hex 6 digit, mis. #0f62fe')

export const baseTokenSchema = z.object({
  color: z.object({
    /** Aksen: tautan, tombol, label kategori. */
    primary: hexColor.meta({ title: 'Warna aksen', description: 'Tautan, tombol, dan label kategori' }),
    /** Latar halaman. */
    surface: hexColor.meta({ title: 'Warna latar' }),
    /** Teks utama. Warna sekunder diturunkan dari text dan surface di CSS. */
    text: hexColor.meta({ title: 'Warna teks', description: 'Warna sekunder diturunkan dari teks dan latar' }),
    /**
     * Sorotan: stabilo angka penting (biaya), nomor langkah, penanda menu
     * aktif. Harus terang; teks di atasnya memakai warna teks, jadi pilih
     * warna dengan kontras ≥ 7:1 terhadap warna teks (mis. kuning).
     */
    accent: hexColor.meta({ title: 'Warna sorotan', description: 'Stabilo biaya, nomor langkah, penanda menu aktif. Pilih warna terang (mis. kuning)' }),
  }).meta({ title: 'Warna' }),
  font: z.object({
    heading: z.enum(FONTS).meta({ title: 'Huruf judul' }),
    body: z.enum(FONTS).meta({ title: 'Huruf isi' }),
  }).meta({ title: 'Huruf' }),
  radius: z.object({
    card: z.enum(['0px', '2px', '4px', '8px', '16px']).meta({ title: 'Sudut kartu dan gambar' }),
  }).meta({ title: 'Sudut' }),
})

export const baseOptionsSchema = z.object({
  header: z.object({
    style: z.enum(['left', 'centered', 'compact']).meta({
      title: 'Bentuk kepala halaman',
      description: 'left = rata kiri, centered = di tengah, compact = satu baris ringkas dengan tombol Cari dan Menu (disarankan untuk pembaca HP)',
    }),
    /** Tampilkan tanggal hari ini (zona waktu site) di header. */
    showDate: z.boolean().meta({ title: 'Tampilkan tanggal hari ini' }),
  }).meta({ title: 'Kepala halaman' }),
  cards: z.object({
    /**
     * Ukuran gambar kartu di daftar (bukan kartu utama). Menentukan varian
     * yang diunduh (sizes): thumb = gambar kecil di samping judul, jadi HP
     * cukup mengunduh varian 320 px.
     */
    image: z.enum(['wide', 'thumb']).meta({
      title: 'Gambar kartu di daftar artikel',
      description: 'wide = gambar lebar di atas judul, thumb = gambar kecil di samping judul (hemat kuota pembaca HP)',
    }),
  }).meta({ title: 'Kartu artikel' }),
})

export type BaseTokens = z.output<typeof baseTokenSchema>
export type BaseOptions = z.output<typeof baseOptionsSchema>

export const baseTokenDefaults: BaseTokens = {
  color: { primary: '#1f4b99', surface: '#ffffff', text: '#1a1a1a', accent: '#fde68a' },
  font: { heading: 'Source Sans 3', body: 'Source Sans 3' },
  radius: { card: '4px' },
}

export const baseOptionDefaults: BaseOptions = {
  header: { style: 'left', showDate: false },
  cards: { image: 'wide' },
}
