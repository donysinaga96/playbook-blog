#!/usr/bin/env node
// Menyiapkan file impor n8n dari n8n/workflows/*.json + env (.env VPS).
// Dipanggil bin/n8n-import lewat `bin/tools n8n:render <jenis>`; hasil ke stdout.
//
//   node n8n/render.mjs workflows    array workflow, node Config berisi nilai env
//   node n8n/render.mjs credentials  array credential (data polos; n8n
//                                    mengenkripsinya saat impor). Nilai kosong
//                                    = BELUM-DIATUR (workflow tetap bisa di-publish).
//
// Env (semua opsional kecuali N8N_SITE_CODES untuk pipeline yang berguna):
//   N8N_SITE_CODES          kode site dipisah koma (bergiliran per run)
//   N8N_AUTHOR_SLUG         slug penulis ACTIVE untuk byline
//   N8N_TELEGRAM_CHAT_ID    chat notifikasi (bawaan ALERT_TELEGRAM_CHAT_ID)
//   N8N_GEMINI_MODEL        model semua tahap (bawaan gemini-flash-latest)
//   N8N_GEMINI_MODEL_WRITER model khusus penulis dan pemeriksa fakta
//   N8N_IMAGE_ENABLED       false = tanpa pencarian gambar Wikimedia
//   N8N_PLAYBOOK_API_URL, N8N_GEMINI_BASE_URL, N8N_COMMONS_API_URL,
//   N8N_TELEGRAM_BASE_URL   (uji lokal: arahkan ke mock-services.mjs)
//   Credential: AGENT_API_TOKEN, N8N_GEMINI_API_KEY,
//               N8N_TELEGRAM_BOT_TOKEN (bawaan ALERT_TELEGRAM_BOT_TOKEN)
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { OVERRIDES_LINE, WORKFLOW_FILES } from './build.mjs'
import { IDS } from './src/workflows.mjs'

const val = (env, name, fallback) => String(env[name] ?? '').trim() || (fallback ? String(env[fallback] ?? '').trim() : '')

/** Nilai Config dari env; hanya kunci yang diisi. */
export function overridesFromEnv(env) {
  const o = {}
  const sites = val(env, 'N8N_SITE_CODES').split(',').map((s) => s.trim()).filter(Boolean)
  if (sites.length) o.siteCodes = sites
  const set = (key, value) => { if (value) o[key] = value }
  set('authorSlug', val(env, 'N8N_AUTHOR_SLUG'))
  set('telegramChatId', val(env, 'N8N_TELEGRAM_CHAT_ID', 'ALERT_TELEGRAM_CHAT_ID'))
  set('apiUrl', val(env, 'N8N_PLAYBOOK_API_URL'))
  set('geminiBaseUrl', val(env, 'N8N_GEMINI_BASE_URL'))
  const model = val(env, 'N8N_GEMINI_MODEL')
  const writer = val(env, 'N8N_GEMINI_MODEL_WRITER')
  if (model || writer) {
    o.models = {}
    if (model) Object.assign(o.models, { research: model, writer: model, checker: model, editor: model })
    if (writer) Object.assign(o.models, { writer, checker: writer })
  }
  const image = {}
  if (val(env, 'N8N_IMAGE_ENABLED') === 'false') image.enabled = false
  if (val(env, 'N8N_COMMONS_API_URL')) image.commonsApiUrl = val(env, 'N8N_COMMONS_API_URL')
  if (Object.keys(image).length) o.image = image
  return o
}

export async function renderWorkflows(env) {
  const line = `const OVERRIDES = ${JSON.stringify(overridesFromEnv(env))}`
  const out = []
  for (const file of Object.keys(WORKFLOW_FILES)) {
    const wf = JSON.parse(await readFile(new URL(`./workflows/${file}`, import.meta.url), 'utf8'))
    for (const node of wf.nodes) {
      if (typeof node.parameters?.jsCode === 'string') node.parameters.jsCode = node.parameters.jsCode.replace(OVERRIDES_LINE, line)
    }
    out.push(wf)
  }
  return out
}

/** Nilai credential yang belum diisi: credential tetap dibuat agar workflow bisa di-publish. */
export const UNSET = 'BELUM-DIATUR'

/**
 * Ketiga credential selalu dibuat (n8n menolak publish workflow yang
 * merujuk credential yang tidak ada). Nilai kosong = UNSET + peringatan;
 * isi .env lalu impor ulang untuk memperbaruinya (id tetap).
 */
export function renderCredentials(env) {
  const skipped = []
  const value = (name, fallback, label) => {
    const v = val(env, name, fallback)
    if (!v) skipped.push(`${label} (${name})`)
    return v || UNSET
  }
  const token = value('AGENT_API_TOKEN', null, 'Playbook Agent API')
  const gemini = value('N8N_GEMINI_API_KEY', null, 'Gemini API')
  const bot = value('N8N_TELEGRAM_BOT_TOKEN', 'ALERT_TELEGRAM_BOT_TOKEN', 'Telegram Playbook')
  const credentials = [
    { id: IDS.credAgentApi, name: 'Playbook Agent API', type: 'httpHeaderAuth', data: { name: 'Authorization', value: `Bearer ${token}` } },
    { id: IDS.credGemini, name: 'Gemini API', type: 'httpHeaderAuth', data: { name: 'x-goog-api-key', value: gemini } },
    { id: IDS.credTelegram, name: 'Telegram Playbook', type: 'telegramApi', data: { accessToken: bot, ...(val(env, 'N8N_TELEGRAM_BASE_URL') ? { baseUrl: val(env, 'N8N_TELEGRAM_BASE_URL') } : {}) } },
  ]
  return { credentials, skipped }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kind = process.argv[2]
  if (kind === 'workflows') {
    process.stdout.write(`${JSON.stringify(await renderWorkflows(process.env))}\n`)
  } else if (kind === 'credentials') {
    const { credentials, skipped } = renderCredentials(process.env)
    for (const s of skipped) console.error(`[n8n] credential belum diisi (${UNSET}): ${s}`)
    process.stdout.write(`${JSON.stringify(credentials)}\n`)
  } else {
    console.error('pemakaian: node n8n/render.mjs workflows|credentials')
    process.exit(1)
  }
}
