<!--
  Maskot site di arena (menu dan hasil): tokoh dekoratif dan ucapannya di satu
  papan netral. Tanpa gambar state-nya, papan tampil sebagai teks saja.
  Tampilan khas template diberikan lewat CSS template.
-->
<script setup lang="ts">
import type { MascotSlot } from '../../mascot'
import MascotImage from '../MascotImage.vue'

defineProps<{ entry: MascotSlot }>()
</script>

<template>
  <div
    class="practice__host--mascot"
    :data-state="entry.image ? entry.state : undefined"
  >
    <figure
      v-if="entry.image"
      class="practice__host-figure"
      aria-hidden="true"
    >
      <MascotImage :image="entry.image" />
    </figure>
    <div class="practice__host-say">
      <p class="practice__host-name">
        {{ entry.name }}
      </p>
      <p class="practice__host-line">
        {{ entry.line }}
      </p>
    </div>
  </div>
</template>
