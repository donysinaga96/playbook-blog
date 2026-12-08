<!--
  Pemandu + balon ucapan. Teks baru diketik huruf demi huruf (mulut
  bergerak selama mengetik); ketuk balon untuk menampilkan semuanya.
  Pembaca layar mendapat kalimat utuh sekali lewat aria-live, bukan
  potongan ketikan. Render server dan prefers-reduced-motion: teks utuh.
-->
<script setup lang="ts">
import type { PracticeGuideView } from '@framework/template-kit'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { prefersReducedMotion } from './browser'
import type { GuideMood } from './engine'
import GuideCharacter from './GuideCharacter.vue'

const props = withDefaults(defineProps<{
  guide: PracticeGuideView
  message: string
  mood?: GuideMood
  size?: 'sm' | 'md' | 'lg'
  /** Umumkan pesan ke pembaca layar (matikan untuk pemandu dekoratif). */
  live?: boolean
}>(), { mood: 'idle', size: 'md', live: true })

const shown = ref(props.message)
const typing = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
let reduced = false

function stop() {
  if (timer) clearTimeout(timer)
  timer = null
  typing.value = false
}

function finish() {
  stop()
  shown.value = props.message
}

function type(text: string) {
  stop()
  if (reduced || !text) {
    shown.value = text
    return
  }
  typing.value = true
  let i = 0
  const step = () => {
    // Dua huruf per langkah: cepat dibaca, tetap terasa "berbicara".
    i = Math.min(text.length, i + 2)
    shown.value = text.slice(0, i)
    if (i < text.length) timer = setTimeout(step, 22)
    else stop()
  }
  step()
}

onMounted(() => {
  reduced = prefersReducedMotion()
})
watch(() => props.message, (text) => type(text))
onBeforeUnmount(stop)
</script>

<template>
  <div
    class="pg"
    :class="[`pg--${size}`, `pg--${guide.character}`]"
  >
    <div class="pg__figure">
      <GuideCharacter
        :character="guide.character"
        :mood="mood"
        :talking="typing"
      />
    </div>
    <div
      class="pg__bubble"
      @click="finish"
    >
      <p class="pg__name">
        {{ guide.name }} <span class="pg__role">{{ guide.role }}</span>
      </p>
      <p
        class="pg__text"
        aria-hidden="true"
      >
        {{ shown }}<span
          v-if="typing"
          class="pg__caret"
        />
      </p>
      <p
        class="visually-hidden"
        :aria-live="live ? 'polite' : undefined"
      >
        {{ guide.name }}: {{ message }}
      </p>
    </div>
  </div>
</template>
