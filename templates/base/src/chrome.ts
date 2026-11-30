// Data chrome (identitas site, menu) untuk komponen di dalam view, mis.
// section beranda yang butuh alamat halaman cari. TemplateLayout
// menyediakannya; view tidak menerima chrome lewat props.
import type { ChromeView, MenuItemView } from '@framework/template-kit'
import type { InjectionKey, Ref } from 'vue'
import type { BaseOptions } from './config'

export const CHROME_KEY: InjectionKey<Ref<ChromeView>> = Symbol('chrome')
/** Opsi tema aktif, untuk komponen jauh di dalam view (mis. ArticleCard). */
export const OPTIONS_KEY: InjectionKey<Ref<BaseOptions>> = Symbol('options')

/**
 * Tautan halaman kebijakan di menu footer (termasuk anak grup), dicari lewat
 * slug di akhir href sesuai urutan slugs. Null bila site belum memasang
 * halamannya di footer: catatan sumber tetap tampil, hanya tanpa tautan,
 * agar tidak ada tautan ke halaman yang tidak ada (404).
 */
export function findPolicyLink(chrome: ChromeView | null | undefined, slugs: readonly string[]): { label: string; href: string } | null {
  const flat: MenuItemView[] = []
  const walk = (items: MenuItemView[]) => {
    for (const item of items) {
      flat.push(item)
      walk(item.children)
    }
  }
  walk(chrome?.menus['footer'] ?? [])
  for (const slug of slugs) {
    const hit = flat.find((i) => !i.external && i.href.split(/[?#]/)[0]!.replace(/\/+$/, '').endsWith(`/${slug}`))
    if (hit) return { label: hit.label, href: hit.href }
  }
  return null
}
