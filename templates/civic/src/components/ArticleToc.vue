<!--
  "Di artikel ini" untuk HP, di aliran dokumen dan tanpa JavaScript: sampai 6
  bagian terbuka semua; lebih dari itu sisanya di dalam <details>.
-->
<script setup lang="ts">
import type { TocItem } from '@framework/template-base/article'
import { computed, useId } from 'vue'

const props = defineProps<{ items: TocItem[], activeId?: string }>()

const VISIBLE = 6
const id = useId()
const head = computed(() => props.items.slice(0, VISIBLE))
const tail = computed(() => props.items.slice(VISIBLE))
</script>

<template>
  <nav
    class="cv-toc"
    :aria-labelledby="`${id}-title`"
  >
    <h2
      :id="`${id}-title`"
      class="cv-toc__title"
    >
      Di artikel ini
    </h2>
    <ol class="article__toc-list">
      <li
        v-for="item in head"
        :key="item.id"
        :class="{ 'article__toc-item--sub': item.level >= 3 }"
      >
        <a
          :href="`#${item.id}`"
          :aria-current="item.id === activeId ? 'location' : undefined"
        >{{ item.text }}</a>
      </li>
    </ol>
    <details
      v-if="tail.length > 0"
      class="cv-toc__more"
    >
      <summary>Lihat semua bagian ({{ items.length }})</summary>
      <ol
        class="article__toc-list"
        :start="VISIBLE + 1"
      >
        <li
          v-for="item in tail"
          :key="item.id"
          :class="{ 'article__toc-item--sub': item.level >= 3 }"
        >
          <a
            :href="`#${item.id}`"
            :aria-current="item.id === activeId ? 'location' : undefined"
          >{{ item.text }}</a>
        </li>
      </ol>
    </details>
  </nav>
</template>
