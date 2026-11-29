<!--
  Satu-satunya cara template menampilkan gambar. Bila ada varian (srcset),
  browser memilih ukuran yang cukup untuk lebar tampil (sizes), jadi HP
  tidak mengunduh file asli yang besar. Bila `ratio` diisi, gambar
  dipotong ke rasio itu dengan titik fokus media sebagai pusat, jadi wajah
  atau objek utama tidak terpotong. Tanpa `ratio`, gambar tampil utuh.
-->
<script setup lang="ts">
import type { ImageView } from '@framework/template-kit'
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  image: ImageView
  /** Rasio tampilan, mis. "16/9", "4/3", "1/1". */
  ratio?: string
  /** "eager" untuk gambar utama di atas layar; sisanya lazy. */
  loading?: 'lazy' | 'eager'
  /**
   * Lebar tampil untuk memilih varian dari srcset; bawaan selebar layar.
   * Isi sesuai tempat gambar, mis. "(min-width: 45rem) 44rem, 100vw".
   */
  sizes?: string
}>(), {
  ratio: undefined,
  loading: 'lazy',
  sizes: '100vw',
})

const RATIO = /^\d+(\.\d+)?\/\d+(\.\d+)?$/

const style = computed(() => {
  const percent = (v: number) => `${Math.round(Math.min(Math.max(v, 0), 1) * 1000) / 10}%`
  if (!props.ratio || !RATIO.test(props.ratio)) return undefined
  return {
    aspectRatio: props.ratio,
    objectFit: 'cover' as const,
    objectPosition: `${percent(props.image.focalX)} ${percent(props.image.focalY)}`,
  }
})
</script>

<template>
  <img
    class="smart-image"
    :src="image.src"
    :srcset="image.srcset ?? undefined"
    :sizes="image.srcset ? sizes : undefined"
    :alt="image.alt"
    :width="image.width ?? undefined"
    :height="image.height ?? undefined"
    :loading="loading"
    :fetchpriority="loading === 'eager' ? 'high' : undefined"
    decoding="async"
    :style="style"
  >
</template>
