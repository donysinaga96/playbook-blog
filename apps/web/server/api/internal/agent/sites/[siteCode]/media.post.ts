// POST /api/internal/agent/sites/:siteCode/media  (multipart: file, slugHint?)
// Gambar dari Image Agent (otomasi n8n) -> storage media (R2/lokal) + varian
// WebP srcset. Belum dicatat di tabel media: pencatatan terjadi saat admin
// meng-approve hasil AI yang memakai storageKey ini (ADR-010, resolvePlan).
// Pemeriksaan sama dengan upload admin: ukuran dari Content-Length sebelum
// body dibaca, tipe dan dimensi dari isi file (magic bytes), storage_key
// dibuat server.
import { newStorageKey, sniffImage } from '@framework/core'
import { createError, setResponseStatus } from 'nuxt/server'
import { defineAgentSiteHandler } from '../../../../../utils/agent-handler'
import { writeImageVariants } from '../../../../../utils/image-variants'
import { MAX_UPLOAD_BYTES, useMediaStorage } from '../../../../../utils/media'

/** Kelonggaran untuk pembatas dan field multipart selain file. */
const MULTIPART_OVERHEAD = 64 * 1024
const HINT_MAX = 200

export default defineAgentSiteHandler(async ({ event, site }) => {
  const storage = useMediaStorage()
  if (!storage) throw createError({ statusCode: 503, statusMessage: 'Storage media belum diatur di server (R2 atau MEDIA_DIR)' })

  const length = Number(event.req.headers.get('content-length'))
  if (!Number.isFinite(length) || length <= 0) throw createError({ statusCode: 411, statusMessage: 'Content-Length wajib diisi' })
  if (length > MAX_UPLOAD_BYTES + MULTIPART_OVERHEAD) throw tooLarge()

  const form = await event.req.formData().catch(() => {
    throw createError({ statusCode: 400, statusMessage: 'Body harus multipart/form-data' })
  })
  const file = form.get('file')
  if (!(file instanceof Blob)) throw createError({ statusCode: 422, statusMessage: 'Field file wajib berisi gambar', data: { kind: 'invalid', issues: [{ field: 'file', message: 'Field file wajib berisi gambar' }] } })
  if (file.size > MAX_UPLOAD_BYTES) throw tooLarge()

  const bytes = new Uint8Array(await file.arrayBuffer())
  const info = sniffImage(bytes)
  if (!info) {
    throw createError({ statusCode: 415, statusMessage: 'Hanya gambar JPEG, PNG, atau WebP (maks. 12000 piksel per sisi)', data: { kind: 'invalid', issues: [{ field: 'file', message: 'Hanya gambar JPEG, PNG, atau WebP' }] } })
  }

  const hint = form.get('slugHint')
  const storageKey = newStorageKey(site.code, info.extension, new Date(), typeof hint === 'string' ? hint.slice(0, HINT_MAX) : undefined)
  await storage.put(storageKey, bytes)
  const variantWidths = await writeImageVariants(storage, storageKey, bytes, info.width)
  setResponseStatus(event, 201)
  return { storageKey, mimeType: info.mimeType, width: info.width, height: info.height, sizeBytes: bytes.byteLength, variantWidths }
})

function tooLarge() {
  return createError({ statusCode: 413, statusMessage: `File terlalu besar (maks. ${MAX_UPLOAD_BYTES / 1024 / 1024} MB)` })
}
