// Data brand per site (ADR-016, jalur B): scripts/sites/<kode>/brand.json
// diubah menjadi view model maskot, ikon, dan manifest. Murni (tanpa Nitro dan
// tanpa database) supaya bisa dites sendiri; pemuatan file ada di site-brand.ts.
//
// Berkas gambar tidak disimpan di database: skrip site:brand menyalinnya ke
// storage media di <kode>/brand/<berkas>, dan URL-nya dibentuk dari nama berkas.
import type { BrandIconView, BrandImageView, BrandView, ImageView, MascotPlacement, MascotView, MascotWebState } from '@framework/template-kit'
import { z } from 'zod'

/** Nama file konfigurasi brand di folder site. */
export const SITE_BRAND_FILE = 'brand.json'

/** Folder berkas brand di storage media, di bawah awalan kode site. */
export const BRAND_MEDIA_FOLDER = 'brand'

export const MASCOT_STATES = ['welcoming', 'teaching', 'serious', 'confused', 'surprised', 'celebrating', 'idle'] as const satisfies readonly MascotWebState[]
export const MASCOT_PLACEMENTS = ['home', 'articleNext', 'articleSerious', 'searchEmpty', 'notFound', 'about', 'arenaMenu', 'arenaPass', 'arenaBelow'] as const satisfies readonly MascotPlacement[]
/** Batas panjang ucapan maskot (FINAL-DESIGN-SPEC §9.3). */
export const MAX_LINE_LENGTH = 120

const text = z.string().trim().min(1)
const file = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(svg|png|webp)$/, 'nama berkas gambar: huruf, angka, titik, garis; svg/png/webp')
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug huruf kecil, angka, tanda hubung')
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'warna #rrggbb')
const dimension = z.number().int().min(16).max(2048)

const bustSchema = z.strictObject({ file, width: dimension, height: dimension })

const mascotSchema = z.strictObject({
  name: text.max(60),
  lore: text.max(120).nullable().optional(),
  bust: z.partialRecord(z.enum(MASCOT_STATES), bustSchema),
  lines: z.partialRecord(z.enum(MASCOT_PLACEMENTS), text.max(MAX_LINE_LENGTH)),
  seriousCategories: z.array(slug).default([]),
  noMascotCategories: z.array(slug).default([]),
  /** Alamat internal halaman Tentang yang memuat potret maskot. */
  aboutPage: z.string().max(200).regex(/^\/(?!\/)\S+$/, 'alamat internal diawali /').optional(),
})

const iconsSchema = z.strictObject({
  faviconSvg: file.optional(),
  favicon16: file.optional(),
  favicon32: file.optional(),
  appleTouch: file.optional(),
  icon192: file.optional(),
  icon512: file.optional(),
  iconMaskable512: file.optional(),
})

/** Wordmark berwarna tetap: varian kop putih (`ink`) dan latar gelap (`light`), dimuat lewat <img>. */
const wordmarkSchema = z.strictObject({ ink: bustSchema, light: bustSchema })

const brandSchema = z.strictObject({
  version: z.literal(1),
  shortName: text.max(40).optional(),
  themeColor: color.optional(),
  backgroundColor: color.optional(),
  icons: iconsSchema.default({}),
  wordmark: wordmarkSchema.optional(),
  mascot: mascotSchema.nullable().optional(),
})

export type BrandConfig = z.infer<typeof brandSchema>

export interface BrandSite {
  code: string
  name: string
  tagline: string | null
}

export interface WebManifest {
  name: string
  short_name: string
  description?: string
  lang: string
  start_url: string
  scope: string
  display: 'standalone'
  theme_color?: string
  background_color?: string
  icons: { src: string, sizes: string, type: string, purpose?: 'any' | 'maskable' }[]
}

/** Isi brand.json yang sudah di-parse; lempar galat berisi jalur field yang salah. */
export function parseBrandConfig(raw: unknown, siteCode: string): BrandConfig {
  const result = brandSchema.safeParse(raw)
  if (!result.success) {
    const detail = result.error.issues.map((issue) => `${issue.path.join('.') || '(akar)'}: ${issue.message}`).join('; ')
    throw new Error(`${siteCode}/${SITE_BRAND_FILE} tidak sah: ${detail}`)
  }
  return result.data
}

/** URL publik berkas brand site (dilayani route /media dengan cek awalan kode site). */
export function brandFileUrl(siteCode: string, fileName: string): string {
  return `/media/${siteCode}/${BRAND_MEDIA_FOLDER}/${fileName}`
}

