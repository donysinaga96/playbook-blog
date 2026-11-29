<!--
  Indeks berita: semua artikel per hari (zona waktu site), terbaru dulu.
  Judul saja tanpa gambar agar ringan di HP; jam terbit di kiri, rubrik di
  bawah judul. Satu baris judul bisa diketuk penuh.
-->
<script setup lang="ts">
import type { ArchiveView } from '@framework/template-kit'
import AdSlot from '../components/AdSlot.vue'
import PaginationNav from '../components/PaginationNav.vue'

defineProps<{ vm: ArchiveView }>()
</script>

<template>
  <div class="view view--archive">
    <header class="listing__header">
      <h1 class="listing__title">
        {{ vm.title }}
      </h1>
    </header>
    <p
      v-if="vm.days.length === 0"
      class="article-list__empty"
    >
      Belum ada artikel.
    </p>
    <section
      v-for="group in vm.days"
      :key="group.day.iso"
      class="archive__day"
      :aria-labelledby="`hari-${group.day.iso}`"
    >
      <h2
        :id="`hari-${group.day.iso}`"
        class="archive__date"
      >
        <time :datetime="group.day.iso">{{ group.day.label }}</time>
      </h2>
      <ol class="archive__list">
        <li
          v-for="entry in group.entries"
          :key="entry.article.href"
          class="archive__item"
        >
          <time
            class="archive__time"
            :datetime="entry.time.iso"
          >{{ entry.time.label }}</time>
          <div class="archive__body">
            <a
              class="archive__title"
              :href="entry.article.href"
            >{{ entry.article.title }}</a>
            <a
              class="archive__category"
              :href="entry.article.category.href"
            >{{ entry.article.category.label }}</a>
          </div>
        </li>
      </ol>
    </section>
    <AdSlot position="listing" />
    <PaginationNav :pagination="vm.pagination" />
  </div>
</template>
