// Deklarasi modul `*?url` ada di templates/env.d.ts; rujukan ini membuatnya
// ikut terbaca saat file ini dicek dari apps/web (nuxt typecheck), yang
// tidak memuat env.d.ts template.
// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- lihat di atas
/// <reference path="../../env.d.ts" />
// File font yang di-preload di <head> halaman publik: hanya subset latin,
// bobot 400 untuk font isi dan bobot token weight.heading untuk font judul.
// Diimpor lewat `?url` agar URL-nya sama persis dengan yang dipakai
// @font-face dari @fontsource (Vite memberi nama ber-hash yang sama), jadi
// browser memakai file yang sudah di-preload, bukan mengunduh dua kali.
import inter400 from '@fontsource/inter/files/inter-latin-400-normal.woff2?url'
import inter600 from '@fontsource/inter/files/inter-latin-600-normal.woff2?url'
import inter700 from '@fontsource/inter/files/inter-latin-700-normal.woff2?url'
import inter800 from '@fontsource/inter/files/inter-latin-800-normal.woff2?url'
import lexend400 from '@fontsource/lexend/files/lexend-latin-400-normal.woff2?url'
import lexend600 from '@fontsource/lexend/files/lexend-latin-600-normal.woff2?url'
import lexend700 from '@fontsource/lexend/files/lexend-latin-700-normal.woff2?url'
import lexend800 from '@fontsource/lexend/files/lexend-latin-800-normal.woff2?url'
import merriweather400 from '@fontsource/merriweather/files/merriweather-latin-400-normal.woff2?url'
import merriweather600 from '@fontsource/merriweather/files/merriweather-latin-600-normal.woff2?url'
import merriweather700 from '@fontsource/merriweather/files/merriweather-latin-700-normal.woff2?url'
import merriweather800 from '@fontsource/merriweather/files/merriweather-latin-800-normal.woff2?url'
import jakarta400 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2?url'
import jakarta600 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2?url'
import jakarta700 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff2?url'
import jakarta800 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2?url'
import sourceSans400 from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff2?url'
import sourceSans600 from '@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff2?url'
import sourceSans700 from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff2?url'
import sourceSans800 from '@fontsource/source-sans-3/files/source-sans-3-latin-800-normal.woff2?url'
import zilla400 from '@fontsource/zilla-slab/files/zilla-slab-latin-400-normal.woff2?url'
import zilla600 from '@fontsource/zilla-slab/files/zilla-slab-latin-600-normal.woff2?url'
import zilla700 from '@fontsource/zilla-slab/files/zilla-slab-latin-700-normal.woff2?url'
import type { FontName, HeadingWeight } from './config'

type Weight = '400' | HeadingWeight

/** File woff2 latin per font dan bobot (sama dengan yang dimuat fonts.css). */
const FILES: Record<FontName, Record<Weight, string>> = {
  'Inter': { '400': inter400, '600': inter600, '700': inter700, '800': inter800 },
  'Lexend': { '400': lexend400, '600': lexend600, '700': lexend700, '800': lexend800 },
  'Merriweather': { '400': merriweather400, '600': merriweather600, '700': merriweather700, '800': merriweather800 },
  'Plus Jakarta Sans': { '400': jakarta400, '600': jakarta600, '700': jakarta700, '800': jakarta800 },
  'Source Sans 3': { '400': sourceSans400, '600': sourceSans600, '700': sourceSans700, '800': sourceSans800 },
  // Tanpa bobot 800: memakai file 700, sama dengan pilihan browser di fonts.css.
  'Zilla Slab': { '400': zilla400, '600': zilla600, '700': zilla700, '800': zilla700 },
}

/**
 * URL font yang perlu di-preload untuk token huruf tema (unik, judul dulu).
 * Nama font atau bobot yang tidak dikenal dilewati (token sudah divalidasi
 * skema); bobot judul kosong = 700, sama dengan bawaan CSS. `bodyWeights`:
 * bobot font isi yang tampil di layar pertama (bawaan hanya 400); template
 * yang menebalkan teks di atas lipatan menambah 700 agar huruf tidak berganti
 * setelah halaman tampil.
 */
export function fontPreloads(
  font: { heading?: string; body?: string } | undefined,
  headingWeight?: string,
  bodyWeights: readonly Weight[] = ['400'],
  includeHeading = true,
): string[] {
  const out: string[] = []
  const weight = (headingWeight ?? '700') as Weight
  const heading = includeHeading && font?.heading ? FILES[font.heading as FontName]?.[weight] : undefined
  const body = bodyWeights.map((w) => font?.body && FILES[font.body as FontName]?.[w])
  for (const url of [heading, ...body]) if (url && !out.includes(url)) out.push(url)
  return out
}
