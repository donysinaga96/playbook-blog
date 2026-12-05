// Autentikasi API internal agent (/api/internal/agent/*, otomasi n8n;
// docs/otomasi-n8n/arsitektur-dan-desain.md bagian 4). Pertahanan berlapis:
//  1. Caddy memblokir /api/internal/* dari internet (404), jadi hanya
//     jaringan compose (mis. container n8n) yang bisa memanggilnya.
//  2. Header `Authorization: Bearer <AGENT_API_TOKEN>` wajib. Env kosong =
//     fitur nonaktif (503), tidak pernah terbuka tanpa token.
// Modul ini tanpa import Nuxt agar bisa diuji langsung (agent-api.test.ts).
import { createHash, timingSafeEqual } from 'node:crypto'

/** Token minimal ini agar tidak bisa ditebak; lebih pendek = dianggap belum diatur. */
export const AGENT_TOKEN_MIN = 32

export type AgentAuthResult = 'ok' | 'disabled' | 'unauthorized'

/**
 * Bandingkan header Authorization dengan token dari env. Kedua sisi di-hash
 * dulu (SHA-256) agar timingSafeEqual selalu membandingkan panjang yang sama
 * dan panjang token tidak bocor lewat waktu respons.
 */
export function checkAgentToken(authorization: string | null | undefined, configured: string | undefined): AgentAuthResult {
  const expected = configured?.trim() ?? ''
  if (expected.length < AGENT_TOKEN_MIN) return 'disabled'
  const match = /^Bearer\s+(\S+)\s*$/i.exec(authorization ?? '')
  if (!match?.[1]) return 'unauthorized'
  const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest()
  return timingSafeEqual(digest(match[1]), digest(expected)) ? 'ok' : 'unauthorized'
}

/**
 * URL layar review hasil AI di admin. Mode multi: di ADMIN_HOST; mode single:
 * di domain primary site. null bila host admin tidak diketahui.
 */
export function adminReviewUrl(adminHost: string | null, siteCode: string, generatedId: string): { path: string; url: string | null } {
  const path = `/admin/${encodeURIComponent(siteCode)}/queue/${encodeURIComponent(generatedId)}`
  return { path, url: adminHost ? `https://${adminHost}${path}` : null }
}