const MIME: Record<string, string> = { svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp' }
const mimeOf = (fileName: string) => MIME[fileName.split('.').pop() ?? ''] ?? 'application/octet-stream'

function pngIcon(siteCode: string, fileName: string | undefined, size: number): BrandIconView | null {
  return fileName ? { href: brandFileUrl(siteCode, fileName), width: size, height: size, type: mimeOf(fileName) } : null
}

/** Maskot untuk ChromeView; null bila brand.json tidak mendefinisikan maskot. */
export function buildMascotView(config: BrandConfig, siteCode: string): MascotView | null {
  const mascot = config.mascot
  if (!mascot) return null
  const bust: Partial<Record<MascotWebState, ImageView>> = {}
  for (const state of MASCOT_STATES) {
    const entry = mascot.bust[state]
    if (!entry) continue
    // Alt kosong: gambar dekoratif, nama dan ucapan selalu ada sebagai teks.
    bust[state] = { src: brandFileUrl(siteCode, entry.file), srcset: null, alt: '', width: entry.width, height: entry.height, focalX: 0.5, focalY: 0.5, caption: null, credit: null, sourceUrl: null }
  }
  const lines: Partial<Record<MascotPlacement, string>> = {}
  for (const placement of MASCOT_PLACEMENTS) {
    const line = mascot.lines[placement]
    if (line) lines[placement] = line
  }
  return {
    name: mascot.name,
    lore: mascot.lore ?? null,
    bust,
    lines,
    seriousCategories: [...mascot.seriousCategories],
    noMascotCategories: [...mascot.noMascotCategories],
    aboutHref: mascot.aboutPage ?? null,
  }
}

function wordmarkImage(siteCode: string, entry: { file: string, width: number, height: number }): BrandImageView {
  return { src: brandFileUrl(siteCode, entry.file), width: entry.width, height: entry.height }
}

/** Ikon dan warna untuk <head>; manifestHref selalu ada karena route manifest hidup untuk site ber-brand. */
export function buildBrandView(config: BrandConfig, siteCode: string): BrandView {
  const { icons } = config
  return {
    faviconSvg: icons.faviconSvg ? brandFileUrl(siteCode, icons.faviconSvg) : null,
    faviconPng: [pngIcon(siteCode, icons.favicon16, 16), pngIcon(siteCode, icons.favicon32, 32)].filter((icon): icon is BrandIconView => icon !== null),
    appleTouch: pngIcon(siteCode, icons.appleTouch, 180),
    themeColor: config.themeColor ?? null,
    manifestHref: '/manifest.webmanifest',
    wordmark: config.wordmark ? { ink: wordmarkImage(siteCode, config.wordmark.ink), light: wordmarkImage(siteCode, config.wordmark.light) } : null,
  }
}

/** Web app manifest (192, 512, maskable 512); ikon yang tidak ada di brand.json dilewati. */
export function buildWebManifest(config: BrandConfig, site: BrandSite, locale = 'id'): WebManifest {
  const { icons } = config
  const entries: WebManifest['icons'] = []
  const add = (fileName: string | undefined, size: number, purpose: 'any' | 'maskable') => {
    if (fileName) entries.push({ src: brandFileUrl(site.code, fileName), sizes: `${size}x${size}`, type: mimeOf(fileName), purpose })
  }
  add(icons.icon192, 192, 'any')
  add(icons.icon512, 512, 'any')
  add(icons.iconMaskable512, 512, 'maskable')
  return {
    name: site.name,
    short_name: config.shortName ?? site.name,
    ...(site.tagline ? { description: site.tagline } : {}),
    lang: locale,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    ...(config.themeColor ? { theme_color: config.themeColor } : {}),
    ...(config.backgroundColor ? { background_color: config.backgroundColor } : {}),
    icons: entries,
  }
}

/** Nama berkas gambar yang dirujuk brand.json (untuk pemeriksaan di skrip site:brand). */
export function brandFileNames(config: BrandConfig): string[] {
  const names = new Set<string>(Object.values(config.icons).filter((name): name is string => Boolean(name)))
  for (const entry of Object.values(config.mascot?.bust ?? {})) if (entry) names.add(entry.file)
  if (config.wordmark) for (const entry of Object.values(config.wordmark)) names.add(entry.file)
  return [...names].sort()
}
