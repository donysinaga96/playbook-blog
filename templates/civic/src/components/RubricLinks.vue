<!--
  Tautan rubrik tingkat atas dari menu header (tanpa tautan beranda), untuk
  jalan keluar di halaman cari kosong dan 404. Tanpa item: tidak merender apa pun.
-->
<script setup lang="ts">
import type { ChromeView } from '@framework/template-kit'
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{
  chrome: ChromeView | undefined
  label?: string
}>(), { label: 'Jelajahi rubrik' })

const id = useId()
const items = computed(() => (props.chrome?.menus['header'] ?? []).filter((item) => item.href !== props.chrome?.site.homeHref))
</script>

<template>
  <nav
    v-if="items.length > 0"
    class="cv-explore"
    :aria-labelledby="id"
  >
    <h2
      :id="id"
      class="cv-explore__title"
    >
      {{ label }}
    </h2>
    <ul>
      <li
        v-for="(item, index) in items"
        :key="`${index}-${item.href}`"
      >
        <a
          :href="item.href"
          :target="item.openInNewTab ? '_blank' : undefined"
          :rel="item.external || item.openInNewTab ? 'noopener noreferrer' : undefined"
        >{{ item.label }}</a>
      </li>
    </ul>
  </nav>
</template>
