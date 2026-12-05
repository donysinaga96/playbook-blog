// GET /api/internal/agent/sites/:siteCode/context  -  bekal awal workflow
// agent (otomasi n8n): kategori/penulis ACTIVE, tag, judul dan slug terbaru,
// alasan penolakan, spec agent site, dan specBlocker. specBlocker bukan null
// = spec site basi atau site belum siap: workflow berhenti.
//
// `writing` berisi aturan menulis yang sama dengan jalur manual (brief.ts):
// aturan umum, arahan redaksi site, dan JSON Schema jawaban. Workflow tidak
// menyalin aturan ini, jadi selalu ikut versi aplikasi yang terpasang.
import { briefAnswerJsonSchema, briefBlocker, GENERAL_RULES, siteGuidanceText, type SiteAgentSpec } from '@framework/core'
import { defineAgentSiteHandler } from '../../../../../utils/agent-handler'
import { useRepositories } from '../../../../../utils/database'
import { loadSiteAgentSpec } from '../../../../../utils/site-spec'

/** Nama format jawaban di arahan redaksi (siteGuidanceText). */
const ANSWER_FORMAT = 'skema jawaban JSON'

export default defineAgentSiteHandler(async ({ site }) => {
  const ctx = await useRepositories().generated.agentContext(site.id)
  // Spec rusak (JSON salah, milik site lain) juga menghentikan workflow, bukan 500.
  let spec: SiteAgentSpec | null = null
  let specBlocker: string | null
  try {
    spec = await loadSiteAgentSpec(site.code)
    specBlocker = briefBlocker({ ...ctx, spec })
  } catch (error) {
    specBlocker = (error as Error).message
  }
  const slugs = ctx.categories.map((c) => c.slug)
  if (!specBlocker && !slugs.length) specBlocker = `Site ${site.code} belum punya kategori aktif`
  return {
    site: { code: site.code, name: site.name, primaryDomain: ctx.primaryDomain },
    categories: ctx.categories,
    authors: ctx.authors,
    tags: ctx.tags,
    recentTitles: ctx.recentTitles,
    recentSlugs: ctx.recentSlugs,
    rejections: ctx.rejections,
    spec,
    specBlocker,
    writing: specBlocker
      ? null
      : {
          generalRules: GENERAL_RULES,
          siteGuidance: siteGuidanceText(spec, ANSWER_FORMAT),
          answerSchema: briefAnswerJsonSchema(slugs as [string, ...string[]]),
        },
  }
})
