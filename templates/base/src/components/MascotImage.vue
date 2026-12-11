<!--
  Gambar maskot: satu <img> per state dari data chrome.mascot (ADR-016).
  Generik: hanya mengenal gambar, tanpa nama tokoh dan tanpa gaya khas site.
  Dekoratif (alt kosong, sembunyi dari pembaca layar); width/height selalu
  diisi agar tata letak tidak bergeser. Tanpa gambar (null), tidak merender apa pun.
-->
<script setup lang="ts">
import type { ImageView } from '@framework/template-kit'

withDefaults(defineProps<{
  image: ImageView | null
  /** "eager" hanya untuk 404 dan cari kosong; selain itu lazy. */
  loading?: 'lazy' | 'eager'
}>(), { loading: 'lazy' })
</script>

<template>
  <img
    v-if="image && image.width !== null && image.height !== null"
    class="mascot-image"
    :src="image.src"
    alt=""
    :width="image.width"
    :height="image.height"
    :loading="loading"
    decoding="async"
    :fetchpriority="loading === 'lazy' ? 'low' : undefined"
  >
</template>
