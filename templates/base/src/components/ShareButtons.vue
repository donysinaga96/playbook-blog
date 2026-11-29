<!--
  Tombol bagikan artikel (design-system/berita-konoha/MASTER.md, komponen 5):
  WhatsApp dan Salin tautan, keduanya teks tanpa ikon, tinggi ≥ 44 px.
  WhatsApp berupa tautan biasa (berfungsi tanpa JavaScript). Salin tautan
  memakai Clipboard API setelah hidrasi; bila ditolak browser, URL tampil di
  kotak teks agar bisa disalin manual.
-->
<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ url: string; title: string }>()

const status = ref<'idle' | 'copied' | 'manual'>('idle')
const whatsapp = computed(() => `https://wa.me/?text=${encodeURIComponent(`${props.title} ${props.url}`)}`)

/** Clipboard API (hanya ada di browser, dalam konteks aman); tanpa itu = salin manual. */
interface ClipboardLike { writeText(text: string): Promise<void> }

async function copy() {
  const clipboard = (globalThis.navigator as { clipboard?: ClipboardLike } | undefined)?.clipboard
  try {
    if (!clipboard) throw new Error('clipboard tidak tersedia')
    await clipboard.writeText(props.url)
    status.value = 'copied'
  } catch {
    status.value = 'manual'
  }
}

function selectAll(event: Event) {
  (event.target as { select?: () => void } | null)?.select?.()
}
</script>

<template>
  <div
    class="share"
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
      {{ status === 'copied' ? 'Tautan disalin' : 'Salin tautan' }}
    </button>
    <p
      class="share__status"
      role="status"
    >
      <template v-if="status === 'manual'">
        <label>
          Salin tautan ini:
          <input
            type="text"
            readonly
            :value="url"
            @focus="selectAll"
          >
        </label>
      </template>
    </p>
  </div>
</template>
