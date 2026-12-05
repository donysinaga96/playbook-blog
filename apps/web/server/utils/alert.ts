// Notifikasi galat 5xx ke pemilik proyek (M5 5.5, usulan M5-E).
//
// Kanal opsional lewat env (kosong = nonaktif, aman di dev/CI):
//   - ALERT_TELEGRAM_BOT_TOKEN + ALERT_TELEGRAM_CHAT_ID  (Telegram Bot API)
//   - ALERT_WEBHOOK_URL                                  (webhook JSON umum: Slack/Discord/kustom)
//
// Deduplikasi per (site, path, status) dengan jeda ALERT_COOLDOWN_SEC (bawaan
// 300 detik) agar lonjakan galat tidak membanjiri kanal. Pengiriman selalu
// fire-and-forget dan tidak pernah memperlambat atau menggagalkan respons HTTP.
import { log } from './log'

export interface ServerErrorAlert {
  id?: string
  site?: string
  host?: string
  method: string
  path: string
  status: number
  error?: unknown
}

export interface AlertConfig {
  telegramBotToken?: string
  telegramChatId?: string
  webhookUrl?: string
  cooldownMs: number
}

interface ThrottleState {
  lastSentAt: number
  suppressed: number
}

const DEFAULT_COOLDOWN_SEC = 300
const MAX_KEYS = 500
const FETCH_TIMEOUT_MS = 5000

export function parseAlertConfig(env: Record<string, string | undefined> = process.env): AlertConfig {
  const token = env['ALERT_TELEGRAM_BOT_TOKEN']?.trim() || undefined
  const chatId = env['ALERT_TELEGRAM_CHAT_ID']?.trim() || undefined
  const webhookUrl = env['ALERT_WEBHOOK_URL']?.trim() || undefined
  const rawCooldown = env['ALERT_COOLDOWN_SEC']?.trim()
  const parsed = rawCooldown ? Number(rawCooldown) : DEFAULT_COOLDOWN_SEC
  const cooldownSec = Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_COOLDOWN_SEC
  return {
    telegramBotToken: token && chatId ? token : undefined,
    telegramChatId: token && chatId ? chatId : undefined,
    webhookUrl: webhookUrl && /^https?:\/\//i.test(webhookUrl) ? webhookUrl : undefined,
    cooldownMs: cooldownSec * 1000,
  }
}

export function isAlertEnabled(config: AlertConfig): boolean {
  return Boolean((config.telegramBotToken && config.telegramChatId) || config.webhookUrl)
}

function errorSummary(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`.slice(0, 300)
  if (typeof error === 'string') return error.slice(0, 300)
  return 'Internal Server Error'
}

export function formatAlertMessage(alert: ServerErrorAlert, suppressed = 0): string {
  const target = alert.site ?? alert.host ?? '(tanpa site)'
  const lines = [
    `[ERROR ${alert.status}] ${target}`,
    `${alert.method} ${alert.path}`,
    `Pesan: ${errorSummary(alert.error)}`,
  ]
  if (alert.id) lines.push(`Request ID: ${alert.id}`)
  if (suppressed > 0) lines.push(`(+${suppressed} kejadian serupa diredam selama jeda)`)
  return lines.join('\n')
}

export function createErrorNotifier(options: {
  getConfig?: () => AlertConfig
  fetchImpl?: typeof fetch
  now?: () => number
} = {}) {
  const getConfig = options.getConfig ?? (() => parseAlertConfig())
  const fetchImpl = options.fetchImpl ?? fetch
  const now = options.now ?? (() => Date.now())
  const states = new Map<string, ThrottleState>()

  async function notify(alert: ServerErrorAlert): Promise<boolean> {
    const config = getConfig()
    if (!isAlertEnabled(config)) return false

    const key = `${alert.site ?? alert.host ?? ''}|${alert.path}|${alert.status}`
    const currentTime = now()
    const prev = states.get(key)
    if (prev && currentTime - prev.lastSentAt < config.cooldownMs) {
      prev.suppressed += 1
      return false
    }

    const suppressed = prev?.suppressed ?? 0
    if (states.size >= MAX_KEYS && !states.has(key)) {
      const oldestKey = states.keys().next().value
      if (oldestKey !== undefined) states.delete(oldestKey)
    }
    states.set(key, { lastSentAt: currentTime, suppressed: 0 })

    const text = formatAlertMessage(alert, suppressed)
    const tasks: Promise<void>[] = []

    if (config.telegramBotToken && config.telegramChatId) {
      const url = `https://api.telegram.org/bot${encodeURIComponent(config.telegramBotToken)}/sendMessage`
      tasks.push(postJson(fetchImpl, url, { chat_id: config.telegramChatId, text }, 'telegram'))
    }
    if (config.webhookUrl) {
      tasks.push(postJson(fetchImpl, config.webhookUrl, {
        text,
        content: text,
        event: {
          status: alert.status,
          site: alert.site,
          host: alert.host,
          method: alert.method,
          path: alert.path,
          id: alert.id,
          suppressed,
        },
      }, 'webhook'))
    }

    await Promise.all(tasks)
    return true
  }

  return { notify, _states: states }
}

async function postJson(fetchImpl: typeof fetch, url: string, body: unknown, channel: string): Promise<void> {
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      log('warn', 'alert_failed', { channel, status: res.status })
    }
  } catch (error) {
    log('warn', 'alert_failed', { channel, error })
  }
}

const defaultNotifier = createErrorNotifier()

/** Kirim notifikasi 5xx tanpa memblokir respons HTTP. */
export function notifyServerError(alert: ServerErrorAlert): void {
  void defaultNotifier.notify(alert)
}
