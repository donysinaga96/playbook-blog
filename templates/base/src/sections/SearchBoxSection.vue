<script setup lang="ts">
import type { SectionView } from '@framework/template-kit'
import { computed, inject } from 'vue'
import { CHROME_KEY } from '../chrome'
import { textProp } from './props'

// Kotak cari besar (form GET ke halaman cari, berfungsi tanpa JavaScript).
const props = defineProps<{ section: SectionView; index: number }>()
const chrome = inject(CHROME_KEY, null)
const title = computed(() => textProp(props.section, 'title') ?? 'Mau mengurus apa hari ini?')
const hint = computed(() => textProp(props.section, 'hint'))
const inputId = computed(() => `section-${props.index}-q`)
</script>

<template>
  <section
    class="section section--search-box search-box"
    :aria-labelledby="`section-${index}-title`"
  >
    <h2
      :id="`section-${index}-title`"
      class="search-box__title"
    >
      {{ title }}
    </h2>
    <form
      class="search-box__form"
      role="search"
      method="get"
      :action="chrome?.site.searchHref ?? '/search'"
    >
      <label
        class="search-box__label"
        :for="inputId"
      >Cari panduan atau berita</label>
      <div class="search-box__row">
        <input
          :id="inputId"
          type="search"
          name="q"
          enterkeyhint="search"
          autocomplete="off"
          placeholder="Contoh: paspor, SKCK, cek bansos"
        >
        <button type="submit">
          Cari
        </button>
      </div>
    </form>
    <p
      v-if="hint"
      class="search-box__hint"
    >
      {{ hint }}
    </p>
  </section>
</template>
