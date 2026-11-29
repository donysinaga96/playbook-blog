<script setup lang="ts">
import TitleText from './TitleText.vue'
import type { ArticleCardView } from '@framework/template-kit'
import { computed, inject } from 'vue'
import { OPTIONS_KEY } from '../chrome'
import SmartImage from './SmartImage.vue'

const props = withDefaults(defineProps<{
  article: ArticleCardView
  /** Kartu utama (lebih besar, gambar dimuat segera). */
  lead?: boolean
}>(), { lead: false })

const options = inject(OPTIONS_KEY, null)
/**
 * Lebar tampil gambar untuk memilih varian srcset. Opsi cards.image = thumb:
 * kartu daftar tampil kecil di samping judul (±6rem di HP), jadi HP cukup
 * mengunduh varian terkecil; kartu pertama deret di layar lebar bisa ±22rem.
 */
const sizes = computed(() => {
  if (props.lead) return '(min-width: 62.5rem) 50vw, 100vw'
  if (options?.value.cards.image === 'thumb') return '(min-width: 48rem) 22rem, 6rem'
  return '(min-width: 62.5rem) 22rem, (min-width: 48rem) 45vw, 100vw'
})
</script>

<template>
  <article
    class="article-card"
    :class="{ 'article-card--lead': lead, 'article-card--featured': article.isFeatured, [`article-card--${article.format}`]: true }"
  >
    <a
      v-if="article.image"
      class="article-card__media"
      :href="article.href"
      tabindex="-1"
      aria-hidden="true"
    >
      <SmartImage
        :image="article.image"
        ratio="16/9"
        :loading="lead ? 'eager' : 'lazy'"
        :sizes="sizes"
      />
    </a>
    <div class="article-card__body">
      <a
        class="article-card__category"
        :href="article.category.href"
      >{{ article.category.label }}</a>
      <h3 class="article-card__title">
        <a :href="article.href"><TitleText :text="article.title" /></a>
      </h3>
      <p
        v-if="article.excerpt"
        class="article-card__excerpt"
      >
        {{ article.excerpt }}
      </p>
      <p class="article-card__meta">
        <a
          v-if="article.author"
          class="article-card__author"
          :href="article.author.href"
        >{{ article.author.label }}</a>
        <time :datetime="article.publishedAt.iso">{{ article.publishedAt.label }}</time>
      </p>
    </div>
  </article>
</template>
