// Latihan soal per site (ADR-014): konfigurasi dari
// scripts/sites/<kode>/practice.json (di-bundle lewat nitro.serverAssets),
// soal dari tabel practice_questions. Halaman ber-viewKey 'practice' mendapat
// vm.practice berisi satu sesi soal acak per jenis tes; tanpa file, tanpa
// soal, atau konfigurasi tidak sah = halaman biasa (dicatat ke log).
import { PRACTICE_VIEW_KEY, SITE_PRACTICE_FILE, buildArticlePracticePromo, buildPracticeView, buildPracticePromo, createPracticeRepository, parsePracticeConfig, type PracticeConfig } from '@framework/core'
import type { PageViewModel } from '@framework/template-kit'
import { useDatabase } from './database'
import { log } from './log'

/** Per proses: file ikut image, jadi hanya berubah saat deploy. */
const cache = new Map<string, Promise<PracticeConfig | null>>()

async function load(siteCode: string): Promise<PracticeConfig | null> {
  const raw: unknown = await useStorage('assets:sites').getItem(`${siteCode}:${SITE_PRACTICE_FILE}`)
  if (raw === null || raw === undefined) return null
  // Driver aset bisa mengembalikan objek (sudah di-parse), string, atau bytes.
  const value = typeof raw === 'string' ? JSON.parse(raw)
    : raw instanceof Uint8Array ? JSON.parse(new TextDecoder().decode(raw))
      : raw
  return parsePracticeConfig(value, siteCode)
}

function loadConfig(siteCode: string): Promise<PracticeConfig | null> {
  // Dev: file bisa diubah sambil server jalan, jadi tidak di-cache.
  if (import.meta.dev) return load(siteCode)
  let pending = cache.get(siteCode)
  if (!pending) {
    pending = load(siteCode)
    cache.set(siteCode, pending)
  }
  return pending
}

const slugOf = ({ href }: { href: string }): string => href.replace(/[?#].*$/, '').replace(/\/$/, '').split('/').pop() ?? ''

/**
 * Isi vm.practice: arena penuh untuk halaman ber-viewKey 'practice'; ajakan
 * ringkas (tanpa soal, tanpa kueri DB) untuk beranda bila practice.json punya
 * `promote`, untuk artikel yang rubrik atau tagnya terdaftar di sana, dan untuk
 * halaman rubrik yang terdaftar.
 */
export async function attachPractice(vm: PageViewModel, site: { id: string, code: string }, requestId?: string): Promise<void> {
  const context = { id: requestId, site: site.code }
  if (vm.view === 'home' || vm.view === 'article' || vm.view === 'category') {
    try {
      const config = await loadConfig(site.code)
      if (!config) return
      // Artikel: rubrik beserta induknya (breadcrumb tanpa beranda dan judul) dan tag.
      // Rubrik: breadcrumb tanpa beranda sudah berisi induk dan rubrik itu sendiri.
      const promo = vm.view === 'home'
        ? buildPracticePromo(config)
        : vm.view === 'category'
          ? buildArticlePracticePromo(config, vm.breadcrumb.slice(1).map(slugOf), [])
          : buildArticlePracticePromo(config, [...vm.breadcrumb.slice(1, -1), vm.category].map(slugOf), vm.tags.map(slugOf))
      if (promo) vm.practice = promo
    } catch (error) {
      cache.delete(site.code)
      log('error', 'practice promo failed', { ...context, error: error instanceof Error ? error.message : String(error) })
    }
    return
  }
  if (vm.view !== 'page' || vm.viewKey !== PRACTICE_VIEW_KEY) return
  try {
    const config = await loadConfig(site.code)
    if (!config) return log('warn', 'practice config missing', context)
    const practice = buildPracticeView(config, await createPracticeRepository(useDatabase()).sample(site.id, config))
    if (practice) vm.practice = practice
    else log('warn', 'practice questions missing', context)
  } catch (error) {
    cache.delete(site.code)
    log('error', 'practice failed', { ...context, error: error instanceof Error ? error.message : String(error) })
  }
}
