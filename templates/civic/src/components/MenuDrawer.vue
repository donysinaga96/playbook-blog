<!--
  Laci menu lengkap: <dialog> modal yang turun dari atas. Isinya kotak cari,
  pohon menu utama, "Urusan cepat" (menu shortcuts), dan halaman tentang.
  Dialog tertutup tidak masuk pohon aksesibilitas. Dibuka dari CivicHeader
  lewat show(); Esc, tombol Tutup, atau ketuk di luar menutupnya.
-->
<script setup lang="ts">
import MenuTree from '@framework/template-base/components/MenuTree.vue'
import type { ChromeView, MenuItemView } from '@framework/template-kit'
import { computed, ref, useId } from 'vue'
import { browser, type DialogBox } from './dom'

const props = defineProps<{ chrome: ChromeView }>()

const dialog = ref<DialogBox | null>(null)
const searchId = useId()

const main = computed(() => props.chrome.menus['header'] ?? [])
const shortcuts = computed(() => props.chrome.menus['shortcuts'] ?? [])
/** Halaman statis (/p/...) dari menu footer: dasar bagian "Tentang". */
const about = computed<MenuItemView[]>(() => {
  const out: MenuItemView[] = []
  const walk = (items: MenuItemView[]) => {
    for (const item of items) {
      if (item.children.length > 0) walk(item.children)
      else if (item.href.includes('/p/') && !out.some((o) => o.href === item.href)) out.push(item)
    }
  }
  walk(props.chrome.menus['footer'] ?? [])
  return out
})

function show() {
  const el = dialog.value
  if (!el || el.open) return
  el.showModal()
  if (browser.document) browser.document.documentElement.style.overflow = 'hidden'
}

function onClose() {
  if (browser.document) browser.document.documentElement.style.overflow = ''
}

function close() {
  dialog.value?.close()
}

function onBackdrop(event: { target: unknown }) {
  if (event.target === dialog.value) close()
}

defineExpose({ show })
</script>

<template>
  <dialog
    ref="dialog"
    class="cv-drawer"
    aria-label="Menu lengkap"
    @close="onClose"
    @click="onBackdrop"
  >
    <div class="cv-drawer__sheet container">
      <div class="cv-drawer__top">
        <p class="cv-drawer__title">
          Menu
        </p>
        <button
          type="button"
          class="cv-tool"
          @click="close"
        >
          Tutup
        </button>
      </div>
      <form
        class="cv-searchform"
        role="search"
        method="get"
        :action="chrome.site.searchHref"
      >
        <label :for="searchId">{{ chrome.site.searchLabel }}</label>
        <div class="cv-searchform__row">
          <input
            :id="searchId"
            type="search"
            name="q"
            enterkeyhint="search"
            autocomplete="off"
            :placeholder="chrome.site.searchPlaceholder ?? undefined"
          >
          <button type="submit">
            Cari
          </button>
        </div>
      </form>
      <nav
        class="cv-drawer__nav"
        aria-label="Menu lengkap"
      >
        <div
          v-if="main.length > 0"
          class="cv-drawer__group"
        >
          <MenuTree
            class="cv-menu"
            :items="main"
            :active="chrome.activeHrefs"
          />
        </div>
        <div
          v-if="shortcuts.length > 0"
          class="cv-drawer__group"
        >
          <h2 class="cv-drawer__heading">
            Urusan cepat
          </h2>
          <MenuTree
            class="cv-menu"
            :items="shortcuts"
            :active="chrome.activeHrefs"
          />
        </div>
        <div
          v-if="about.length > 0"
          class="cv-drawer__group"
        >
          <h2 class="cv-drawer__heading">
            Tentang
          </h2>
          <MenuTree
            class="cv-menu"
            :items="about"
            :active="chrome.activeHrefs"
          />
        </div>
      </nav>
    </div>
  </dialog>
</template>
