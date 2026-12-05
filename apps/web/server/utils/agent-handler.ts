// Pembungkus route API internal agent per site:
//   /api/internal/agent/sites/:siteCode/...
// Urutan: Cache-Control no-store -> token (503/401, agent-api.ts) -> site
// ACTIVE berdasarkan kode (404) -> handler. Galat editor dipetakan ke HTTP
// sama dengan API admin (404/409/422 + issues).
import type { SiteInfo } from '@framework/core'
import { createError, defineEventHandler, getRouterParam, type RequestEvent } from 'nuxt/server'
import { useAdminConfig } from './admin'
import { toHttpError } from './admin-api'
import { checkAgentToken } from './agent-api'
import { useRepositories } from './database'
import { useSiteMode } from './site-mode'

export interface AgentSiteContext {
  event: RequestEvent
  site: SiteInfo
}

const SITE_CODE = /^[a-z0-9][a-z0-9-]{0,62}$/

export function defineAgentSiteHandler<T>(handler: (ctx: AgentSiteContext) => Promise<T>) {
  return defineEventHandler(async (event) => {
    event.res.headers.set('cache-control', 'no-store')
    const auth = checkAgentToken(event.req.headers.get('authorization'), process.env['AGENT_API_TOKEN'])
    if (auth === 'disabled') throw createError({ statusCode: 503, statusMessage: 'Agent API belum diaktifkan' })
    if (auth === 'unauthorized') throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

    const code = getRouterParam(event, 'siteCode') ?? ''
    const mode = useSiteMode()
    const site = SITE_CODE.test(code) && (mode.mode === 'multi' || mode.siteCode === code)
      ? await useRepositories().sites.findByCode(code)
      : null
    if (!site) throw createError({ statusCode: 404, statusMessage: 'Site tidak ditemukan' })
    try {
      return await handler({ event, site })
    } catch (error) {
      throw toHttpError(error)
    }
  })
}

/** Host layar admin untuk tautan review: ADMIN_HOST (multi) atau domain primary site (single, dimuat bila perlu). */
export async function adminHostFor(primaryDomain: () => Promise<string | null>): Promise<string | null> {
  const admin = useAdminConfig()
  if (!admin.enabled) return null
  return admin.mode === 'multi' ? admin.host : primaryDomain()
}
