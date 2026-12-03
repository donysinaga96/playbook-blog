// Membuat varian WebP untuk srcset saat upload (U3; design-system/komponen.md).
// Lebar dan nama file ditentukan core (media/variants.ts); di sini hanya
// mengubah ukuran dengan sharp lalu menulis ke storage yang sama.
//
//  - Gagal membuat varian tidak menggagalkan upload: gambar asli tetap
//    tersimpan dan halaman memakai file asli (variant_widths kosong).
//  - Satu gambar diproses satu per satu (bukan paralel) agar VPS 2 vCPU
//    tidak tersendat saat admin mengunggah.
//  - rotate() memutar sesuai EXIF (foto HP) sebelum diperkecil; metadata
//    (termasuk lokasi GPS) tidak ikut ke varian.
import { variantKey, variantWidthsFor, type MediaStorage } from '@framework/core'
import sharp from 'sharp'
import { log } from './log'

/** Kualitas WebP varian: cukup tajam untuk foto berita, ±60-80% lebih kecil dari JPEG asli. */
const WEBP_QUALITY = 75

/** Tulis varian ke storage; kembalikan lebar yang berhasil ditulis (urut naik). */
export async function writeImageVariants(storage: MediaStorage, storageKey: string, bytes: Uint8Array, width: number | null): Promise<number[]> {
  const written: number[] = []
  for (const w of variantWidthsFor(width)) {
    try {
      const data = await sharp(bytes, { failOn: 'error' }).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: WEBP_QUALITY }).toBuffer()
      await storage.put(variantKey(storageKey, w), new Uint8Array(data))
      written.push(w)
    } catch (error) {
      log('warn', 'media: varian gagal dibuat, memakai file asli', { storageKey, width: w, error })
      break
    }
  }
  return written
}

/** Hapus file varian (galat dicatat, tidak dilempar). */
export async function deleteImageVariants(storage: MediaStorage, storageKey: string, widths: readonly number[]): Promise<void> {
  for (const w of widths) {
    try {
      await storage.delete(variantKey(storageKey, w))
    } catch (error) {
      log('error', 'media: file varian gagal dihapus', { storageKey, width: w, error })
    }
  }
}
