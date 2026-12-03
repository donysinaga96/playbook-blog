<script setup lang="ts">
import type { ChromeView } from '@framework/template-kit'
import { computed } from 'vue'
import type { BaseOptions } from '../config'
import MenuTree from './MenuTree.vue'
import SmartImage from './SmartImage.vue'

const props = defineProps<{
  chrome: ChromeView
  options: BaseOptions
}>()

const headerMenu = computed(() => props.chrome.menus['header'] ?? [])
</script>

<template>
  <!--
    compact (design-system/komponen.md, komponen 1): satu baris 56 px berisi nama site, Cari,
    dan Menu (teks, tanpa ikon). Cari dan Menu memakai <details>, jadi bisa
    dibuka tanpa JavaScript; name yang sama membuat hanya satu yang terbuka.
    Di layar lebar rubrik tampil sebaris dan tombol Menu disembunyikan.
  -->
  <header
    v-if="options.header.style === 'compact'"
    class="site-header site-header--compact"
  >
    <div class="site-header__bar container">
      <a
        class="site-header__brand"
        :href="chrome.site.homeHref"
        rel="home"
      >
        <SmartImage
          v-if="chrome.site.logo"
          class="site-header__logo"
          :image="{ ...chrome.site.logo, alt: chrome.site.name }"
          loading="eager"
        />
        <span
          v-else
          class="site-header__name"
        >{{ chrome.site.name }}</span>
      </a>
      <nav
        v-if="headerMenu.length > 0"
        class="site-header__inline"
        aria-label="Rubrik"
      >
        <MenuTree
          :items="headerMenu"
          :active="chrome.activeHrefs"
        />
      </nav>
      <details
        class="site-header__panel site-header__panel--search"
        name="site-header"
      >
        <summary class="site-header__toggle">
          Cari
        </summary>
        <form
          class="site-header__drawer site-header__search"
          role="search"
          method="get"
          :action="chrome.site.searchHref"
        >
          <label for="cari-header">{{ chrome.site.searchLabel }}</label>
          <div class="site-header__search-row">
            <input
              id="cari-header"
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
      </details>
      <details
        v-if="headerMenu.length > 0"
        class="site-header__panel site-header__panel--menu"
        name="site-header"
      >
        <summary class="site-header__toggle">
          Menu
        </summary>
        <nav
          class="site-header__drawer"
          aria-label="Menu utama"
        >
          <MenuTree
            :items="headerMenu"
            :active="chrome.activeHrefs"
          />
        </nav>
      </details>
    </div>
  </header>
  <header
    v-else
    class="site-header"
    :class="`site-header--${options.header.style}`"
  >
    <div class="site-header__inner container">
      <p
        v-if="options.header.showDate"
        class="site-header__date"
      >
        <time :datetime="chrome.today.iso">{{ chrome.today.label }}</time>
      </p>
      <a
        class="site-header__brand"
        :href="chrome.site.homeHref"
        rel="home"
      >
        <SmartImage
          v-if="chrome.site.logo"
          class="site-header__logo"
          :image="{ ...chrome.site.logo, alt: chrome.site.name }"
          loading="eager"
        />
        <span
          v-else
          class="site-header__name"
        >{{ chrome.site.name }}</span>
      </a>
      <p
        v-if="chrome.site.tagline"
        class="site-header__tagline"
      >
        {{ chrome.site.tagline }}
      </p>
    </div>
    <nav
      v-if="(chrome.menus['header'] ?? []).length > 0"
      class="site-header__nav"
      aria-label="Menu utama"
    >
      <div class="container">
        <MenuTree
          :items="chrome.menus['header'] ?? []"
          :active="chrome.activeHrefs"
        />
      </div>
    </nav>
  </header>
</template>
