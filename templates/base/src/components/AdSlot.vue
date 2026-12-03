<!--
  Slot iklan berukuran tetap (design-system/komponen.md: iklan tidak merusak bacaan).
  Hanya dirender bila site memakai AdSense DAN posisi ini punya ID unit;
  selain itu tidak ada apa pun (bukan kotak kosong). Tinggi minimum
  dipesan agar isi di bawahnya tidak bergeser saat iklan dimuat (CLS).
  Skrip AdSense dipasang sekali di <head> oleh aplikasi; di sini hanya
  unit <ins> dan push() setelah hidrasi.
-->
<script setup lang="ts">
import type { AdPositionView } from '@framework/template-kit'
import { computed, inject, onMounted } from 'vue'
import { CHROME_KEY } from '../chrome'

const props = defineProps<{ position: AdPositionView }>()
const chrome = inject(CHROME_KEY, null)

const ad = computed(() => {
  const ads = chrome?.value.ads
  const slot = ads?.slots[props.position]
  return ads && slot ? { client: ads.client, slot } : null
})

onMounted(() => {
  if (!ad.value) return
  const w = globalThis as { adsbygoogle?: unknown[] }
  try {
    ;(w.adsbygoogle = w.adsbygoogle ?? []).push({})
  } catch {
    // Iklan gagal dimuat (pemblokir iklan, offline): slot tetap kosong, halaman tidak terganggu.
  }
})
</script>

<template>
  <aside
    v-if="ad"
    class="ad-slot"
    :class="`ad-slot--${position}`"
    aria-label="Iklan"
  >
    <span class="ad-slot__label">Iklan</span>
    <ins
      class="adsbygoogle ad-slot__unit"
      :data-ad-client="ad.client"
      :data-ad-slot="ad.slot"
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  </aside>
</template>
