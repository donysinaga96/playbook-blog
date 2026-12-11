<!--
  Papan tugas: wadah ucapan maskot (nama + satu kalimat) dengan tokoh di
  sisinya bila gambar state-nya ada. Tanpa gambar, papan tampil sebagai teks
  saja (tidak pernah diganti state lain). Kalimat dan nama selalu teks nyata
  yang terbaca pembaca layar; gambar dekoratif. Entri kosong: tidak merender apa pun.
-->
<script setup lang="ts">
import type { MascotSlot } from '@framework/template-base/mascot'
import MascotFigure from './MascotFigure.vue'

withDefaults(defineProps<{
  entry: MascotSlot | null
  loading?: 'lazy' | 'eager'
  /** Gelar lore di bawah nama; hanya untuk halaman Tentang. */
  lore?: boolean
}>(), { loading: 'lazy', lore: false })
</script>

<template>
  <aside
    v-if="entry"
    class="cv-speech"
    :data-state="entry.image ? entry.state : undefined"
  >
    <MascotFigure
      :image="entry.image"
      :loading="loading"
    />
    <div class="cv-board">
      <p class="cv-board__name">
        {{ entry.name }}
      </p>
      <p
        v-if="lore && entry.lore"
        class="cv-board__lore"
      >
        {{ entry.lore }}
      </p>
      <p class="cv-board__line">
        {{ entry.line }}
      </p>
    </div>
  </aside>
</template>
