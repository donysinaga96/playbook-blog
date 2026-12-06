// Pencatat token dan perkiraan biaya per run, dari `usage` setiap respons API.
// Angkanya perkiraan dengan harga daftar; tagihan resmi ada di Claude Console
// (Usage/Cost). Harga bisa berubah: cek https://platform.claude.com/docs/en/about-claude/pricing
// lalu perbarui PRICES di bawah. Menu Agent AI nanti menyimpan harga sebagai
// konfigurasi, bukan di kode.
import type Anthropic from '@anthropic-ai/sdk'

type Message = Anthropic.Beta.BetaMessage

// USD per 1 juta token (harga daftar, 1 Des 2026).
// Tulis cache: 1,25x input (5 menit) atau 2x input (1 jam).
const PRICES: Record<string, { input: number, output: number, cacheRead: number }> = {
  'claude-fable-5-2': { input: 8, output: 40, cacheRead: 0.2 },
  'claude-opus-5-5': { input: 4, output: 20, cacheRead: 0.2 },
  'claude-opus-5': { input: 5, output: 25, cacheRead: 0.5 },
  'claude-opus-4-8': { input: 5, output: 25, cacheRead: 0.5 },
  'claude-sonnet-5-5': { input: 2, output: 10, cacheRead: 0.1 },
  'claude-sonnet-5': { input: 2, output: 10, cacheRead: 0.2 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5, cacheRead: 0.01 },
}
const WEB_SEARCH_USD = 10 / 1_000 // per pencarian; web fetch tidak ditagih terpisah

interface Tokens { input: number, output: number, cacheWrite5m: number, cacheWrite1h: number, cacheRead: number }

export interface RunUsage {
  requests: number
  webSearches: number
  webFetches: number
  byModel: Map<string, Tokens>
}

export function newRunUsage(): RunUsage {
  return { requests: 0, webSearches: 0, webFetches: 0, byModel: new Map() }
}

interface UsageLike {
  input_tokens: number | null
  output_tokens: number
  cache_creation_input_tokens: number | null
  cache_read_input_tokens: number | null
  cache_creation: { ephemeral_5m_input_tokens: number, ephemeral_1h_input_tokens: number } | null
}

function add(run: RunUsage, model: string, u: UsageLike): void {
  const t = run.byModel.get(model) ?? { input: 0, output: 0, cacheWrite5m: 0, cacheWrite1h: 0, cacheRead: 0 }
  t.input += u.input_tokens ?? 0
  t.output += u.output_tokens
  t.cacheRead += u.cache_read_input_tokens ?? 0
  const write1h = u.cache_creation?.ephemeral_1h_input_tokens ?? 0
  t.cacheWrite1h += write1h
  t.cacheWrite5m += (u.cache_creation_input_tokens ?? 0) - write1h
  run.byModel.set(model, t)
}

// Satu respons API = satu iterasi tool runner. Bila ada model cadangan yang
// ikut bekerja (refusal fallback), token tiap model ada di usage.iterations.
export function recordMessage(run: RunUsage, message: Message): void {
  const u = message.usage
  run.requests += 1
  run.webSearches += u.server_tool_use?.web_search_requests ?? 0
  run.webFetches += u.server_tool_use?.web_fetch_requests ?? 0
  const perModel = (u.iterations ?? []).filter((i) => i.type === 'message' || i.type === 'fallback_message')
  if (perModel.length && (u.iterations ?? []).some((i) => i.type === 'fallback_message')) {
    for (const i of perModel) add(run, i.model ?? message.model, i)
  } else {
    add(run, message.model, u)
  }
}

function costOf(model: string, t: Tokens): number | null {
  const p = PRICES[model]
  if (!p) return null
  return (t.input * p.input + t.cacheWrite5m * p.input * 1.25 + t.cacheWrite1h * p.input * 2
    + t.cacheRead * p.cacheRead + t.output * p.output) / 1_000_000
}

/** Total perkiraan USD, atau null bila ada model yang harganya belum tercatat. */
export function estimateUsd(run: RunUsage): number | null {
  let total = run.webSearches * WEB_SEARCH_USD
  for (const [model, t] of run.byModel) {
    const c = costOf(model, t)
    if (c === null) return null
    total += c
  }
  return total
}

const n = (x: number) => x.toLocaleString('id-ID')
const usd = (x: number) => `$${x.toFixed(4)}`

export function formatRunUsage(run: RunUsage): string {
  const lines = [`pemakaian (${run.requests} panggilan API, ${run.webSearches} web search, ${run.webFetches} web fetch):`]
  for (const [model, t] of run.byModel) {
    const c = costOf(model, t)
    lines.push(`  ${model}: input ${n(t.input)}, output ${n(t.output)}, cache baca ${n(t.cacheRead)}, cache tulis ${n(t.cacheWrite5m + t.cacheWrite1h)} token`
      + ` -> ${c === null ? 'harga belum tercatat di src/usage.ts' : usd(c)}`)
  }
  if (run.webSearches) lines.push(`  web search: ${usd(run.webSearches * WEB_SEARCH_USD)}`)
  const total = estimateUsd(run)
  lines.push(`  perkiraan biaya run: ${total === null ? 'tidak diketahui' : usd(total)} (harga daftar; tagihan resmi di Claude Console)`)
  return lines.join('\n')
}
