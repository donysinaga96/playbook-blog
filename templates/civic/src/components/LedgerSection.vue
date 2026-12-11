<!--
  Section `latest-grid` civic: ledger (baris, bukan kartu). Judul di kiri dan
  daftar di kanan pada layar lebar; satu kolom di HP.
-->
<script setup lang="ts">
import type { SectionView } from '@framework/template-kit'
import { computed } from 'vue'
import LedgerRow from './LedgerRow.vue'

const props = defineProps<{ section: SectionView, index: number }>()

const title = computed(() => {
  const own = props.section.props['title']
  return typeof own === 'string' && own !== '' ? own : 'Terbaru'
})
</script>

<template>
  <section
    v-if="section.articles.length > 0"
    class="section cv-latest"
    :aria-labelledby="`section-${index}-title`"
  >
    <h2
      :id="`section-${index}-title`"
      class="cv-latest__title"
    >
      <a
        v-if="section.link"
        :href="section.link.href"
      >{{ title }}</a>
      <template v-else>
        {{ title }}
      </template>
    </h2>
    <div class="cv-ledger">
      <LedgerRow
        v-for="article in section.articles"
        :key="article.href"
        :article="article"
      />
    </div>
  </section>
</template>
