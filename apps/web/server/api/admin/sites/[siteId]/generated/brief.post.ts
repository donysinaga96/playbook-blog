// POST { topic?, category? }: prompt lengkap untuk disalin ke Claude Chat atau
// Claude Code (jalur cadangan tanpa Claude API, docs/usulan-agent-cadangan.md).
import { briefBlocker, buildChatPrompt, invalid } from '@framework/core'
import { readBody } from 'nuxt/server'
import { defineAdminSiteHandler } from '../../../../../utils/admin-api'
import { useRepositories } from '../../../../../utils/database'
import { loadSiteAgentSpec } from '../../../../../utils/site-spec'

const TOPIC_MAX = 2_000

export default defineAdminSiteHandler(async ({ site, event }) => {
  const body = ((await readBody(event)) ?? {}) as { topic?: unknown; category?: unknown }
  const topic = typeof body.topic === 'string' ? body.topic.trim() : ''
  const category = typeof body.category === 'string' && body.category ? body.category : null
  if (topic.length > TOPIC_MAX) throw invalid([{ field: 'topic', message: `Maksimal ${TOPIC_MAX} karakter` }])
  // Arahan redaksi site (spec agent) + data site; spec basi = berhenti (stopRule spec).
  const ctx = { ...(await useRepositories().generated.briefContext(site.id)), spec: await loadSiteAgentSpec(site.code) }
  if (category && !ctx.categories.some((c) => c.slug === category)) throw invalid([{ field: 'category', message: 'kategori tidak aktif di site ini' }])
  if (!ctx.categories.length) throw invalid([{ field: 'category', message: 'site belum punya kategori aktif' }])
  const blocker = briefBlocker(ctx)
  if (blocker) throw invalid([{ field: 'category', message: blocker }])
  return { prompt: buildChatPrompt(ctx, { topic, category, now: new Date() }) }
})
