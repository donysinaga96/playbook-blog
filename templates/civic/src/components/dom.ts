// Tipe DOM minimal untuk header dan laci. Komponen template juga ikut diperiksa
// di konteks server Nuxt (tanpa lib DOM), jadi API browser diakses lewat
// tipe lokal ini, sama seperti arena latihan di template base.

export interface PositionBox {
  readonly offsetLeft: number
  readonly offsetWidth: number
}

export interface ScrollBox {
  scrollLeft: number
  readonly clientWidth: number
  readonly scrollWidth: number
  querySelector(selector: string): PositionBox | null
  addEventListener(type: 'scroll', listener: () => void, options?: { passive: boolean }): void
  removeEventListener(type: 'scroll', listener: () => void): void
}

export interface FocusBox {
  focus(): void
}

export interface DetailsBox {
  open: boolean
  contains(other: unknown): boolean
  querySelector(selector: string): FocusBox | null
}

export interface HostBox {
  querySelectorAll(selector: string): Iterable<DetailsBox>
}

export interface DialogBox {
  readonly open: boolean
  showModal(): void
  close(): void
}

export interface BoxElement {
  getBoundingClientRect(): { top: number, bottom: number }
}

export interface ObserverHandle {
  observe(target: unknown): void
  disconnect(): void
}

interface BrowserLike {
  document?: {
    activeElement?: unknown
    documentElement: { style: { overflow: string } }
    getElementById(id: string): BoxElement | null
    addEventListener(type: 'click', listener: (event: { target: unknown }) => void): void
    removeEventListener(type: 'click', listener: (event: { target: unknown }) => void): void
  }
  navigator?: {
    share?: (data: { title: string, url: string }) => Promise<void>
    clipboard?: { writeText(text: string): Promise<void> }
  }
  innerHeight?: number
  matchMedia?: (query: string) => { matches: boolean }
  IntersectionObserver?: new (callback: (entries: { isIntersecting: boolean }[]) => void) => ObserverHandle
  addEventListener(type: 'scroll', listener: () => void, options?: { passive: boolean }): void
  removeEventListener(type: 'scroll', listener: () => void): void
  requestAnimationFrame(callback: () => void): number
  cancelAnimationFrame(handle: number): void
}

export const browser = globalThis as unknown as BrowserLike
