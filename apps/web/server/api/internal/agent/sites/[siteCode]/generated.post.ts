// POST /api/internal/agent/sites/:siteCode/generated
//   { externalId, payload, agentNote?, dryRun? }
// Hasil AI dari workflow agent (otomasi n8n) -> Antrian terbit
// (generated_articles, READY_TO_PUBLISH, source N8N). Tidak pernah terbit
// tanpa approve admin (ADR-010).
//   201 = baru masuk antrian
//   200 = externalId sudah pernah dikirim (duplicate: true) atau dryRun lolos
//   409 = payload.slug sudah dipakai artikel
//   422 = payload tidak valid (data.issues per field, diawali "payload.")
import { readBody, setResponseStatus } from 'nuxt/server'
import { adminReviewUrl } from '../../../../../utils/agent-api'
import { adminHostFor, defineAgentSiteHandler } from '../../../../../utils/agent-handler'
import { useRepositories } from '../../../../../utils/database'
import { useMediaStorage } from '../../../../../utils/media'

export default defineAgentSiteHandler(async ({ event, site }) => {
  const body = ((await readBody(event)) ?? {}) as { externalId?: unknown; payload?: unknown; agentNote?: unknown; dryRun?: unknown }
  const repos = useRepositories()
  const result = await repos.generated.ingestFromAgent(site.id, {
    externalId: typeof body.externalId === 'string' ? body.externalId : '',
    payload: body.payload,
    agentNote: body.agentNote as string | null | undefined,
    dryRun: body.dryRun === true,
  }, useMediaStorage())

  if (!result.record) return { ok: true, dryRun: true, warnings: result.warnings }
  const { record } = result
  const host = await adminHostFor(async () => (await repos.generated.agentContext(site.id)).primaryDomain)
  const review = adminReviewUrl(host, site.code, record.id)
  setResponseStatus(event, result.duplicate ? 200 : 201)
  return {
    id: record.id,
    externalId: record.externalId,
    status: record.status,
    duplicate: result.duplicate,
    warnings: result.warnings,
    adminReviewPath: review.path,
    adminReviewUrl: review.url,
  }
})
