<!--
  Bilah bagian 44 px: muncul setelah judul artikel lewat, berisi nama bagian
  aktif, garis progres baca (CSS scroll timeline; tanpa dukungan tidak
  tampil), dan tombol "Daftar isi" yang membuka <dialog> turun dari bawah
  bilah. Hanya ada setelah hidrasi; tanpa JavaScript daftar isi di dalam
  artikel tetap dipakai.
-->
<script setup lang="ts">
import type { TocItem } from '@framework/template-base/article'
import { computed, ref, useId } from 'vue'
import type { DialogBox, FocusBox } from './dom'

const props = defineProps<{ items: TocItem[], visible: boolean, activeId: string }>()

const id = useId()
const dialog = ref<unknown>(null)
const heading = ref<unknown>(null)

const current = computed(() => props.items.find((item) => item.id === props.activeId)?.text ?? 'Di artikel ini')

function open() {
  (dialog.value as DialogBox | null)?.showModal()
  ;(heading.value as FocusBox | null)?.focus()
}

// Menutup dulu; tautan jangkar lalu menggulir seperti biasa.
function close() {
  (dialog.value as DialogBox | null)?.close()
}
</script>

<template>
  <div
    class="cv-readbar"
    :hidden="!visible"
  >
    <div class="cv-readbar__inner">
      <span class="cv-readbar__current">{{ current }}</span>
      <button
        type="button"
        class="cv-readbar__button"
        aria-haspopup="dialog"
        @click="open"
      >
        Daftar isi
      </button>
    </div>
    <span
      class="cv-readbar__progress"
      aria-hidden="true"
    />
    <dialog
      ref="dialog"
      class="cv-tocdialog"
      :aria-labelledby="`${id}-title`"
    >
      <div class="cv-tocdialog__top">
        <h2
          :id="`${id}-title`"
          ref="heading"
          class="cv-tocdialog__title"
          tabindex="-1"
        >
          Daftar isi
        </h2>
        <button
          type="button"
          class="cv-readbar__button"
          @click="close"
        >
          Tutup
        </button>
      </div>
      <nav aria-label="Daftar isi">
        <ol class="article__toc-list">
          <li
            v-for="item in items"
            :key="item.id"
            :class="{ 'article__toc-item--sub': item.level >= 3 }"
          >
            <a
              :href="`#${item.id}`"
              :aria-current="item.id === activeId ? 'location' : undefined"
              @click="close"
            >{{ item.text }}</a>
          </li>
        </ol>
      </nav>
    </dialog>
  </div>
</template>
