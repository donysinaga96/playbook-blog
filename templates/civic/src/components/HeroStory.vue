<!--
  Section `hero` civic: sorotan redaksi. Gambar utama dimuat segera hanya bila
  section ini yang pertama di layout; selain itu lazy. Tanpa artikel: dilewati.
-->
<script setup lang="ts">
import type { SectionView } from '@framework/template-kit'
import LeadStory from './LeadStory.vue'
import LedgerRow from './LedgerRow.vue'

defineProps<{ section: SectionView, index: number }>()
</script>

<template>
  <section
    v-if="section.articles.length > 0"
    class="section cv-spot"
    aria-labelledby="sorotan"
  >
    <h2
      id="sorotan"
      class="visually-hidden"
    >
      Sorotan
    </h2>
    <template
      v-for="(article, i) in section.articles"
      :key="article.href"
    >
      <LeadStory
        v-if="i === 0"
        :article="article"
        :eager="index === 0"
      />
      <LedgerRow
        v-else
        :article="article"
      />
    </template>
  </section>
</template>
