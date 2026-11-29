// DELETE ?updatedAt=: hapus media yang tidak dipakai, beserta file-nya.
import { getQuery } from 'nuxt/server'
import { defineAdminSiteHandler, param } from '../../../../../utils/admin-api'
import { deleteImageVariants } from '../../../../../utils/image-variants'
import { useMediaStorage } from '../../../../../utils/media'
import { log } from '../../../../../utils/log'

export default defineAdminSiteHandler(async ({ editor, site, event }) => {
  const { storageKey, variantWidths } = await editor.deleteMedia(site.id, param(event, 'id'), String(getQuery(event)['updatedAt'] ?? ''))
  // Baris sudah terhapus: galat hapus file hanya dicatat. Melempar di sini
  // membuat admin melihat galat, lalu 404 saat mencoba lagi.
  const storage = useMediaStorage()
  try {
    await storage?.delete(storageKey)
  } catch (error) {
    log('error', 'media: file gagal dihapus (catatan sudah terhapus)', { storageKey, error })
  }
  if (storage) await deleteImageVariants(storage, storageKey, variantWidths)
  return { ok: true }
})
