// Registry template (manifest + komponen) yang di-bundle aplikasi ini.
// Menambah template = daftar di sini, di server/utils/templates.ts (entry
// ./manifest, ADR-008), dan dependency di package.json; core tidak berubah
// (ADR-005).
// Mode single-site nanti cukup mendaftarkan template yang dipakai (env
// TEMPLATES, ADR-001) agar bundle kecil.
import type { Component } from 'vue'
import { defineAsyncComponent } from 'vue'
import base from '@framework/template-base'
import civic from '@framework/template-civic'
import { createTemplateRegistry, type ViewName } from '@framework/template-kit'
import magazine from '@framework/template-magazine'
import news from '@framework/template-news'

export const templateRegistry = createTemplateRegistry([base, civic, magazine, news], { fallback: 'base' })

/**
 * Bobot font isi yang di-preload bila bukan hanya 400. Civic menebalkan teks
 * di layar pertama (pintu urusan, navigasi), jadi tanpa 700 hurufnya berganti
 * setelah tampil dan menggeser tata letak (CLS).
 */
export const bodyPreloadWeights: Readonly<Record<string, readonly ('400' | '700')[]>> = {
  civic: ['400', '700'],
}

/**
 * Cache komponen async per template & view agar tidak dibuat ulang di dalam
 * computed() setiap kali reaktif berubah (anti-pattern defineAsyncComponent).
 */
const layoutCache = new Map<string, Component>()
const viewCache = new Map<string, Component>()

export function getTemplateLayout(templateKey: string): Component {
  const tpl = templateRegistry.get(templateKey)
  let comp = layoutCache.get(tpl.key)
  if (!comp) {
    comp = defineAsyncComponent(tpl.layout)
    layoutCache.set(tpl.key, comp)
  }
  return comp
}

export function getTemplateView(templateKey: string, view: ViewName): Component {
  const tpl = templateRegistry.get(templateKey)
  const cacheKey = `${tpl.key}:${view}`
  let comp = viewCache.get(cacheKey)
  if (!comp) {
    comp = defineAsyncComponent(tpl.views[view])
    viewCache.set(cacheKey, comp)
  }
  return comp
}
