// Ekspor aset maskot dari master SVG berlapis (ADR-016, FINAL-DESIGN-SPEC §9.5).
// Murni: teks masuk, teks keluar, tanpa dependensi, jadi bisa dites dan dipakai
// skrip CLI (mascot-export.ts). Master "lembar ekspresi" berisi satu panel per
// state; tiap panel = badan + kepala (di <defs>, dipakai bersama) + grup wajah
// dan tangan khas state. Ekspor menyalin hanya yang dipakai satu state, tanpa
// latar panel dan tanpa label, dengan viewBox 512 yang identik antar-state.
import { gzipSync } from 'node:zlib'

/** State web yang diekspor (FINAL-DESIGN-SPEC §9.4). */
export const EXPORT_STATES = ['welcoming', 'teaching', 'serious', 'confused', 'surprised', 'celebrating', 'idle'] as const
export type ExportState = (typeof EXPORT_STATES)[number]

/** Awalan id master bawaan: <awalan>-st-<state> (bisa diganti per site lewat export.json). */
export const MASCOT_ID_PREFIX = 'a'
/** Versi nama berkas; naikkan bila gambar berubah (cache media 24 jam tanpa immutable). */
export const ASSET_VERSION = 'v1'
export const BUST_VIEWBOX = '0 0 512 512'
/** Anggaran D1.3: paling besar 8 KB gzip per bust. */
export const MAX_BUST_GZIP_BYTES = 8 * 1024

export interface Sheet {
  /** Elemen tingkat atas di <defs>: id -> markup. */
  defs: Map<string, string>
  /** Isi panel per state (di dalam klip panel), tanpa latar dan label. */
  states: Map<string, string>
}

/** Mengurai lembar ekspresi menurut indentasi master (defs 4 spasi, panel 2 spasi). */
export function parseSheet(svg: string, prefix = MASCOT_ID_PREFIX): Sheet {
  const lines = svg.split('\n')
  const defsStart = lines.findIndex((line) => line.trim() === '<defs>')
  const defsEnd = lines.findIndex((line) => line.trim() === '</defs>')
  if (defsStart < 0 || defsEnd < defsStart) throw new Error('lembar tidak punya <defs>')

  const defs = new Map<string, string>()
  for (let i = defsStart + 1; i < defsEnd; i++) {
    const line = lines[i] ?? ''
    const open = /^ {4}<(g|clipPath)\b[^>]*\bid="([^"]+)"/.exec(line)
    if (!open) continue
    const [, tag, id] = open as unknown as [string, string, string]
    const block = [line]
    // Satu baris penuh (mis. clipPath tunggal) atau sampai penutup berindentasi sama.
    if (!line.trimEnd().endsWith(`</${tag}>`)) {
      for (i++; i < defsEnd; i++) {
        block.push(lines[i] ?? '')
        if ((lines[i] ?? '').startsWith(`    </${tag}>`)) break
      }
    }
    defs.set(id, block.join('\n'))
  }

  const states = new Map<string, string>()
  for (let i = defsEnd + 1; i < lines.length; i++) {
    const open = new RegExp(`^ {2}<g id="${prefix}-st-([a-z]+)"`).exec(lines[i] ?? '')
    if (!open) continue
    const state = open[1] as string
    const clip = lines.findIndex((line, index) => index > i && line.includes('<g clip-path="url(#' + prefix + '-klip-panel)">'))
    const end = lines.findIndex((line, index) => index > clip && line.startsWith('    </g></g>'))
    if (clip < 0 || end < 0) throw new Error(`panel ${state} tidak berbentuk dikenal`)
    states.set(state, lines.slice(clip + 1, end).join('\n'))
  }
  return { defs, states }
}

const REFERENCE = /(?:xlink:href="#|href="#|url\(#)([A-Za-z0-9_-]+)/g

function referencedIds(markup: string): string[] {
  return [...markup.matchAll(REFERENCE)].map((match) => match[1] as string)
}

/** SVG mandiri untuk satu state: <defs> hanya yang dipakai, lalu isi panel. */
export function buildBust(sheet: Sheet, state: string, prefix = MASCOT_ID_PREFIX): string {
  const body = sheet.states.get(state)
  if (body === undefined) throw new Error(`state tidak ada di lembar: ${state}`)
  const panelClip = `${prefix}-klip-panel`
  const used = new Set<string>()
  const queue = referencedIds(body)
  while (queue.length > 0) {
    const id = queue.pop() as string
    if (used.has(id) || id === panelClip) continue
    const def = sheet.defs.get(id)
    if (def === undefined) continue
    used.add(id)
    queue.push(...referencedIds(def))
  }
  // Urutan asli lembar dipertahankan agar hasil deterministik.
  const defs = [...sheet.defs].filter(([id]) => used.has(id)).map(([, markup]) => markup)
  // Isi panel berindentasi 6 spasi; turunkan ke 4 spasi di bawah <svg>.
  const content = body.split('\n').map((line) => line.replace(/^ {2}/, '')).join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${BUST_VIEWBOX}" width="512" height="512">`,
    '  <defs>',
    ...defs,
    '  </defs>',
    '  <g>',
    content,
    '  </g>',
    '</svg>',
    '',
  ].join('\n')
}

export function gzipSize(text: string): number {
  return gzipSync(Buffer.from(text), { level: 9 }).length
}

