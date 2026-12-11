<!--
  404 civic: tanpa path mentah. Kotak cari, papan maskot (bila ada), Urusan
  cepat, rubrik, dan tautan beranda. Di layar lebar maskot di kolom kanan.
-->
<script setup lang="ts">
import { CHROME_KEY } from '@framework/template-base/chrome'
import { mascotSlot } from '@framework/template-base/mascot'
import type { NotFoundView } from '@framework/template-kit'
import { computed, inject } from 'vue'
import QuickLinks from '../components/QuickLinks.vue'
import RubricLinks from '../components/RubricLinks.vue'
import SearchForm from '../components/SearchForm.vue'
import SpeechBoard from '../components/SpeechBoard.vue'

defineProps<{ vm: NotFoundView }>()

const chrome = inject(CHROME_KEY, null)
const mascot = computed(() => mascotSlot(chrome?.value.mascot, 'notFound', 'surprised'))
const shortcuts = computed(() => chrome?.value.menus['shortcuts'] ?? [])
</script>

<template>
  <div
    class="view view--not-found cv-list cv-lost"
    :class="{ 'cv-lost--mascot': mascot }"
  >
    <div class="cv-lost__head">
      <h1 class="cv-list__title">
        Halaman tidak ditemukan
      </h1>
      <p class="cv-list__lead">
        Alamat ini mungkin sudah dipindah atau salah ketik.
      </p>
      <SearchForm
        :action="chrome?.site.searchHref ?? '/search'"
        :label="chrome?.site.searchLabel ?? 'Cari artikel'"
        :placeholder="chrome?.site.searchPlaceholder"
      />
    </div>
    <SpeechBoard
      v-if="mascot"
      class="cv-speech--large cv-lost__mascot"
      :entry="mascot"
      loading="eager"
    />
    <div class="cv-lost__ways">
      <QuickLinks
        :items="shortcuts"
        heading
      />
      <RubricLinks
        :chrome="chrome ?? undefined"
        label="Rubrik"
      />
      <p class="cv-lost__home">
        <a :href="chrome?.site.homeHref ?? '/'">Kembali ke beranda</a>
      </p>
    </div>
  </div>
</template>
