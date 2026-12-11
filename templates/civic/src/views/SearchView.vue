<!--
  Pencarian civic. Ada hasil: ledger, tanpa maskot dan tanpa angka total. Tanpa
  hasil: kalimat bantu (di papan maskot bila ada), Urusan cepat, dan rubrik.
-->
<script setup lang="ts">
import { CHROME_KEY } from '@framework/template-base/chrome'
import AdSlot from '@framework/template-base/components/AdSlot.vue'
import { mascotSlot } from '@framework/template-base/mascot'
import type { SearchView } from '@framework/template-kit'
import { computed, inject } from 'vue'
import CivicPagination from '../components/CivicPagination.vue'
import LedgerRow from '../components/LedgerRow.vue'
import QuickLinks from '../components/QuickLinks.vue'
import RubricLinks from '../components/RubricLinks.vue'
import SearchForm from '../components/SearchForm.vue'
import SpeechBoard from '../components/SpeechBoard.vue'

const props = defineProps<{ vm: SearchView }>()

const chrome = inject(CHROME_KEY, null)
const empty = computed(() => props.vm.query !== '' && props.vm.articles.length === 0)
const mascot = computed(() => (empty.value ? mascotSlot(chrome?.value.mascot, 'searchEmpty', 'confused') : null))
const shortcuts = computed(() => chrome?.value.menus['shortcuts'] ?? [])
</script>

<template>
  <div class="view view--search cv-list cv-results">
    <h1 class="cv-list__title">
      Cari
    </h1>
    <SearchForm
      :action="vm.action"
      label="Kata kunci"
      :value="vm.query"
      :placeholder="chrome?.site.searchPlaceholder"
    />
    <template v-if="vm.articles.length > 0 && vm.query">
      <p
        class="cv-results__summary"
        role="status"
      >
        Hasil untuk “{{ vm.query }}”
      </p>
      <h2 class="visually-hidden">
        Artikel
      </h2>
      <div class="cv-ledger">
        <LedgerRow
          v-for="article in vm.articles"
          :key="article.href"
          :article="article"
        />
      </div>
      <AdSlot position="listing" />
      <CivicPagination :pagination="vm.pagination" />
    </template>
    <template v-else>
      <template v-if="empty">
        <div role="status">
          <h2 class="cv-list__heading">
            Belum ketemu “{{ vm.query }}”
          </h2>
        </div>
        <SpeechBoard
          v-if="mascot"
          class="cv-speech--large"
          :entry="mascot"
          loading="eager"
        />
        <p
          v-else
          class="cv-list__lead"
        >
          Coba kata yang lebih umum, periksa ejaan, atau pilih urusan di bawah.
        </p>
      </template>
      <QuickLinks
        :items="shortcuts"
        heading
      />
      <RubricLinks :chrome="chrome ?? undefined" />
    </template>
  </div>
</template>
