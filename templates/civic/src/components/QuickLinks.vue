<!--
  Urusan cepat: tautan dari menu `shortcuts` sebagai tab stabilo (tanpa nomor,
  tanpa pill), dua kolom di HP. Diukur di 320x568: keenam pintu muat di layar
  pertama, jadi tidak diringkas (D3.10). Tanpa item: tidak merender apa pun.
-->
<script setup lang="ts">
import type { MenuItemView } from '@framework/template-kit'
import { useId } from 'vue'

withDefaults(defineProps<{
  items: MenuItemView[]
  label?: string
  /** Label sebagai h2 (halaman cari kosong dan 404). */
  heading?: boolean
}>(), { label: 'Urusan cepat', heading: false })

const labelId = useId()

function rel(item: MenuItemView): string | undefined {
  return item.external || item.openInNewTab ? 'noopener noreferrer' : undefined
}
</script>

<template>
  <nav
    v-if="items.length > 0"
    class="cv-doors"
    :aria-labelledby="labelId"
  >
    <component
      :is="heading ? 'h2' : 'p'"
      :id="labelId"
      class="cv-doors__label"
    >
      {{ label }}
    </component>
    <ul class="cv-doors__list">
      <li
        v-for="(item, index) in items"
        :key="`${index}-${item.href}`"
        class="cv-doors__item"
      >
        <a
          class="cv-doors__link"
          :href="item.href"
          :target="item.openInNewTab ? '_blank' : undefined"
          :rel="rel(item)"
        >{{ item.label }}</a>
      </li>
    </ul>
  </nav>
</template>
