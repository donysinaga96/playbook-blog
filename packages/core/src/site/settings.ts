// Bentuk sites.settings (JSONB): identitas dan default non-visual sebuah
// site. Tampilan (token, layout) ada di site_themes, bukan di sini.
// Database hanya memastikan settings berupa object; isinya divalidasi di sini.
import { z } from 'zod'

const httpsUrl = z.url({ protocol: /^https$/ }).max(2_048)

// Pola permalink artikel. Wajib memuat :slug; token lain yang boleh dipakai:
//   :category (slug kategori), :year, :month
const PERMALINK_TOKENS = [':category', ':year', ':month', ':slug'] as const
const permalink = z
  .string()
  .max(200)
  .refine((p) => p.startsWith('/') && !p.startsWith('//'), 'harus diawali satu "/"')
  .refine((p) => p.split('/').filter(Boolean).every(isValidSegment), 'hanya :category, :year, :month, :slug')
  .refine((p) => p.split('/').includes(':slug'), 'wajib memuat :slug sebagai satu segmen')

function isValidSegment(segment: string): boolean {
  return (PERMALINK_TOKENS as readonly string[]).includes(segment)
}

export const DEFAULT_PERMALINK = '/:category/:slug'

/** Posisi slot iklan di template (base): di dalam artikel, di antara section beranda, di bawah daftar artikel. */
export const AD_POSITIONS = ['in-article', 'home-feed', 'listing'] as const
export type AdPosition = (typeof AD_POSITIONS)[number]

/** ID penerbit AdSense, mis. ca-pub-1234567890123456. */
export const ADSENSE_CLIENT = /^ca-pub-\d{16}$/
/** ID unit iklan (data-ad-slot) AdSense: angka. */
export const ADSENSE_SLOT = /^\d{6,20}$/

export const siteSettingsSchema = z.object({
  tagline: z.string().trim().max(160).optional(),
  permalink: permalink.default(DEFAULT_PERMALINK),
  seo: z
    .object({
      // Harus memuat %s, tempat judul halaman: "%s | Kabar Tekno".
      titleTemplate: z.string().max(120).refine((t) => t.includes('%s'), 'harus memuat %s').optional(),
      defaultDescription: z.string().trim().max(320).optional(),
      // Media milik site; keanggotaan site dicek di service.
      defaultOgImageId: z.uuid().optional(),
    })
    .default({}),
  social: z
    .object({
      x: httpsUrl.optional(),
      facebook: httpsUrl.optional(),
      instagram: httpsUrl.optional(),
      youtube: httpsUrl.optional(),
      tiktok: httpsUrl.optional(),
    })
    .default({}),
  analytics: z
    .object({
      googleAnalyticsId: z.string().regex(/^G-[A-Z0-9]{4,}$/).optional(),
    })
    .default({}),
  /**
   * Iklan (U3). Tanpa adsense = tidak ada slot dan skrip iklan sama sekali.
   * Slot tanpa ID unit tidak dirender (tidak ada kotak kosong).
   */
  ads: z
    .object({
      adsense: z
        .object({
          client: z.string().regex(ADSENSE_CLIENT, 'format ca-pub- diikuti 16 angka'),
          slots: z.partialRecord(z.enum(AD_POSITIONS), z.string().regex(ADSENSE_SLOT, 'ID unit iklan berupa angka')).default({}),
        })
        .optional(),
    })
    .default({}),
})

export type SiteSettings = z.infer<typeof siteSettingsSchema>

/**
 * Membaca settings dari database atau input admin. Key yang tidak dikenal
 * dibuang, default diisi. Melempar ZodError bila nilai yang dikenal tidak valid.
 */
export function parseSiteSettings(raw: unknown): SiteSettings {
  return siteSettingsSchema.parse(raw)
}
