<script setup lang="ts">
import TitleText from '../components/TitleText.vue'
import type { ArticleView } from '@framework/template-kit'
import { computed } from 'vue'
import { readingMinutes, splitArticle, tocItems } from '../article'
import BlockRenderer from '../components/BlockRenderer.vue'
import ArticleReferences from '../components/ArticleReferences.vue'
import AdSlot from '../components/AdSlot.vue'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import ImageCredit from '../components/ImageCredit.vue'
import RelatedGuides from '../components/RelatedGuides.vue'
import ShareButtons from '../components/ShareButtons.vue'
import SmartImage from '../components/SmartImage.vue'

const props = defineProps<{ vm: ArticleView }>()

const minutes = computed(() => readingMinutes(props.vm))
const toc = computed(() => tocItems(props.vm.blocks))

const authorInitial = computed(() => {
  const label = props.vm.author?.label.trim()
  return label ? label.charAt(0).toUpperCase() : ''
})

const layout = computed(() => splitArticle(props.vm))
</script>

<template>
  <article
    class="view view--article article"
    :class="[`article--${vm.format}`, { 'article--with-rail': toc.length > 0 }]"
  >
    <div class="article__main">
      <BreadcrumbNav :items="vm.breadcrumb" />
      <header class="article__header">
        <a
          class="article__category"
          :href="vm.category.href"
        >{{ vm.category.label }}</a>
        <h1 class="article__title">
          <TitleText :text="vm.title" />
        </h1>
        <p
          v-if="vm.excerpt"
          class="article__excerpt"
        >
          {{ vm.excerpt }}
        </p>
        <div class="article__meta">
          <a
            v-if="vm.author"
            class="article__author"
            :href="vm.author.href"
            rel="author"
          >
            <span
              class="article__avatar"
              aria-hidden="true"
            >{{ authorInitial }}</span>
            <span>{{ vm.author.label }}</span>
          </a>
          <time :datetime="vm.publishedAt.iso">{{ vm.publishedAt.label }}</time>
          <span class="article__reading-time">{{ minutes }} menit baca</span>
          <span
            v-if="vm.updatedAt"
            class="article__updated"
          >Diperbarui <time :datetime="vm.updatedAt.iso">{{ vm.updatedAt.label }}</time></span>
        </div>
      </header>
      <BlockRenderer
        v-if="layout.lead.length > 0"
        :blocks="layout.lead"
      />
      <ShareButtons
        :url="vm.shareUrl"
        :title="vm.title"
      />
      <figure
        v-if="vm.image"
        class="article__image"
      >
        <SmartImage
          :image="vm.image"
          ratio="16/9"
          loading="eager"
          sizes="(min-width: 45rem) 44rem, 100vw"
        />
        <figcaption v-if="vm.image.caption || vm.image.credit || vm.image.sourceUrl">
          {{ vm.image.caption }}
          <ImageCredit :image="vm.image" />
        </figcaption>
      </figure>
      <details
        v-if="toc.length > 0"
        class="article__toc"
      >
        <summary class="article__toc-toggle">
          Daftar isi artikel
        </summary>
        <nav aria-label="Daftar isi">
          <ol class="article__toc-list">
            <li
              v-for="item in toc"
              :key="item.id"
              :class="{ 'article__toc-item--sub': item.level >= 3 }"
            >
              <a :href="`#${item.id}`">{{ item.text }}</a>
            </li>
          </ol>
        </nav>
      </details>
      <BlockRenderer
        :blocks="layout.before"
        :offset="layout.lead.length"
      />
      <RelatedGuides
        v-if="layout.inline.length > 0"
        :items="layout.inline"
        title="Mungkin ini yang Anda cari"
        heading-id="artikel-terkait"
        variant="inline"
      />
      <BlockRenderer
        v-if="layout.after.length > 0"
        :blocks="layout.after"
        :offset="layout.afterOffset"
      />
      <AdSlot position="in-article" />
      <BlockRenderer
        v-if="layout.rest.length > 0"
        :blocks="layout.rest"
        :offset="layout.restOffset"
      />
      <!-- Bagikan lagi di akhir: pembaca dari WhatsApp biasanya membagikan setelah selesai membaca. -->
      <ShareButtons
        class="share--end"
        :url="vm.shareUrl"
        :title="vm.title"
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
    </div>
    <aside
      v-if="toc.length > 0"
      class="article__rail"
      aria-label="Navigasi artikel"
    >
      <div class="article__rail-card">
        <h2 class="article__rail-title">
          Daftar isi
        </h2>
        <nav aria-label="Daftar isi">
          <ol class="article__toc-list">
            <li
              v-for="item in toc"
              :key="item.id"
              :class="{ 'article__toc-item--sub': item.level >= 3 }"
            >
              <a :href="`#${item.id}`">{{ item.text }}</a>
            </li>
          </ol>
        </nav>
      </div>
    </aside>
  </article>
</template>
