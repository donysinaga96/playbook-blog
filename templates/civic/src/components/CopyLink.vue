<!--
  Pasangan bagikan: WhatsApp (tautan biasa, jalan tanpa JavaScript) dan Salin
  tautan. Hasil salin diumumkan lewat role="status"; label tombol kembali
  setelah 2,5 detik. Bila clipboard ditolak, URL tampil untuk disalin manual.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { browser } from './dom'

const props = defineProps<{ url: string, title: string }>()

const status = ref<'idle' | 'copied' | 'manual'>('idle')
const whatsapp = computed(() => `https://wa.me/?text=${encodeURIComponent(`${props.title} ${props.url}`)}`)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  clearTimeout(timer)
  try {
    const clipboard = browser.navigator?.clipboard
    if (!clipboard) throw new Error('clipboard tidak tersedia')
    await clipboard.writeText(props.url)
    status.value = 'copied'
    timer = setTimeout(() => (status.value = 'idle'), 2500)
  } catch {
    status.value = 'manual'
  }
}

function selectAll(event: Event) {
  (event.target as { select?: () => void } | null)?.select?.()
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div
    class="share cv-share"
    role="group"
    aria-label="Bagikan artikel ini"
  >
    <a
      class="share__button share__button--whatsapp"
      :href="whatsapp"
      target="_blank"
      rel="noopener noreferrer"
    >WhatsApp</a>
    <button
      type="button"
      class="share__button share__button--copy"
      @click="copy"
    >
      {{ status === 'copied' ? 'Tautan tersalin ✓' : 'Salin tautan' }}
    </button>
    <p
      class="share__status"
      role="status"
    >
      <span
        v-if="status === 'copied'"
        class="visually-hidden"
      >Tautan tersalin</span>
      <label v-else-if="status === 'manual'">
        Salin tautan ini:
        <input
          type="text"
          readonly
          :value="url"
          @focus="selectAll"
        >
      </label>
    </p>
  </div>
</template>
