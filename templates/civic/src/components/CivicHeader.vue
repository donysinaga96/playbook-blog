<!--
  Kepala halaman civic: glif + nama site, tombol Cari dan Menu, lalu baris
  rubrik (menu header tingkat atas).
    - < 400 px: tombol berupa ikon 44 px (nama aksesibel tetap "Cari"/"Menu").
    - >= 400 px: tombol teks 44 px.
    - >= 1000 px: kotak cari terbuka di bar, rubrik dengan submenu <details>.
  Cari memakai <details> (jalan tanpa JavaScript). Menu membuka laci <dialog>
  setelah hidrasi; sebelum itu (atau tanpa JS) tautan mengarah ke menu footer.
  Nama site = gambar wordmark berwarna tetap (<img>, tanpa v-html dan tanpa
  currentColor) bila site punya data wordmark; tanpa itu, teks nama site.
-->
<script setup lang="ts">
import { useSearchHint } from '@framework/template-base/search-hints'
import type { ChromeView, MenuItemView } from '@framework/template-kit'
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import BrandGlyph from './BrandGlyph.vue'
import { browser, type DetailsBox, type HostBox, type ScrollBox } from './dom'
import MenuDrawer from './MenuDrawer.vue'

const props = defineProps<{ chrome: ChromeView }>()

const rubrics = computed(() => props.chrome.menus['header'] ?? [])

const enhanced = ref(false)
const headerEl = ref<HostBox | null>(null)
const drawer = ref<InstanceType<typeof MenuDrawer> | null>(null)
const list = ref<ScrollBox | null>(null)
const atEnd = ref(false)
const barSearchId = useId()
const panelSearchId = useId()
const { placeholder: hintText, pause: pauseHint, resume: resumeHint } = useSearchHint(() => props.chrome.site)

/** page = halaman yang dibuka; true = induknya (mis. rubrik dari artikel). */
function current(href: string): 'page' | 'true' | undefined {
  const i = props.chrome.activeHrefs.indexOf(href)
  return i < 0 ? undefined : i === 0 ? 'page' : 'true'
}

function rel(item: MenuItemView): string | undefined {
  return item.external || item.openInNewTab ? 'noopener noreferrer' : undefined
}

function openMenu(event: { preventDefault(): void }) {
  event.preventDefault()
  drawer.value?.show()
}

function measure() {
  const el = list.value
  if (el) atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
}

function closeOnEscape(event: { key: string, currentTarget: unknown }) {
  if (event.key !== 'Escape') return
  const host = event.currentTarget as HostBox
  for (const details of host.querySelectorAll('details[open]')) {
    details.open = false
    if (details.contains(browser.document?.activeElement)) details.querySelector('summary')?.focus()
  }
}

function focusSearch(event: { currentTarget: unknown }) {
  const details = event.currentTarget as DetailsBox
  if (details.open) details.querySelector('input[type="search"]')?.focus()
}

function closeSubmenus(except?: unknown) {
  const host = headerEl.value
  if (!host) return
  for (const details of host.querySelectorAll('details.cv-rubrics__more[open]')) {
    if (details !== except) details.open = false
  }
}

function onDocumentClick(event: { target: unknown }) {
  const host = headerEl.value
  if (!host) return
  for (const details of host.querySelectorAll('details.cv-rubrics__more[open]')) {
    if (!details.contains(event.target)) details.open = false
  }
}

function onSubmenuToggle(event: { currentTarget: unknown }) {
  const details = event.currentTarget as DetailsBox
  if (details.open) closeSubmenus(details)
}

onMounted(() => {
  enhanced.value = true
  browser.document?.addEventListener('click', onDocumentClick)
  const el = list.value
  if (!el) return
  // Rubrik aktif digulir ke tengah tanpa animasi.
  const active = el.querySelector('[aria-current]')
  if (active) el.scrollLeft = Math.max(0, active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2)
  measure()
  el.addEventListener('scroll', measure, { passive: true })
})

onBeforeUnmount(() => {
  browser.document?.removeEventListener('click', onDocumentClick)
  list.value?.removeEventListener('scroll', measure)
})
</script>

