// Spec agent per site (scripts/sites/<kode>/agent-spec.json, di-bundle lewat
// nitro.serverAssets di nuxt.config.ts). Site tanpa file = null: prompt hanya
// memakai aturan umum. useStorage = auto-import Nitro (nitropack bukan
// dependensi langsung aplikasi ini).
import { SITE_AGENT_SPEC_FILE, parseSiteAgentSpec, type SiteAgentSpec } from '@framework/core'

export async function loadSiteAgentSpec(siteCode: string): Promise<SiteAgentSpec | null> {
  const raw: unknown = await useStorage('assets:sites').getItem(`${siteCode}:${SITE_AGENT_SPEC_FILE}`)
  if (raw === null || raw === undefined) return null
  // Driver aset bisa mengembalikan objek (sudah di-parse), string, atau bytes.
  const value = typeof raw === 'string' ? JSON.parse(raw)
    : raw instanceof Uint8Array ? JSON.parse(new TextDecoder().decode(raw))
      : raw
  return parseSiteAgentSpec(value, siteCode)
}
