<!--
  Strip rubrik civic, dua pola:
    full     artikel pertama sebagai lead (bergambar bila ada) + baris ledger
    compact  judul tanpa gambar + tautan "Semua ..."
  Ketahanan: strip dengan satu artikel tampil sebagai satu baris ringkas
  (bukan kisi setengah kosong); tanpa artikel tidak merender apa pun.
-->
<script setup lang="ts">
import type { SectionView } from '@framework/template-kit'
import { computed } from 'vue'
import LeadStory from './LeadStory.vue'
import LedgerRow from './LedgerRow.vue'

const props = withDefaults(defineProps<{
  section: SectionView
  index: number
  variant?: 'full' | 'compact'
}>(), { variant: 'full' })

const title = computed(() => {
  const own = props.section.props['title']
  return typeof own === 'string' && own !== '' ? own : (props.section.link?.label ?? 'Rubrik')
})
const pattern = computed(() => (props.section.articles.length < 2 ? 'compact' : props.variant))
const lead = computed(() => props.section.articles[0])
const rest = computed(() => props.section.articles.slice(1))
</script>

<template>
  <section
    v-if="section.articles.length > 0"
    class="section cv-strip"
    :class="`cv-strip--${pattern}`"
    :aria-labelledby="`section-${index}-title`"
  >
    <div class="cv-strip__head">
      <h2
        :id="`section-${index}-title`"
        class="cv-strip__title"
      >
        <a
          v-if="section.link"
          :href="section.link.href"
        >{{ title }}</a>
        <template v-else>
          {{ title }}
        </template>
      </h2>
    </div>
    <template v-if="pattern === 'full' && lead">
      <LeadStory :article="lead" />
      <div class="cv-ledger">
        <LedgerRow
          v-for="article in rest"
          :key="article.href"
          :article="article"
        />
      </div>
    </template>
    <div
      v-else
      class="cv-ledger"
    >
      <LedgerRow
        v-for="article in section.articles"
        :key="article.href"
        :article="article"
        dense
      />
    </div>
    <a
      v-if="section.link"
      class="cv-strip__more"
      :href="section.link.href"
    >Semua {{ section.link.label }}</a>
  </section>
</template>
