<!--
  "Panduan serupa" (design-system/berita-konoha/MASTER.md, komponen 3).
  Daftar tautan teks tanpa ikon; setiap baris bisa diketuk penuh (≥ 44 px).
  variant="inline": 1-2 saran di tengah artikel, tepat setelah paragraf
  pembuka, untuk pembaca yang mendarat di panduan yang kurang tepat.
  variant="list": sisa saran di akhir artikel ("Baca juga").
-->
<script setup lang="ts">
import TitleText from './TitleText.vue'
import type { ArticleCardView } from '@framework/template-kit'

defineProps<{
  items: ArticleCardView[]
  title: string
  headingId: string
  variant: 'inline' | 'list'
}>()
</script>

<template>
  <component
    :is="variant === 'inline' ? 'aside' : 'section'"
    class="related"
    :class="`related--${variant}`"
    :aria-labelledby="headingId"
  >
    <h2
      :id="headingId"
      class="related__title"
    >
      {{ title }}
    </h2>
    <ul class="related__list">
      <li
        v-for="item in items"
        :key="item.href"
      >
        <a
          class="related__link"
          :href="item.href"
        >
          <span class="related__headline"><TitleText :text="item.title" /></span>
          <span class="related__category">{{ item.category.label }}</span>
        </a>
      </li>
    </ul>
  </component>
</template>
