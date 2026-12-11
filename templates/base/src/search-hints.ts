// Contoh kotak cari yang bergantian (settings.search.hintTag). Server
// mengirim judul di chrome.site.searchHints; render server dan render
// pertama browser memakai contoh yang sama (tanpa hydration mismatch),
// lalu setelah hidrasi contoh berganti setiap HINT_INTERVAL_MS.
//  - Tanpa JavaScript: contoh tetap (searchPlaceholder, atau judul pertama).
//  - prefers-reduced-motion: satu judul saja, tidak berganti.
//  - Berhenti saat kotak fokus (pembaca sedang mengetik) dan saat tab tersembunyi.
import type { SiteView } from '@framework/template-kit'
import { computed, onBeforeUnmount, onMounted, ref, type ComputedRef } from 'vue'

export const HINT_INTERVAL_MS = 3_500

interface BrowserLike {
  document?: { hidden: boolean }
  matchMedia?: (query: string) => { matches: boolean }
  setInterval(callback: () => void, ms: number): number
  clearInterval(handle: number): void
}

const browser = globalThis as unknown as BrowserLike

export interface SearchHint {
  /** Untuk atribut placeholder; undefined = tanpa placeholder. */
  placeholder: ComputedRef<string | undefined>
  /** Pasang di @focus kotak cari. */
  pause(): void
  /** Pasang di @blur kotak cari. */
  resume(): void
}

export function useSearchHint(site: () => Pick<SiteView, 'searchPlaceholder' | 'searchHints'> | null | undefined): SearchHint {
  /** -1 = contoh tetap (searchPlaceholder); 0.. = indeks judul. */
  const index = ref(-1)
  const paused = ref(false)
  let timer: number | undefined

  const hints = computed(() => site()?.searchHints ?? [])
  const placeholder = computed(() => {
    const list = hints.value
    const fixed = site()?.searchPlaceholder ?? undefined
    if (list.length === 0) return fixed
    if (index.value < 0) return fixed ?? list[0]
    return list[index.value % list.length]
  })

  function next() {
    if (paused.value || browser.document?.hidden) return
    index.value = (index.value + 1) % hints.value.length
  }

  onMounted(() => {
    if (hints.value.length === 0) return
    index.value = 0
    if (hints.value.length < 2 || browser.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    timer = browser.setInterval(next, HINT_INTERVAL_MS)
  })
  onBeforeUnmount(() => {
    if (timer !== undefined) browser.clearInterval(timer)
  })

  return {
    placeholder,
    pause: () => { paused.value = true },
    resume: () => { paused.value = false },
  }
}
