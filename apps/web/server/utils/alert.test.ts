import { describe, expect, it, vi } from 'vitest'
import { createErrorNotifier, formatAlertMessage, isAlertEnabled, parseAlertConfig } from './alert'

describe('error alert (M5 5.5)', () => {
  it('nonaktif bila env kosong atau tidak lengkap', () => {
    expect(isAlertEnabled(parseAlertConfig({}))).toBe(false)
    expect(isAlertEnabled(parseAlertConfig({ ALERT_TELEGRAM_BOT_TOKEN: 'tok' }))).toBe(false)
    expect(isAlertEnabled(parseAlertConfig({ ALERT_WEBHOOK_URL: 'ftp://invalid' }))).toBe(false)
  })

  it('mengirim ke Telegram dan webhook saat keduanya dikonfigurasi', async () => {
    const calls: Array<{ url: string, body: Record<string, unknown> }> = []
    const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), body: JSON.parse(String(init?.body)) as Record<string, unknown> })
      return new Response('ok', { status: 200 })
    }) as unknown as typeof fetch

    const notifier = createErrorNotifier({
      getConfig: () => parseAlertConfig({
        ALERT_TELEGRAM_BOT_TOKEN: '123:abc',
        ALERT_TELEGRAM_CHAT_ID: '999',
        ALERT_WEBHOOK_URL: 'https://hooks.example.test/alert',
        ALERT_COOLDOWN_SEC: '60',
      }),
      fetchImpl,
      now: () => 1_000_000,
    })

    const sent = await notifier.notify({
      id: 'req-1',
      site: 'kabar-tekno',
      method: 'GET',
      path: '/artikel',
      status: 500,
      error: new Error('DB putus'),
    })

    expect(sent).toBe(true)
    expect(calls).toHaveLength(2)
    expect(calls[0]?.url).toContain('api.telegram.org/bot123%3Aabc/sendMessage')
    expect(calls[0]?.body['chat_id']).toBe('999')
    expect(String(calls[0]?.body['text'])).toContain('[ERROR 500] kabar-tekno')
    expect(calls[1]?.url).toBe('https://hooks.example.test/alert')
    expect(String(calls[1]?.body['text'])).toContain('DB putus')
  })

  it('meredam galat berulang selama cooldown dan melaporkan jumlah yang diredam sesudahnya', async () => {
    let clock = 10_000
    const texts: string[] = []
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const payload = JSON.parse(String(init?.body)) as { text: string }
      texts.push(payload.text)
      return new Response('ok', { status: 200 })
    }) as unknown as typeof fetch

    const notifier = createErrorNotifier({
      getConfig: () => parseAlertConfig({ ALERT_WEBHOOK_URL: 'https://hooks.example.test/a', ALERT_COOLDOWN_SEC: '300' }),
      fetchImpl,
      now: () => clock,
    })

    const sample = { site: 'kabar-tekno', method: 'GET', path: '/x', status: 500, error: new Error('boom') }
    expect(await notifier.notify(sample)).toBe(true)
    clock += 10_000
    expect(await notifier.notify(sample)).toBe(false)
    clock += 10_000
    expect(await notifier.notify(sample)).toBe(false)
    clock += 300_000
    expect(await notifier.notify(sample)).toBe(true)

    expect(texts).toHaveLength(2)
    expect(texts[1]).toContain('(+2 kejadian serupa diredam selama jeda)')
  })

  it('tidak melempar saat fetch gagal atau jaringan putus', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error('network down')
    }) as unknown as typeof fetch

    const notifier = createErrorNotifier({
      getConfig: () => parseAlertConfig({ ALERT_WEBHOOK_URL: 'https://hooks.example.test/a' }),
      fetchImpl,
    })

    await expect(notifier.notify({ method: 'GET', path: '/err', status: 502 })).resolves.toBe(true)
  })

  it('format pesan tidak memuat karakter tak terduga dan menyertakan request id', () => {
    const msg = formatAlertMessage({ id: 'abc-123', host: 'tekno.localhost', method: 'POST', path: '/api/x', status: 503 })
    expect(msg).toContain('[ERROR 503] tekno.localhost')
    expect(msg).toContain('Request ID: abc-123')
  })
})
