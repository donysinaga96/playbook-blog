<script setup lang="ts">
import type { SectionView } from '@framework/template-kit'
import { computed, inject } from 'vue'
import { CHROME_KEY } from '../chrome'
import { textProp } from './props'

// Kotak cari besar (form GET ke halaman cari, berfungsi tanpa JavaScript).
const props = defineProps<{ section: SectionView; index: number }>()
const chrome = inject(CHROME_KEY, null)
const label = computed(() => chrome?.value.site.searchLabel ?? 'Cari artikel')
// Judul bawaan = label cari site; portal panduan mengisi judul sendiri di layout.
const title = computed(() => textProp(props.section, 'title') ?? label.value)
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
      >{{ label }}</label>
      <div class="search-box__row">
        <input
          :id="inputId"
          type="search"
          name="q"
          enterkeyhint="search"
          autocomplete="off"
          :placeholder="chrome?.site.searchPlaceholder ?? undefined"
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
