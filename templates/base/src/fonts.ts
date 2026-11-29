// Deklarasi modul `*?url` ada di templates/env.d.ts; rujukan ini membuatnya
// ikut terbaca saat file ini dicek dari apps/web (nuxt typecheck), yang
// tidak memuat env.d.ts template.
// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- lihat di atas
/// <reference path="../../env.d.ts" />
// File font yang di-preload di <head> halaman publik: hanya subset latin dari
// bobot yang dipakai judul dan isi, untuk font judul dan isi tema aktif.
// Diimpor lewat `?url` agar URL-nya sama persis dengan yang dipakai
// @font-face dari @fontsource (Vite memberi nama ber-hash yang sama), jadi
// browser memakai file yang sudah di-preload, bukan mengunduh dua kali.
import inter400 from '@fontsource/inter/files/inter-latin-400-normal.woff2?url'
import inter700 from '@fontsource/inter/files/inter-latin-700-normal.woff2?url'
import lexend600 from '@fontsource/lexend/files/lexend-latin-600-normal.woff2?url'
import merriweather400 from '@fontsource/merriweather/files/merriweather-latin-400-normal.woff2?url'
import merriweather700 from '@fontsource/merriweather/files/merriweather-latin-700-normal.woff2?url'
import jakarta800 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2?url'
import sourceSans400 from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff2?url'
import sourceSans700 from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff2?url'
import type { FontName } from './config'

/** Bobot isi (400) dan judul (700; Lexend hanya 600, Plus Jakarta Sans hanya 800) per font. */
const FILES: Record<FontName, { body: string; heading: string }> = {
  'Inter': { body: inter400, heading: inter700 },
  'Lexend': { body: lexend600, heading: lexend600 },
  'Merriweather': { body: merriweather400, heading: merriweather700 },
  'Plus Jakarta Sans': { body: jakarta800, heading: jakarta800 },
  'Source Sans 3': { body: sourceSans400, heading: sourceSans700 },
}

/**
 * URL font yang perlu di-preload untuk token huruf tema (unik, judul dulu).
 * Nama font yang tidak dikenal dilewati (token sudah divalidasi skema).
 */
export function fontPreloads(font: { heading?: string; body?: string } | undefined): string[] {
  const out: string[] = []
  const heading = font?.heading && FILES[font.heading as FontName]?.heading
  const body = font?.body && FILES[font.body as FontName]?.body
  for (const url of [heading, body]) if (url && !out.includes(url)) out.push(url)
  return out
}
