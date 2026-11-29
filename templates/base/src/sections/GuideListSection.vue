<script setup lang="ts">
import TitleText from '../components/TitleText.vue'
import type { SectionView } from '@framework/template-kit'
import { computed } from 'vue'
import SectionHeading from './SectionHeading.vue'
import { textProp } from './props'

// Daftar panduan: judul + rubrik, label fakta kunci (biaya) di kanan.
// Satu baris penuh bisa diketuk; tanpa gambar dan ikon.
const props = defineProps<{ section: SectionView; index: number }>()
const title = computed(() => textProp(props.section, 'title') ?? 'Urusan paling dicari')
</script>

<template>
  <section
    v-if="section.articles.length > 0"
    class="section section--guide-list"
    :aria-labelledby="`section-${index}-title`"
  >
    <SectionHeading
      :id="`section-${index}-title`"
      :text="title"
      :link="section.link"
    />
    <ul class="guide-list">
      <li
        v-for="article in section.articles"
        :key="article.href"
        class="guide-list__item"
      >
        <a
          class="guide-list__link"
          :href="article.href"
        >
          <span class="guide-list__title"><TitleText :text="article.title" /></span>
          <span class="guide-list__category">{{ article.category.label }}</span>
          <span
            v-if="article.keyFact"
            class="guide-list__fact"
          ><span class="visually-hidden">{{ article.keyFact.label }}: </span>{{ article.keyFact.value }}</span>
        </a>
      </li>
    </ul>
  </section>
</template>
