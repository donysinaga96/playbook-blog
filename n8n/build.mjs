#!/usr/bin/env node
// Merakit workflow n8n dari n8n/src/ ke n8n/workflows/*.json.
//
//   node n8n/build.mjs          tulis ulang file JSON
//   node n8n/build.mjs --check  gagal bila file JSON tidak sama dengan sumbernya
//
// Setiap Code node berisi fungsi lib.mjs yang dipakainya (dideteksi dari
// nama, transitif) + config bila perlu + badan dari nodes.mjs.
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import * as lib from './src/lib.mjs'
import { CODE, DEFAULT_CONFIG } from './src/nodes.mjs'
import { contentPipeline, errorHandler } from './src/workflows.mjs'

export const WORKFLOW_FILES = {
  'error-handler.json': errorHandler,
  'content-pipeline.json': contentPipeline,
}

/** Baris yang diganti render.mjs dengan nilai dari .env. */
export const OVERRIDES_LINE = 'const OVERRIDES = {} // diisi n8n/render.mjs dari .env VPS'

const LIB_NAMES = Object.keys(lib)

function sourceOf(name) {
  const value = lib[name]
  if (typeof value === 'function') return value.toString()
  if (value instanceof RegExp) return `const ${name} = ${value.toString()}`
  return `const ${name} = ${JSON.stringify(value)}`
}

/** Nama lib yang dipakai teks ini, transitif, urut sesuai lib.mjs. */
function libDeps(text) {
  const found = new Set()
  const visit = (src) => {
    for (const name of LIB_NAMES) {
      if (found.has(name) || !new RegExp(`\\b${name}\\b`).test(src)) continue
      found.add(name)
      visit(sourceOf(name))
    }
  }
  visit(text)
  return LIB_NAMES.filter((n) => found.has(n))
}

export function codeNodeSource(key) {
  const entry = CODE[key]
  if (!entry) throw new Error(`Code node "${key}" tidak ada di nodes.mjs`)
  const run = entry.run.toString()
  const needs = entry.config ? `${run} mergeConfig` : run
  const parts = [`// Dibangun dari n8n/src (node "${key}"). Ubah di repo lalu impor ulang, bukan di editor n8n.`]
  for (const name of libDeps(needs)) parts.push(sourceOf(name))
  if (entry.config) parts.push(OVERRIDES_LINE, `const cfg = mergeConfig(${JSON.stringify(DEFAULT_CONFIG)}, OVERRIDES)`)
  parts.push(`return (${run})()`)
  return parts.join('\n\n')
}

export function buildWorkflow(factory) {
  const wf = factory()
  const nodes = wf.nodes.map((node, i) => {
    const { key, ...rest } = node
    const out = { id: `${wf.id}-n${String(i).padStart(2, '0')}`, ...rest }
    if (key) out.parameters = { jsCode: codeNodeSource(key) }
    return out
  })
  return { id: wf.id, name: wf.name, active: false, nodes, connections: wf.connections, settings: wf.settings, pinData: {}, tags: [] }
}

export function buildAll() {
  return Object.fromEntries(Object.entries(WORKFLOW_FILES).map(([file, factory]) => [file, `${JSON.stringify(buildWorkflow(factory), null, 2)}\n`]))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check')
  let stale = 0
  for (const [file, text] of Object.entries(buildAll())) {
    const path = new URL(`./workflows/${file}`, import.meta.url)
    if (check) {
      const current = await readFile(path, 'utf8').catch(() => '')
      if (current !== text) {
        console.error(`[n8n] ${file} tidak sama dengan n8n/src; jalankan: node n8n/build.mjs`)
        stale++
      }
    } else {
      await writeFile(path, text)
      console.log(`[n8n] tulis n8n/workflows/${file}`)
    }
  }
  if (stale) process.exit(1)
}
