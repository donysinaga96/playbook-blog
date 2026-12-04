// Membuat varian WebP (srcset) untuk media yang belum punya, mis. media
// sebelum U3 atau gambar hasil AI (U3, design-system MASTER.md).
//
//   pnpm media:variants [--site <kode>] [--limit <n>] [--dry-run]
//
// Hanya JPEG/PNG/WebP yang lebih lebar dari 320 px dan variant_widths masih
// kosong. Aman diulang: media yang sudah punya varian dilewati. File varian
// ditulis dulu, baru dicatat, jadi gagal di tengah tidak meninggalkan catatan
// yang menunjuk file yang tidak ada.
import { parseArgs } from 'node:util'
import { createMediaStorageFromEnv, createRepositories, variantWidthsFor } from '@framework/core'
import { and, createDatabase, databaseUrlFromEnv, eq, inArray, media, sites, sql } from '@framework/db'
import { writeImageVariants } from '../server/utils/image-variants'

const USAGE = 'Pemakaian: pnpm media:variants [--site <kode>] [--limit <n>] [--dry-run]'

function fail(message: string): never {
  console.error(`[media] ${message}`)
  process.exit(1)
}

const { values } = (() => {
  try {
    return parseArgs({
      options: {
        site: { type: 'string' },
        limit: { type: 'string' },
        'dry-run': { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      strict: true,
    })
  } catch (error) {
    return fail(`${error instanceof Error ? error.message : String(error)}\n${USAGE}`)
  }
})()
if (values.help) {
  console.log(USAGE)
  process.exit(0)
}
const limit = values.limit ? Number(values.limit) : 10_000
if (!Number.isInteger(limit) || limit < 1) fail(`--limit harus bilangan bulat positif\n${USAGE}`)
const storage = createMediaStorageFromEnv(process.env)
if (!storage) fail('Storage media belum diatur (isi R2_* / MEDIA_R2_* atau MEDIA_DIR)')

const db = createDatabase({ connectionString: databaseUrlFromEnv(), max: 1, applicationName: 'media-variants' })
const { editor } = createRepositories(db)
try {
  const conditions = [
    sql`cardinality(${media.variantWidths}) = 0`,
    sql`${media.width} > 320`,
    inArray(media.mimeType, ['image/jpeg', 'image/png', 'image/webp']),
  ]
  if (values.site) {
    const [site] = await db.select({ id: sites.id }).from(sites).where(eq(sites.code, values.site)).limit(1)
    if (!site) fail(`site "${values.site}" tidak ada`)
    conditions.push(eq(media.siteId, site.id))
  }
  const rows = await db
    .select({ id: media.id, siteId: media.siteId, storageKey: media.storageKey, width: media.width })
    .from(media)
    .where(and(...conditions))
    .orderBy(media.createdAt)
    .limit(limit)

  let done = 0
  let missing = 0
  for (const row of rows) {
    const planned = variantWidthsFor(row.width)
    if (values['dry-run']) {
      console.log(`[media] ${row.storageKey}: akan dibuat ${planned.join(', ')} px`)
      continue
    }
    const bytes = await storage.read(row.storageKey)
    if (!bytes) {
      missing++
      console.warn(`[media] ${row.storageKey}: file asli tidak ada, dilewati`)
      continue
    }
    const widths = await writeImageVariants(storage, row.storageKey, bytes, row.width)
    if (widths.length > 0) {
      await editor.setMediaVariants(row.siteId, row.id, widths)
      done++
      console.log(`[media] ${row.storageKey}: ${widths.join(', ')} px`)
    }
  }
  console.log(`[media] selesai: ${done} media diberi varian, ${missing} file asli tidak ada, ${rows.length} diperiksa${values['dry-run'] ? ' (dry-run)' : ''}`)
} catch (error) {
  fail(error instanceof Error ? error.message : String(error))
} finally {
  await db.$client.end()
}
