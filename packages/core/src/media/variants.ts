// Varian ukuran gambar untuk srcset (design-system/berita-konoha/MASTER.md):
// salinan WebP selebar 320/640/960/1600 px di samping file asli, dibuat
// saat upload. HP mengunduh varian kecil, bukan file asli 1600+ px.
//
//   <kode-site>/2026/11/<uuid>.jpg  ->  <kode-site>/2026/11/<uuid>.w640.webp
//
// media.variant_widths mencatat lebar yang benar-benar dibuat; srcset hanya
// memakai lebar itu, jadi media lama tanpa varian tetap tampil dari aslinya.
import { splitStorageKey, type MediaUrlResolver } from './storage'

/** Lebar varian (px). Tidak pernah lebih lebar dari gambar asli. */
export const VARIANT_WIDTHS = [320, 640, 960, 1600] as const

/** Lebar varian yang perlu dibuat untuk gambar selebar `width` (lebih kecil dari aslinya saja). */
export function variantWidthsFor(width: number | null): number[] {
  if (!width || width <= 0) return []
  return VARIANT_WIDTHS.filter((w) => w < width)
}

/** storage_key varian: nama file asli tanpa ekstensi + `.w<lebar>.webp`. */
export function variantKey(storageKey: string, width: number): string {
  const segments = splitStorageKey(storageKey)
  if (!segments || !Number.isInteger(width) || width <= 0) throw new Error(`varian tidak valid: ${storageKey} @${width}`)
  const file = segments.at(-1) as string
  const dot = file.lastIndexOf('.')
  const stem = dot > 0 ? file.slice(0, dot) : file
  return [...segments.slice(0, -1), `${stem}.w${width}.webp`].join('/')
}

/**
 * srcset dari varian yang ada + file asli (dengan lebar aslinya), urut
 * dari kecil. Null bila tidak ada varian atau lebar asli tidak diketahui:
 * cukup `src` biasa.
 */
export function buildSrcset(
  media: { storageKey: string; width: number | null; variantWidths: readonly number[] },
  mediaUrl: MediaUrlResolver,
): string | null {
  const widths = [...new Set(media.variantWidths)].filter((w) => w > 0 && (!media.width || w < media.width)).sort((a, b) => a - b)
  if (widths.length === 0 || !media.width) return null
  return [
    ...widths.map((w) => `${mediaUrl(variantKey(media.storageKey, w))} ${w}w`),
    `${mediaUrl(media.storageKey)} ${media.width}w`,
  ].join(', ')
}
