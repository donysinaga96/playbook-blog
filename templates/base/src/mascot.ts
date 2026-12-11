// Memilih tokoh dan kalimat maskot untuk satu penempatan (ADR-016). Murni dan
// berbasis data chrome.mascot: kode tidak mengenal nama tokoh. Aturan:
//  - tanpa chrome.mascot atau rubrik ada di noMascotCategories: tidak ada slot;
//  - kalimat penempatan kosong: tidak ada slot;
//  - state tidak ada di bust: slot tetap ada tetapi tanpa gambar (papan teks
//    saja); state lain tidak pernah dipakai sebagai pengganti.
import type { ImageView, MascotPlacement, MascotView, MascotWebState } from '@framework/template-kit'

export interface MascotSlot {
  name: string
  lore: string | null
  placement: MascotPlacement
  state: MascotWebState
  line: string
  /** Null = papan tanpa tokoh. */
  image: ImageView | null
}

/** Gambar hanya dipakai bila ukurannya diketahui (CLS 0): tanpa width/height dianggap tidak ada. */
function usable(image: ImageView | undefined): ImageView | null {
  return image && image.width !== null && image.height !== null ? image : null
}

export function mascotSlot(
  mascot: MascotView | null | undefined,
  placement: MascotPlacement,
  state: MascotWebState,
  categorySlug?: string | null,
): MascotSlot | null {
  if (!mascot) return null
  if (categorySlug && mascot.noMascotCategories.includes(categorySlug)) return null
  const line = mascot.lines[placement]
  if (!line) return null
  return { name: mascot.name, lore: mascot.lore, placement, state, line, image: usable(mascot.bust[state]) }
}

/** Akhir artikel panduan: rubrik serius = articleSerious + serious, lainnya articleNext + teaching. */
export function articleMascotSlot(mascot: MascotView | null | undefined, categorySlug: string | null): MascotSlot | null {
  if (mascot && categorySlug && mascot.seriousCategories.includes(categorySlug)) {
    return mascotSlot(mascot, 'articleSerious', 'serious', categorySlug)
  }
  return mascotSlot(mascot, 'articleNext', 'teaching', categorySlug)
}
