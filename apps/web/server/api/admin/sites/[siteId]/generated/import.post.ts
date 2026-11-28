// POST { text, source: CHAT|CLAUDE_CODE, author?, dryRun? }: jawaban Claude yang
// ditempel admin -> hasil AI di Antrian terbit (tetap butuh approve).
// Galat pemeriksaan dikembalikan sebagai ok: false + prompt perbaikan (200),
// bukan 422, karena itu hasil yang wajar untuk ditampilkan di layar.
import { readBody } from 'nuxt/server'
import { defineAdminSiteHandler } from '../../../../../utils/admin-api'
import { useRepositories } from '../../../../../utils/database'
import { useMediaStorage } from '../../../../../utils/media'

export default defineAdminSiteHandler(async ({ site, event }) => {
  const body = ((await readBody(event)) ?? {}) as { text?: unknown; source?: unknown; author?: unknown; dryRun?: unknown }
  return useRepositories().generated.importAnswer(site.id, {
    text: typeof body.text === 'string' ? body.text : (undefined as never),
    source: body.source as never,
    author: typeof body.author === 'string' ? body.author : null,
    dryRun: body.dryRun === true,
  }, useMediaStorage())
})