/** Pelanggaran aturan ekspor (kosong = lolos): ADR-016 butir 5, D1.3, §9.5. */
export function checkBust(svg: string): string[] {
  const problems: string[] = []
  if (!svg.includes(`viewBox="${BUST_VIEWBOX}"`)) problems.push('viewBox bukan 0 0 512 512')
  for (const [pattern, label] of [
    [/<text\b/, '<text>'],
    [/<script\b/i, '<script>'],
    [/<filter\b/, '<filter>'],
    [/Gradient\b/, 'gradien'],
    [/<image\b/, '<image>'],
    [/<foreignObject\b/, '<foreignObject>'],
    [/\son[a-z]+=/i, 'atribut event'],
    [/<rect\b[^>]*\bwidth="(?:300|1600)"/, 'latar panel/lembar'],
    [/<rect\b[^>]*fill="#f4efe4"/, 'latar panel'],
    [/<!--/, 'komentar'],
  ] as const) {
    if (pattern.test(svg)) problems.push(`memuat ${label}`)
  }
  // Setiap rujukan #id harus ada di berkas (tidak menggantung ke lembar master).
  const ids = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]))
  for (const ref of new Set(referencedIds(svg))) if (!ids.has(ref)) problems.push(`rujukan #${ref} tidak ada`)
  const size = gzipSize(svg)
  if (size > MAX_BUST_GZIP_BYTES) problems.push(`gzip ${size} B melebihi ${MAX_BUST_GZIP_BYTES} B`)
  return problems
}

export const bustFileName = (state: string, version = ASSET_VERSION, ext: 'svg' | 'webp' | 'png' = 'svg') => `bust-${state}.${version}.${ext}`

// ---------------------------------------------------------------------------
// Wordmark berwarna tetap (D5.4). Master `wordmark.v1.svg` satu path
// `currentColor`; varian untuk <img> tidak bisa memakai currentColor (hitam bila
// dimuat sebagai gambar) dan akhiran ".id" berwarna lain, jadi path master
// dipisah per subpath menurut posisi x: subpath yang mulai di x >= suffixFromX
// = akhiran. Tidak ada huruf yang digambar ulang atau digeser.
// ---------------------------------------------------------------------------

export interface WordmarkColors {
  /** Warna bagian nama. */
  main: string
  /** Warna akhiran. */
  suffix: string
}

/** Nama berkas varian wordmark: `wordmark-<varian>.<versi>.svg`. */
export function wordmarkFileName(variant: string, version = 'v1'): string {
  return `wordmark-${variant}.${version}.svg`
}

/** Memecah atribut d menjadi subpath (setiap "M" membuka satu subpath). */
function subpaths(d: string): string[] {
  return d.match(/M[^M]*/g) ?? []
}

function minX(subpath: string): number {
  // Perintah master: M L Q (mutlak), pasangan x y; angka genap = x.
  const numbers = (subpath.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
  let min = Infinity
  for (let i = 0; i < numbers.length; i += 2) min = Math.min(min, numbers[i] ?? Infinity)
  return min
}

/** Wordmark master -> SVG dengan dua path berwarna tetap (nama, akhiran). */
export function buildWordmark(master: string, suffixFromX: number, colors: WordmarkColors): string {
  const header = /<svg\b[^>]*>/.exec(master)?.[0]
  const d = /<path\b[^>]*\bd="([^"]+)"/.exec(master)?.[1]
  const title = /<title>([^<]+)<\/title>/.exec(master)?.[1]
  if (!header || !d || !title) throw new Error('wordmark master: tidak ada <svg>, <title>, atau <path d>')
  if (!/^#[0-9a-fA-F]{6}$/.test(colors.main) || !/^#[0-9a-fA-F]{6}$/.test(colors.suffix)) throw new Error('warna wordmark harus #rrggbb')
  const parts = subpaths(d)
  const main = parts.filter((part) => minX(part) < suffixFromX).join('')
  const suffix = parts.filter((part) => minX(part) >= suffixFromX).join('')
  if (!main || !suffix) throw new Error(`wordmark master: pemisah x=${suffixFromX} tidak membagi huruf`)
  const open = header.replace(/\s+role="[^"]*"/, '')
  return `<?xml version="1.0" encoding="UTF-8"?>\n${open.replace('<svg', '<svg role="img"')}\n  <title>${title}</title>\n  <path fill="${colors.main}" d="${main}"/>\n  <path fill="${colors.suffix}" d="${suffix}"/>\n</svg>\n`
}

/** Pemeriksaan varian: dua path berwarna tetap, tanpa currentColor, teks, atau skrip. */
export function checkWordmark(svg: string): string[] {
  const problems: string[] = []
  if (/currentColor/i.test(svg)) problems.push('memuat currentColor')
  if (/<text\b|<script\b|<image\b|<style\b/i.test(svg)) problems.push('memuat <text>/<script>/<image>/<style>')
  if ((svg.match(/<path\b/g) ?? []).length !== 2) problems.push('harus tepat dua <path> (nama, akhiran)')
  if (!/viewBox="[^"]+"/.test(svg)) problems.push('tanpa viewBox')
  if (gzipSize(svg) > 4 * 1024) problems.push('gzip melebihi 4 KB')
  return problems
}
