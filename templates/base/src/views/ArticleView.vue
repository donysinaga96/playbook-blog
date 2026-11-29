<script setup lang="ts">
import type { ArticleView } from '@framework/template-kit'
import { computed } from 'vue'
import BlockRenderer from '../components/BlockRenderer.vue'
import ArticleReferences from '../components/ArticleReferences.vue'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import ImageCredit from '../components/ImageCredit.vue'
import RelatedGuides from '../components/RelatedGuides.vue'
import SmartImage from '../components/SmartImage.vue'

const props = defineProps<{ vm: ArticleView }>()

/** Saran yang ditaruh di tengah artikel; sisanya menjadi "Baca juga". */
const INLINE_RELATED = 2

/**
 * Body dipecah tepat setelah paragraf pertama agar 1-2 panduan serupa
 * terlihat di layar pertama/kedua HP. Bila paragraf pertama adalah block
 * terakhir (atau tidak ada paragraf), semua saran pindah ke "Baca juga".
 */
const layout = computed(() => {
  const { blocks, related } = props.vm
  const first = blocks.findIndex((b) => b.type === 'paragraph')
  const split = first >= 0 && first < blocks.length - 1 ? first + 1 : blocks.length
  const inline = split < blocks.length ? related.slice(0, INLINE_RELATED) : []
  return {
    before: blocks.slice(0, split),
    after: blocks.slice(split),
    inline,
    more: related.slice(inline.length),
  }
})
</script>

<template>
  <article
    class="view view--article article"
    :class="`article--${vm.format}`"
  >
    <BreadcrumbNav :items="vm.breadcrumb" />
    <header class="article__header">
      <a
        class="article__category"
        :href="vm.category.href"
      >{{ vm.category.label }}</a>
      <h1 class="article__title">
        {{ vm.title }}
      </h1>
      <p
        v-if="vm.excerpt"
        class="article__excerpt"
      >
        {{ vm.excerpt }}
      </p>
      <p class="article__meta">
        <a
          v-if="vm.author"
          class="article__author"
          :href="vm.author.href"
          rel="author"
        >{{ vm.author.label }}</a>
        <time :datetime="vm.publishedAt.iso">{{ vm.publishedAt.label }}</time>
        <span
          v-if="vm.updatedAt"
          class="article__updated"
        >Diperbarui <time :datetime="vm.updatedAt.iso">{{ vm.updatedAt.label }}</time></span>
      </p>
    </header>
    <figure
      v-if="vm.image"
      class="article__image"
    >
      <SmartImage
        :image="vm.image"
        ratio="16/9"
        loading="eager"
      />
      <figcaption v-if="vm.image.caption || vm.image.credit || vm.image.sourceUrl">
        {{ vm.image.caption }}
        <ImageCredit :image="vm.image" />
      </figcaption>
    </figure>
    <BlockRenderer :blocks="layout.before" />
    <RelatedGuides
      v-if="layout.inline.length > 0"
      :items="layout.inline"
      title="Mungkin ini yang Anda cari"
      heading-id="panduan-serupa"
      variant="inline"
    />
    <BlockRenderer
      v-if="layout.after.length > 0"
      :blocks="layout.after"
    />
    <RelatedGuides
      v-if="layout.more.length > 0"
      :items="layout.more"
      title="Baca juga"
      heading-id="baca-juga"
      variant="list"
    />
    <ArticleReferences
      v-if="vm.references.length > 0"
      :items="vm.references"
    />
    <footer
      v-if="vm.tags.length > 0"
      class="article__tags"
    >
      <ul aria-label="Tag">
        <li
          v-for="tag in vm.tags"
          :key="tag.href"
        >
          <a
            :href="tag.href"
            rel="tag"
          >{{ tag.label }}</a>
        </li>
      </ul>
    </footer>
  </article>
</template>
