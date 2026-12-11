// Berkas layout beranda site untuk template civic (disiapkan untuk produksi,
// FINAL-DESIGN-SPEC 7.1): lolos validasi manifest, tanpa tiga strip beruntun,
// tanpa strip panduan (P6), dan skrip SQL memuat isi yang sama dengan JSON.
import baseManifest from '../templates/base/src/manifest'
import civicManifest from '../templates/civic/src/manifest'
import { createTemplateRegistry } from '../packages/template-kit/src/index'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const dir = new URL('../apps/web/scripts/sites/beritakonoha/', import.meta.url)
const file = JSON.parse(readFileSync(new URL('beranda-civic.layout.json', dir), 'utf8')) as { home: { type: string, props?: Record<string, unknown> }[] }
const registry = createTemplateRegistry([baseManifest, civicManifest], { fallback: 'base' })

describe('layout beranda site untuk civic (berkas produksi)', () => {
  it('lolos validasi manifest civic tanpa catatan masalah', () => {
    const theme = registry.resolveTheme({ templateKey: 'civic', templateVersion: '1.0.0', tokens: {}, options: {}, layouts: file })
    expect(theme.issues).toEqual([])
    expect(theme.layouts.home).toHaveLength(file.home.length)
  })

  it('tujuh section (maks. 8), tanpa tiga strip beruntun (C-3), tanpa strip panduan layanan (P6)', () => {
    expect(file.home.length).toBeLessThanOrEqual(8)
    const types = file.home.map((item) => item.type)
    expect(types.join(',')).not.toMatch(/category-strip,category-strip,category-strip/)
    expect(types).toEqual(['search-box', 'hero', 'guide-list', 'practice-callout', 'latest-grid', 'category-strip', 'category-strip'])
    expect(file.home.map((item) => item.props?.['categorySlug'])).not.toContain('panduan-layanan')
  })

  it('skrip SQL memuat layout yang sama persis dengan berkas JSON dan tidak mengaktifkan baris civic', () => {
    const sql = readFileSync(new URL('beranda-civic.sql', dir), 'utf8')
    const literal = /\$layout\$([\s\S]*?)\$layout\$/.exec(sql)?.[1] ?? ''
    expect(JSON.parse(literal)).toEqual(file.home)
    expect(sql).toMatch(/false\s*\nFROM sites s/)
    expect(sql).not.toMatch(/SET[^;]*is_active/i)
    expect(sql).toContain('ROLLBACK')
  })
})
