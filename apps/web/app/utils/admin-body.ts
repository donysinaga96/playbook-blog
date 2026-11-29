// Membersihkan isi editor sebelum dikirim: block yang masih kosong dibuang
// (mis. paragraf bawaan form baru, agar draf berisi judul saja bisa
// disimpan), teks dipangkas, keterangan/sumber kosong dihilangkan. Validasi
// akhir tetap di server (skema block, packages/core/src/content/blocks.ts).
import type { Block } from '@framework/core'

export function cleanBlocks(blocks: Block[]): Block[] {
  return blocks.map(cleanBlock).filter((b) => !isEmptyBlock(b))
}

function isEmptyBlock(b: Block): boolean {
  switch (b.type) {
    case 'paragraph':
    case 'heading':
    case 'quote':
      return b.text === ''
    case 'image':
      return b.mediaId === ''
    case 'list':
      return b.items.length === 0
    case 'embed':
      return b.url === ''
    case 'link':
      return b.url === '' && b.label === ''
    case 'facts':
      return b.items.length === 0
  }
}

function cleanBlock(b: Block): Block {
  switch (b.type) {
    case 'paragraph':
    case 'heading':
      return { ...b, text: b.text.trim() }
    case 'quote':
      return { type: 'quote', text: b.text.trim(), ...(b.cite?.trim() ? { cite: b.cite.trim() } : {}) }
    case 'image':
      return { type: 'image', mediaId: b.mediaId, ...(b.caption?.trim() ? { caption: b.caption.trim() } : {}) }
    case 'list':
      return { ...b, items: b.items.map((i) => i.trim()).filter(Boolean) }
    case 'embed':
      return { ...b, url: b.url.trim() }
    case 'link':
      return { type: 'link', url: b.url.trim(), label: b.label.trim(), ...(b.description?.trim() ? { description: b.description.trim() } : {}) }
    case 'facts': {
      // Baris tanpa isi dibuang: baris bawaan (Biaya, Daftar, ...) yang tidak dipakai.
      const items = b.items
        .map((i) => ({
          label: i.label.trim(),
          value: i.value.trim(),
          ...(i.note?.trim() ? { note: i.note.trim() } : {}),
          ...(i.highlight ? { highlight: true } : {}),
        }))
        .filter((i) => i.value !== '')
      const source = b.source && (b.source.label.trim() || b.source.url.trim())
        ? { source: { label: b.source.label.trim(), url: b.source.url.trim() } }
        : {}
      return { type: 'facts', ...(b.title?.trim() ? { title: b.title.trim() } : {}), items, ...source }
    }
  }
}

/**
 * SEO yang dikirim: nilai tersimpan dipertahankan, field yang ada di form
 * (`edited`) menimpa atau, bila dikosongkan, menghapusnya. Tanpa ini, form
 * yang hanya punya sebagian field (halaman, kategori) menghapus sisanya
 * (canonical, gambar OG, robots) saat disimpan.
 */
export function mergeSeo(stored: Record<string, unknown>, edited: Record<string, string | null | undefined>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...stored }
  for (const [key, value] of Object.entries(edited)) {
    const v = value?.trim()
    if (v) out[key] = v
    else delete out[key]
  }
  return out
}

/** Field SEO kosong tidak dikirim (skema menolak string kosong). */
export function cleanSeo(seo: Record<string, string | null | undefined>): Record<string, string> {
  return Object.fromEntries(Object.entries(seo).flatMap(([k, v]) => (v && v.trim() ? [[k, v.trim()]] : [])))
}