<template>
  <header
    ref="headerEl"
    class="cv-header"
    @keydown="closeOnEscape"
  >
    <div class="cv-header__bar container">
      <a
        class="cv-brand"
        :href="chrome.site.homeHref"
        rel="home"
      >
        <BrandGlyph class="cv-brand__glyph" />
        <img
          v-if="chrome.brand?.wordmark"
          class="cv-brand__wordmark"
          :src="chrome.brand.wordmark.ink.src"
          :width="chrome.brand.wordmark.ink.width"
          :height="chrome.brand.wordmark.ink.height"
          :alt="chrome.site.name"
          decoding="async"
        >
        <span
          v-else
          class="cv-brand__name"
        >{{ chrome.site.name }}</span>
      </a>
      <form
        class="cv-header__search"
        role="search"
        method="get"
        :action="chrome.site.searchHref"
      >
        <label
          class="visually-hidden"
          :for="barSearchId"
        >{{ chrome.site.searchLabel }}</label>
        <input
          :id="barSearchId"
          type="search"
          name="q"
          enterkeyhint="search"
          autocomplete="off"
          :placeholder="hintText"
          @focus="pauseHint"
          @blur="resumeHint"
        >
        <button type="submit">
          Cari
        </button>
      </form>
      <div class="cv-header__tools">
        <details
          class="cv-search"
          @toggle="focusSearch"
        >
          <summary class="cv-tool">
            <svg
              class="cv-tool__icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            ><circle
              cx="10"
              cy="10"
              r="6"
            /><path d="M15 15l6 6" /></svg>
            <span class="cv-tool__label">Cari</span>
          </summary>
          <form
            class="cv-search__panel cv-searchform"
            role="search"
            method="get"
            :action="chrome.site.searchHref"
          >
            <label :for="panelSearchId">{{ chrome.site.searchLabel }}</label>
            <div class="cv-searchform__row">
              <input
                :id="panelSearchId"
                type="search"
                name="q"
                enterkeyhint="search"
                autocomplete="off"
                :placeholder="hintText"
                @focus="pauseHint"
                @blur="resumeHint"
              >
              <button type="submit">
                Cari
              </button>
            </div>
          </form>
        </details>
        <component
          :is="enhanced ? 'button' : 'a'"
          class="cv-tool cv-tool--menu"
          :type="enhanced ? 'button' : undefined"
          :href="enhanced ? undefined : '#menu-situs'"
          :aria-haspopup="enhanced ? 'dialog' : undefined"
          @click="enhanced ? openMenu($event) : undefined"
        >
          <svg
            class="cv-tool__icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          ><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          <span class="cv-tool__label">Menu</span>
        </component>
      </div>
    </div>
    <nav
      v-if="rubrics.length > 0"
      class="cv-rubrics"
      :class="{ 'cv-rubrics--end': atEnd }"
      aria-label="Rubrik"
    >
      <ul
        ref="list"
        class="cv-rubrics__list container"
      >
        <li
          v-for="(item, index) in rubrics"
          :key="`${index}-${item.href}`"
          class="cv-rubrics__item"
        >
          <a
            class="cv-rubrics__link"
            :class="{ 'cv-rubrics__link--branch': item.children.length > 0 }"
            :href="item.href"
            :aria-current="current(item.href)"
            :target="item.openInNewTab ? '_blank' : undefined"
            :rel="rel(item)"
          >{{ item.label }}</a>
          <details
            v-if="item.children.length > 0"
            class="cv-rubrics__more"
            @toggle="onSubmenuToggle"
          >
            <summary class="cv-rubrics__link">
              {{ item.label }}
            </summary>
            <ul class="cv-rubrics__panel">
              <li>
                <a
                  :href="item.href"
                  :aria-current="current(item.href)"
                >Semua {{ item.label }}</a>
              </li>
              <li
                v-for="(child, childIndex) in item.children"
                :key="`${childIndex}-${child.href}`"
              >
                <a
                  :href="child.href"
                  :aria-current="current(child.href)"
                  :target="child.openInNewTab ? '_blank' : undefined"
                  :rel="rel(child)"
                >{{ child.label }}</a>
              </li>
            </ul>
          </details>
        </li>
      </ul>
    </nav>
    <MenuDrawer
      ref="drawer"
      :chrome="chrome"
    />
  </header>
</template>
