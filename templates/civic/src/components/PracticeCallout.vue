<!--
  Band ajakan latihan (section `practice-callout`): satu-satunya band biru tua
  di beranda. Teks ajakan, tombol, dan pemandu berasal dari data site
  (view model `practice`); tanpa data, tidak merender apa pun. Skor tersimpan
  di perangkat tidak ditampilkan di sini (hindari pergeseran tata letak).
  Foto pemandu dekoratif; nama dan kode tes selalu teks.
-->
<script setup lang="ts">
import { GUIDE_PORTRAIT_SIZE, guidePortraits } from '@framework/template-base/guide-portraits'
import type { PracticePromoView, SectionView } from '@framework/template-kit'
import { computed, useId } from 'vue'

const props = defineProps<{
  section: SectionView
  practice: PracticePromoView | null | undefined
}>()

const id = useId()
const title = computed(() => {
  const own = props.section.props['title']
  return typeof own === 'string' && own !== '' ? own : 'Latihan soal'
})
</script>

<template>
  <section
    v-if="practice"
    class="section cv-academy"
    :aria-labelledby="`${id}-title`"
  >
    <div class="cv-academy__inner">
      <div class="cv-academy__text">
        <p
          v-if="practice.eyebrow"
          class="cv-academy__eyebrow"
        >
          {{ practice.eyebrow }}
        </p>
        <h2
          :id="`${id}-title`"
          class="cv-academy__title"
        >
          {{ title }}
        </h2>
        <p class="cv-academy__lead">
          {{ practice.label }}
        </p>
        <a
          class="cv-academy__cta"
          :href="practice.href"
        >{{ practice.cta }}</a>
      </div>
      <ul class="cv-academy__guides">
        <li
          v-for="set in practice.sets"
          :key="set.key"
          class="cv-academy__guide"
        >
          <img
            :src="guidePortraits[set.guide.character]"
            alt=""
            :width="GUIDE_PORTRAIT_SIZE.width"
            :height="GUIDE_PORTRAIT_SIZE.height"
            loading="lazy"
            decoding="async"
          >
          <span class="cv-academy__guide-name">{{ set.guide.name }}</span>
          <span class="cv-academy__guide-set">{{ set.code }}</span>
        </li>
      </ul>
    </div>
    <div
      v-if="section.articles.length > 0"
      class="cv-academy__reads"
    >
      <p class="cv-academy__reads-title">
        {{ section.link ? `Bacaan terbaru: ${section.link.label}` : 'Bacaan terbaru' }}
      </p>
      <ul>
        <li
          v-for="article in section.articles"
          :key="article.href"
        >
          <a :href="article.href">{{ article.title }}</a>
        </li>
      </ul>
      <a
        v-if="section.link"
        class="cv-academy__more"
        :href="section.link.href"
      >Semua {{ section.link.label }}</a>
    </div>
  </section>
</template>
