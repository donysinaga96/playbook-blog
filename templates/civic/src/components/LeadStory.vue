<!--
  Artikel utama: gambar 16:9 (bila ada), kategori, judul display, ringkasan,
  dan baris Intinya pertama yang distabilo (keyFact). Tanpa gambar, tidak
  memesan kolom gambar. Gambar dimuat segera hanya bila `eager` (section
  pertama di halaman); selain itu lazy dengan ukuran eksplisit (CLS 0).
-->
<script setup lang="ts">
import SmartImage from '@framework/template-base/components/SmartImage.vue'
import TitleText from '@framework/template-base/components/TitleText.vue'
import type { ArticleCardView } from '@framework/template-kit'

withDefaults(defineProps<{
  article: ArticleCardView
  eager?: boolean
}>(), { eager: false })
</script>

<template>
  <article
    class="cv-lead"
    :class="{ 'cv-lead--plain': !article.image }"
  >
    <a
      v-if="article.image"
      class="cv-lead__media"
      :href="article.href"
      tabindex="-1"
      aria-hidden="true"
    >
      <SmartImage
        :image="article.image"
        ratio="16/9"
        :loading="eager ? 'eager' : 'lazy'"
        sizes="(min-width: 62.5rem) 44rem, 100vw"
      />
    </a>
    <div class="cv-lead__body">
      <p class="cv-lead__category">
        {{ article.category.label }}
      </p>
      <h3 class="cv-lead__title">
        <a :href="article.href"><TitleText :text="article.title" /></a>
      </h3>
      <p
        v-if="article.excerpt"
        class="cv-lead__excerpt"
      >
        {{ article.excerpt }}
      </p>
      <p
        v-if="article.keyFact"
        class="cv-lead__fact"
      >
        {{ article.keyFact.label }}: <mark>{{ article.keyFact.value }}</mark>
      </p>
      <p class="cv-lead__date">
        <time :datetime="article.publishedAt.iso">{{ article.publishedAt.label }}</time>
      </p>
    </div>
  </article>
</template>
