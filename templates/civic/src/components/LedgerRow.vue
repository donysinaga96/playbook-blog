<!--
  Baris ledger: kategori + tanggal, judul, keyFact distabilo, dan gambar kecil
  di kanan bila ada. Tanpa gambar baris tetap utuh. Seluruh baris bisa diketuk
  lewat tautan judul (::after menutupi baris). `dense` = tanpa gambar dan
  tanpa keyFact (judul + tanggal).
-->
<script setup lang="ts">
import SmartImage from '@framework/template-base/components/SmartImage.vue'
import TitleText from '@framework/template-base/components/TitleText.vue'
import type { ArticleCardView } from '@framework/template-kit'

withDefaults(defineProps<{
  article: ArticleCardView
  dense?: boolean
}>(), { dense: false })
</script>

<template>
  <article
    class="cv-row"
    :class="{ 'cv-row--dense': dense }"
  >
    <div class="cv-row__main">
      <p class="cv-row__meta">
        <span class="cv-row__category">{{ article.category.label }}</span>
        <time :datetime="article.publishedAt.iso">{{ article.publishedAt.label }}</time>
      </p>
      <h3 class="cv-row__title">
        <a
          class="cv-row__link"
          :href="article.href"
        ><TitleText :text="article.title" /></a>
      </h3>
      <p
        v-if="!dense && article.keyFact"
        class="cv-row__fact"
      >
        {{ article.keyFact.label }}: <mark>{{ article.keyFact.value }}</mark>
      </p>
    </div>
    <div
      v-if="!dense && article.image"
      class="cv-row__thumb"
      aria-hidden="true"
    >
      <SmartImage
        :image="article.image"
        ratio="1/1"
        loading="lazy"
        sizes="(min-width: 62.5rem) 8rem, 5.5rem"
      />
    </div>
  </article>
</template>
