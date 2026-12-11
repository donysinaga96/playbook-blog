// Tipe browser minimal untuk arena latihan. Komponen template juga ikut
// diperiksa di konteks server Nuxt (tanpa lib DOM), jadi seperti
// ShareButtons, API browser diakses lewat tipe lokal ini.

export interface KeyLike {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  target: unknown
  preventDefault(): void
}

export interface FocusLike {
  focus(options?: { preventScroll?: boolean }): void
}

export interface ScrollLike {
  getBoundingClientRect(): { top: number }
  scrollIntoView(options?: { block?: 'start' | 'center', behavior?: 'auto' | 'smooth' }): void
}

export interface DialogLike {
  showModal?: () => void
  close?: () => void
}

interface BrowserLike {
  Image?: new () => { src: string }
  innerHeight?: number
  matchMedia?: (query: string) => { matches: boolean }
  addEventListener?: (type: 'keydown', listener: (event: KeyLike) => void) => void
  removeEventListener?: (type: 'keydown', listener: (event: KeyLike) => void) => void
}

export const browser = globalThis as unknown as BrowserLike

export function prefersReducedMotion(): boolean {
  return browser.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Elemen form tempat tombol huruf harus tetap mengetik, bukan memilih jawaban. */
export function isTypingTarget(target: unknown): boolean {
  const tag = (target as { tagName?: string } | null)?.tagName ?? ''
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}
