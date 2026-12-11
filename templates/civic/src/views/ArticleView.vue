<!--
  Artikel civic (FINAL-DESIGN-SPEC 7.2). Urutan HP: breadcrumb, h1, ringkasan,
  meta + satu tombol Bagikan, Intinya, gambar, "Di artikel ini", isi (urutan
  render sama dengan base), "Langkah berikutnya", bagikan, baca juga, sumber,
  tag. Di desktop meta di kolom kiri dan daftar isi di kolom kanan.
  Block, sumber, dan iklan memakai komponen base apa adanya.
-->
<script setup lang="ts">
import { readingMinutes, splitArticle, tocItems } from '@framework/template-base/article'
import { CHROME_KEY, OPTIONS_KEY } from '@framework/template-base/chrome'
import AdSlot from '@framework/template-base/components/AdSlot.vue'
import ArticleReferences from '@framework/template-base/components/ArticleReferences.vue'
import BlockRenderer from '@framework/template-base/components/BlockRenderer.vue'
import BreadcrumbNav from '@framework/template-base/components/BreadcrumbNav.vue'
import ImageCredit from '@framework/template-base/components/ImageCredit.vue'
import RelatedGuides from '@framework/template-base/components/RelatedGuides.vue'
import SmartImage from '@framework/template-base/components/SmartImage.vue'
import TitleText from '@framework/template-base/components/TitleText.vue'
import { articleMascotSlot } from '@framework/template-base/mascot'
import type { ArticleView } from '@framework/template-kit'
import { computed, inject, ref } from 'vue'
import ArticleToc from '../components/ArticleToc.vue'
import CopyLink from '../components/CopyLink.vue'
import NextSteps from '../components/NextSteps.vue'
import { useReading } from '../components/reading'
import SectionBar from '../components/SectionBar.vue'
import ShareAction from '../components/ShareAction.vue'
import type { CivicOptions } from '../manifest'

const props = defineProps<{ vm: ArticleView }>()

/** Kebijakan iklan: maskot tidak ditampilkan bila terlalu dekat slot iklan. */
const MASCOT_MIN_BLOCKS_AFTER_AD = 4

const chrome = inject(CHROME_KEY, null)
const options = inject(OPTIONS_KEY, null)

const minutes = computed(() => readingMinutes(props.vm))
const toc = computed(() => tocItems(props.vm.blocks))
const layout = computed(() => splitArticle(props.vm))

const title = ref<unknown>(null)
const { past, activeId } = useReading(title, () => toc.value.map((item) => item.id))

/** Hanya artikel panduan (ber-Intinya) yang menawarkan sumber. */
const source = computed(() => {
  const facts = layout.value.lead[0]
  if (facts?.type !== 'facts') return null
  if (facts.source) return { ...facts.source, official: true }
  const first = props.vm.references[0]
  return first ? { label: first.title, url: first.url, official: false } : null
})

const mascot = computed(() => {
  const data = chrome?.value.mascot
  if (!data) return null
  if (chrome?.value.ads?.slots['in-article'] && layout.value.rest.length < MASCOT_MIN_BLOCKS_AFTER_AD) return null
  // Rubrik beserta induknya: satu saja yang terdaftar sudah berlaku.
  const slugs = [...props.vm.breadcrumb.slice(1, -1), props.vm.category]
    .map(({ href }) => href.replace(/[?#].*$/, '').replace(/\/$/, '').split('/').pop() ?? '')
  const slug = slugs.find((s) => data.noMascotCategories.includes(s))
    ?? slugs.find((s) => data.seriousCategories.includes(s))
    ?? slugs.at(-1)
  return articleMascotSlot(data, slug ?? null)
})

const editorialHref = computed(() => (options?.value as Partial<CivicOptions> | undefined)?.copy?.editorialHref ?? '')
</script>

<template>
  <article
    class="view view--article cv-article"
    :class="`article--${vm.format}`"
  >
    <div class="cv-article__crumb">
      <BreadcrumbNav :items="vm.breadcrumb" />
    </div>
    <h1
      ref="title"
      class="article__title cv-article__title"
    >
      <TitleText :text="vm.title" />
    </h1>
    <p
      v-if="vm.excerpt"
      class="article__excerpt cv-article__excerpt"
    >
      {{ vm.excerpt }}
    </p>
    <div class="cv-article__meta">
      <div class="cv-meta">
        <a
          v-if="vm.author"
          class="cv-meta__author"
          :href="vm.author.href"
          rel="author"
        >{{ vm.author.label }}</a>
        <time :datetime="vm.publishedAt.iso">{{ vm.publishedAt.label }}</time>
        <span>{{ minutes }} menit baca</span>
        <span v-if="vm.updatedAt">Diperbarui <time :datetime="vm.updatedAt.iso">{{ vm.updatedAt.label }}</time></span>
        <ShareAction
          class="cv-meta__share"
          :url="vm.shareUrl"
          :title="vm.title"
        />
        <CopyLink
          class="cv-meta__rail"
          :url="vm.shareUrl"
          :title="vm.title"
        />
      </div>
    </div>

    <div class="cv-article__body">
      <BlockRenderer
        v-if="layout.lead.length > 0"
        :blocks="layout.lead"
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
      <ArticleToc
        v-if="toc.length > 0"
        :items="toc"
        :active-id="activeId"
      />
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
      <NextSteps
        :source="source"
        :practice="vm.practice ?? null"
        :mascot="mascot"
        :site="chrome?.site ?? null"
      />
      <CopyLink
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
      <p
        v-if="editorialHref"
        class="cv-article__method"
      >
        <a :href="editorialHref">Cara kami menulis</a>
      </p>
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
      class="cv-article__rail"
      aria-label="Navigasi artikel"
    >
      <div class="cv-rail">
        <h2 class="cv-toc__title">
          Daftar isi
        </h2>
        <nav aria-label="Daftar isi">
          <ol class="article__toc-list">
            <li
              v-for="item in toc"
              :key="item.id"
              :class="{ 'article__toc-item--sub': item.level >= 3 }"
            >
              <a
                :href="`#${item.id}`"
                :aria-current="item.id === activeId ? 'location' : undefined"
              >{{ item.text }}</a>
            </li>
          </ol>
        </nav>
      </div>
    </aside>

    <SectionBar
      v-if="toc.length > 0"
      :items="toc"
      :visible="past"
      :active-id="activeId"
    />
  </article>
</template>
