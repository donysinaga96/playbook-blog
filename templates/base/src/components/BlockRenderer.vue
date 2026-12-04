<!--
  Isi artikel/halaman (block body v1-v3). Teks selalu polos dan dirender lewat
  interpolasi Vue (di-escape), tidak pernah v-html.

  Lembar Intinya (facts, v3): tabel dua kolom bergaya formulir; isi yang
  ditandai highlight diberi stabilo (<mark>), sumber resmi di baris akhir.

  Embed: iframe hanya dari `embedSrc` yang dibangun core (domain dikenal,
  bukan HTML penulis), dengan sandbox. Tanpa embedSrc (mis. X) tampil
  sebagai tautan keluar.

  Tipe block yang tidak dikenal tidak cocok dengan cabang mana pun, jadi
  tidak merender apa-apa. Core sudah membuangnya dan mencatatnya ke log.
-->
<script setup lang="ts">
import type { BlockView } from '@framework/template-kit'
import ImageCredit from './ImageCredit.vue'
import SmartImage from './SmartImage.vue'

withDefaults(defineProps<{
  blocks: BlockView[]
  /** Posisi block pertama di body; menjaga id unik bila body dirender dalam beberapa bagian. */
  offset?: number
}>(), { offset: 0 })

const PROVIDER_LABEL: Record<Extract<BlockView, { type: 'embed' }>['provider'], string> = {
  youtube: 'YouTube',
  vimeo: 'Vimeo',
  x: 'X',
}
</script>

<template>
  <div class="prose">
    <template
      v-for="(block, index) in blocks"
      :key="index"
    >
      <p v-if="block.type === 'paragraph'">
        {{ block.text }}
      </p>
      <component
        :is="`h${block.level}`"
        v-else-if="block.type === 'heading'"
        :id="`bagian-${offset + index}`"
      >
        {{ block.text }}
      </component>
      <figure
        v-else-if="block.type === 'image'"
        class="prose__figure"
      >
        <SmartImage
          :image="block.image"
          sizes="(min-width: 45rem) 44rem, 100vw"
        />
        <!-- Keterangan block menimpa keterangan bawaan media (pustaka media). -->
        <figcaption v-if="block.caption || block.image.caption || block.image.credit || block.image.sourceUrl">
          {{ block.caption || block.image.caption }}
          <ImageCredit :image="block.image" />
        </figcaption>
      </figure>
      <blockquote v-else-if="block.type === 'quote'">
        <p>{{ block.text }}</p>
        <footer v-if="block.cite">
          <cite>{{ block.cite }}</cite>
        </footer>
      </blockquote>
      <ol v-else-if="block.type === 'list' && block.style === 'numbered'">
        <li
          v-for="(item, i) in block.items"
          :key="i"
        >
          {{ item }}
        </li>
      </ol>
      <ul v-else-if="block.type === 'list'">
        <li
          v-for="(item, i) in block.items"
          :key="i"
        >
          {{ item }}
        </li>
      </ul>
      <figure
        v-else-if="block.type === 'embed' && block.embedSrc"
        class="prose__embed prose__embed--frame"
      >
        <iframe
          :src="block.embedSrc"
          :title="`Video ${PROVIDER_LABEL[block.provider]}`"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowfullscreen
          referrerpolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        />
        <figcaption>
          <a
            :href="block.url"
            target="_blank"
            rel="noopener noreferrer nofollow"
          >Tonton di sumber asli ({{ PROVIDER_LABEL[block.provider] }})</a>
        </figcaption>
      </figure>
      <p
        v-else-if="block.type === 'link'"
        class="prose__link"
      >
        <a
          :href="block.url"
          v-bind="block.kind === 'web' ? { target: '_blank', rel: 'noopener noreferrer' } : {}"
        >{{ block.label }}</a>
        <span
          v-if="block.description"
          class="prose__link-description"
        >{{ block.description }}</span>
      </p>
      <section
        v-else-if="block.type === 'facts'"
        class="facts"
        :aria-labelledby="`intinya-${offset + index}`"
      >
        <h2
          :id="`intinya-${offset + index}`"
          class="facts__title"
        >
          {{ block.title }}
        </h2>
        <dl class="facts__list">
          <template
            v-for="(item, i) in block.items"
            :key="i"
          >
            <dt>{{ item.label }}</dt>
            <dd>
              <mark v-if="item.highlight">{{ item.value }}</mark>
              <template v-else>
                {{ item.value }}
              </template>
              <span
                v-if="item.note"
                class="facts__note"
              >{{ item.note }}</span>
            </dd>
          </template>
        </dl>
        <p
          v-if="block.source"
          class="facts__source"
        >
          Sumber resmi:
          <a
            :href="block.source.url"
            target="_blank"
            rel="noopener noreferrer"
          >{{ block.source.label }}</a>
        </p>
      </section>
      <p
        v-else-if="block.type === 'embed'"
        class="prose__embed"
      >
        <a
          :href="block.url"
          target="_blank"
          rel="noopener noreferrer nofollow"
        >Lihat di {{ PROVIDER_LABEL[block.provider] }}</a>
      </p>
    </template>
  </div>
</template>
