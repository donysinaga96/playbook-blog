// Brand per site (ADR-016): brand.json di-bundle lewat nitro.serverAssets,
// ditempel ke chrome halaman (maskot, ikon) dan dipakai route manifest. Tanpa
// file = site biasa tanpa DOM atau request tambahan; file tidak sah dicatat ke
// log dan diperlakukan sebagai tanpa brand.
import type { ChromeView } from '@framework/template-kit'
import { buildBrandView, buildMascotView, buildWebManifest, parseBrandConfig, SITE_BRAND_FILE, type BrandConfig, type BrandSite, type WebManifest } from './site-brand-config'
import { log } from './log'

/** Per proses: file ikut image, jadi hanya berubah saat deploy. */
const cache = new Map<string, Promise<BrandConfig | null>>()

async function load(siteCode: string): Promise<BrandConfig | null> {
  const raw: unknown = await useStorage('assets:sites').getItem(`${siteCode}:${SITE_BRAND_FILE}`)
  if (raw === null || raw === undefined) return null
  // Driver aset bisa mengembalikan objek (sudah di-parse), string, atau bytes.
  const value = typeof raw === 'string' ? JSON.parse(raw)
    : raw instanceof Uint8Array ? JSON.parse(new TextDecoder().decode(raw))
      : raw
  return parseBrandConfig(value, siteCode)
}

/** Konfigurasi brand site; null bila tidak ada atau tidak sah (dicatat sekali per pemuatan). */
export function loadBrand(siteCode: string, requestId?: string): Promise<BrandConfig | null> {
  const safe = () => load(siteCode).catch((error: unknown) => {
    cache.delete(siteCode)
    log('error', 'brand config invalid', { id: requestId, site: siteCode, error: error instanceof Error ? error.message : String(error) })
    return null
  })
  // Dev: file bisa diubah sambil server jalan, jadi tidak di-cache.
  if (import.meta.dev) return safe()
  let pending = cache.get(siteCode)
  if (!pending) {
    pending = safe()
    cache.set(siteCode, pending)
  }
  return pending
}

/** Isi chrome.mascot dan chrome.brand; site tanpa brand.json tidak diubah sama sekali. */
export async function attachBrand(chrome: ChromeView, site: { code: string }, requestId?: string): Promise<void> {
  const config = await loadBrand(site.code, requestId)
  if (!config) return
  chrome.mascot = buildMascotView(config, site.code)
  chrome.brand = buildBrandView(config, site.code)
}

/** Isi manifest.webmanifest; null = site tanpa brand.json (route menjawab 404). */
export async function siteManifest(site: BrandSite, locale: string, requestId?: string): Promise<WebManifest | null> {
  const config = await loadBrand(site.code, requestId)
  return config ? buildWebManifest(config, site, locale) : null
}
