<!--
  Section `search-box` civic: pertanyaan sebagai label kotak cari (selalu
  terlihat), kotak cari yang berfungsi tanpa JavaScript, lalu Urusan cepat
  (menu `shortcuts`) di section yang sama.
-->
<script setup lang="ts">
import { CHROME_KEY } from '@framework/template-base/chrome'
import type { SectionView } from '@framework/template-kit'
import { computed, inject, useId } from 'vue'
import QuickLinks from './QuickLinks.vue'

const props = defineProps<{ section: SectionView }>()

function textProp(key: string): string | null {
  const value = props.section.props[key]
  return typeof value === 'string' && value !== '' ? value : null
}

const chrome = inject(CHROME_KEY, null)
const id = useId()
const label = computed(() => chrome?.value.site.searchLabel ?? 'Cari artikel')
const title = computed(() => textProp('title') ?? label.value)
const hint = computed(() => textProp('hint'))
const shortcuts = computed(() => chrome?.value.menus['shortcuts'] ?? [])
</script>

<template>
  <section
    class="section cv-ask"
    :aria-labelledby="`${id}-title`"
  >
    <h2
      :id="`${id}-title`"
      class="cv-ask__title"
    >
      <label :for="`${id}-q`">{{ title }}</label>
    </h2>
    <form
      class="cv-ask__form"
      role="search"
      method="get"
      :action="chrome?.site.searchHref ?? '/search'"
    >
      <input
        :id="`${id}-q`"
        type="search"
        name="q"
        enterkeyhint="search"
        autocomplete="off"
        :placeholder="chrome?.site.searchPlaceholder ?? undefined"
      >
      <button type="submit">
        Cari
      </button>
    </form>
    <p
      v-if="hint"
      class="cv-ask__hint"
    >
      {{ hint }}
    </p>
    <QuickLinks :items="shortcuts" />
  </section>
</template>
