// Foto pemandu (WebP transparan) untuk tempat selain arena, mis. ajakan latihan
// di beranda. Berkas yang sama dengan GuideCharacter; hanya pose biasa.
// Deklarasi modul `*?url` ada di templates/env.d.ts; rujukan ini membuatnya
// ikut terbaca saat dicek dari apps/web (sama dengan fonts.ts).
// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- lihat di atas
/// <reference path="../../../../env.d.ts" />
import type { PracticeCharacter } from '@framework/template-kit'
import bima from './guides/bima-idle.webp?url'
import rani from './guides/rani-idle.webp?url'
import sena from './guides/sena-idle.webp?url'
import tegar from './guides/tegar-idle.webp?url'

/** Ukuran asli berkas (piksel); dipakai untuk width/height agar CLS 0. */
export const GUIDE_PORTRAIT_SIZE = { width: 258, height: 369 } as const

export const guidePortraits: Readonly<Record<PracticeCharacter, string>> = Object.freeze({ bima, sena, tegar, rani })
