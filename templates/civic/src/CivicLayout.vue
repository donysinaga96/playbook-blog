<!--
  Kerangka civic. Untuk sekarang sama dengan kerangka base; berkas ini ada
  agar CSS civic hanya dimuat halaman civic (ADR-015 butir 7).
-->
<script setup lang="ts">
import type { BaseOptions } from '@framework/template-base/manifest'
import TemplateLayout from '@framework/template-base/TemplateLayout.vue'
import type { ChromeView } from '@framework/template-kit'
import './styles.css'

defineProps<{
  chrome: ChromeView
  options: BaseOptions
}>()
</script>

<template>
  <TemplateLayout
    :chrome="chrome"
    :options="options"
  >
    <slot />
  </TemplateLayout>
</template>
