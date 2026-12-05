import { describe, expect, it } from 'vitest'
import { AGENT_TOKEN_MIN, adminReviewUrl, checkAgentToken } from './agent-api'

const TOKEN = 'a'.repeat(AGENT_TOKEN_MIN) + 'Z9'

describe('checkAgentToken', () => {
  it('env kosong atau terlalu pendek = nonaktif (503), apa pun header-nya', () => {
    expect(checkAgentToken(`Bearer ${TOKEN}`, undefined)).toBe('disabled')
    expect(checkAgentToken(`Bearer ${TOKEN}`, '')).toBe('disabled')
    expect(checkAgentToken('Bearer pendek', 'pendek')).toBe('disabled')
  })

  it('token benar lolos (skema Bearer tidak peka huruf besar)', () => {
    expect(checkAgentToken(`Bearer ${TOKEN}`, TOKEN)).toBe('ok')
    expect(checkAgentToken(`bearer ${TOKEN}`, `  ${TOKEN}  `)).toBe('ok')
  })

  it.each([
    ['tanpa header', undefined],
    ['header kosong', ''],
    ['skema lain', `Basic ${TOKEN}`],
    ['token salah', `Bearer ${'b'.repeat(AGENT_TOKEN_MIN)}Z9`],
    ['token lebih pendek', `Bearer ${TOKEN.slice(0, -1)}`],
    ['token lebih panjang', `Bearer ${TOKEN}x`],
    ['dua token', `Bearer ${TOKEN} ${TOKEN}`],
  ])('%s = 401', (_label, header) => {
    expect(checkAgentToken(header, TOKEN)).toBe('unauthorized')
  })
})

describe('adminReviewUrl', () => {
  it('path antrian per site; URL https bila host admin diketahui', () => {
    expect(adminReviewUrl('admin.contoh.id', 'kode-site', 'abc')).toEqual({ path: '/admin/kode-site/queue/abc', url: 'https://admin.contoh.id/admin/kode-site/queue/abc' })
    expect(adminReviewUrl(null, 'kode-site', 'abc')).toEqual({ path: '/admin/kode-site/queue/abc', url: null })
  })
})
