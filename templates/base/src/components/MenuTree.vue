<!--
  Menu sebagai pohon (menu dan submenu dari tabel menus/menu_items).
  Rekursif: submenu memakai komponen ini lagi.
-->
<script setup lang="ts">
import type { MenuItemView } from '@framework/template-kit'

const props = withDefaults(defineProps<{
  items: MenuItemView[]
  depth?: number
  /** chrome.activeHrefs: halaman ini dulu, lalu induknya. */
  active?: string[]
}>(), { depth: 0, active: () => [] })

/** page = halaman yang dibuka; true = induknya (mis. rubrik dari artikel). */
function current(href: string): 'page' | 'true' | undefined {
  const i = props.active.indexOf(href)
  return i < 0 ? undefined : i === 0 ? 'page' : 'true'
}
</script>

<template>
  <ul
    v-if="items.length > 0"
    class="menu-tree"
    :class="depth === 0 ? 'menu-tree--root' : 'menu-tree--sub'"
  >
    <li
      v-for="(item, index) in items"
      :key="`${index}-${item.href}`"
      class="menu-tree__item"
      :class="{ 'menu-tree__item--parent': item.children.length > 0 }"
    >
      <a
        class="menu-tree__link"
        :href="item.href"
        :aria-current="current(item.href)"
        :target="item.openInNewTab ? '_blank' : undefined"
        :rel="item.external || item.openInNewTab ? 'noopener noreferrer' : undefined"
      >{{ item.label }}</a>
      <MenuTree
        v-if="item.children.length > 0"
        :items="item.children"
        :depth="depth + 1"
        :active="active"
      />
    </li>
  </ul>
</template>
