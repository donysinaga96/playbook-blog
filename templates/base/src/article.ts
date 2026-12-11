// Hitungan isi artikel yang dipakai bersama view artikel base dan template
// turunannya, agar urutan render (renderingRules agent) tidak bercabang.
import type { ArticleView, BlockView } from '@framework/template-kit'

/** Saran yang ditaruh di tengah artikel; sisanya menjadi "Baca juga". */
const INLINE_RELATED = 2
/** Iklan di dalam artikel: setelah sekian block sesudah saran (mis. setelah langkah-langkah). */
const AD_AFTER_BLOCKS = 3
const WORDS_PER_MINUTE = 200

export interface TocItem { id: string, text: string, level: 2 | 3 | 4 }

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function readingMinutes(vm: Pick<ArticleView, 'title' | 'excerpt' | 'blocks'>): number {
  let words = countWords(vm.title) + (vm.excerpt ? countWords(vm.excerpt) : 0)
  for (const block of vm.blocks) {
    if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'quote') {
      words += countWords(block.text)
    } else if (block.type === 'list') {
      for (const item of block.items) words += countWords(item)
    } else if (block.type === 'facts') {
      for (const item of block.items) words += countWords(item.label) + countWords(item.value)
    }
  }
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

/** Daftar isi dari heading body; kosong bila hanya ada satu bagian. Id sama dengan BlockRenderer. */
export function tocItems(blocks: BlockView[]): TocItem[] {
  const items: TocItem[] = []
  blocks.forEach((block, index) => {
    if (block.type === 'heading') items.push({ id: `bagian-${index}`, text: block.text, level: block.level })
  })
  return items.length >= 2 ? items : []
}

/**
 * Urutan di HP (design-system/komponen.md): lembar Intinya (bila block pertama)
 * langsung di bawah judul, lalu isi. Isi dipecah tepat setelah paragraf pertama
 * agar 1-2 panduan serupa terlihat di layar awal. Bila paragraf pertama adalah
 * block terakhir (atau tidak ada paragraf), semua saran pindah ke "Baca juga".
 * Slot iklan di antara `after` dan `rest`.
 */
export function splitArticle({ blocks: all, related }: Pick<ArticleView, 'blocks' | 'related'>) {
  const lead = all[0]?.type === 'facts' ? all.slice(0, 1) : []
  const blocks = all.slice(lead.length)
  const first = blocks.findIndex((b) => b.type === 'paragraph')
  const split = first >= 0 && first < blocks.length - 1 ? first + 1 : blocks.length
  const inline = split < blocks.length ? related.slice(0, INLINE_RELATED) : []
  const after = blocks.slice(split)
  return {
    lead,
    before: blocks.slice(0, split),
    after: after.slice(0, AD_AFTER_BLOCKS),
    afterOffset: lead.length + split,
    rest: after.slice(AD_AFTER_BLOCKS),
    restOffset: lead.length + split + AD_AFTER_BLOCKS,
    inline,
    more: related.slice(inline.length),
  }
}
