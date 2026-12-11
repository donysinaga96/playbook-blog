<!--
  Tokoh maskot di aliran dokumen: <figure> dekoratif berisi satu gambar
  bust (hanya aset bust, ADR-016). Tidak melayang, tidak bisa ditutup, tidak
  menutupi apa pun. Tanpa gambar, tidak merender apa pun.
-->
<script setup lang="ts">
import MascotImage from '@framework/template-base/components/MascotImage.vue'
import type { ImageView } from '@framework/template-kit'

withDefaults(defineProps<{
  image: ImageView | null
  /** "eager" hanya untuk 404 dan cari kosong. */
  loading?: 'lazy' | 'eager'
}>(), { loading: 'lazy' })
</script>

<template>
  <figure
    v-if="image"
    class="cv-mascot"
    aria-hidden="true"
  >
    <MascotImage
      :image="image"
      :loading="loading"
    />
  </figure>
</template>
