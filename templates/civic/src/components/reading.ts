// Keadaan baca artikel di klien: apakah judul sudah lewat (bilah bagian
// tampil) dan bagian mana yang sedang dibaca. Di server keduanya kosong.
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { browser, type BoxElement } from './dom'

/** Tinggi bilah (44) + jarak (8) + toleransi. */
const OFFSET = 56

export function useReading(title: Ref<unknown>, ids: () => string[]) {
  const past = ref(false)
  const activeId = ref('')
  let frame = 0

  function update() {
    frame = 0
    const box = title.value as BoxElement | null
    past.value = Boolean(box && box.getBoundingClientRect().bottom < 0)
    let current = ''
    for (const id of ids()) {
      const element = browser.document?.getElementById(id)
      if (!element || element.getBoundingClientRect().top > OFFSET) break
      current = id
    }
    activeId.value = current
  }

  function schedule() {
    if (!frame) frame = browser.requestAnimationFrame(update)
  }

  onMounted(() => {
    if (ids().length === 0) return
    browser.addEventListener('scroll', schedule, { passive: true })
    update()
  })
  onBeforeUnmount(() => {
    if (ids().length === 0) return
    browser.removeEventListener('scroll', schedule)
    if (frame) browser.cancelAnimationFrame(frame)
  })

  return { past, activeId }
}
