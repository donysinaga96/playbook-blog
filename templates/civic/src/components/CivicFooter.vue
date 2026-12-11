<!--
  Footer civic: nama site, menu footer (item berpunya anak menjadi kolom
  berjudul), "Urusan cepat" (menu shortcuts), kalimat penafian dari opsi
  copy.disclaimer, lalu hak cipta. Latar warna primer dengan garis ganda di
  atas.
-->
<script setup lang="ts">
import MenuTree from '@framework/template-base/components/MenuTree.vue'
import type { ChromeView, MenuItemView } from '@framework/template-kit'
import { computed } from 'vue'
import type { CivicOptions } from '../manifest'
import BrandGlyph from './BrandGlyph.vue'

const props = defineProps<{
  chrome: ChromeView
  options: Partial<CivicOptions>
}>()

const footer = computed(() => props.chrome.menus['footer'] ?? [])
const shortcuts = computed(() => props.chrome.menus['shortcuts'] ?? [])
const groups = computed(() => footer.value.filter((i) => i.children.length > 0))
const loose = computed<MenuItemView[]>(() => footer.value.filter((i) => i.children.length === 0))
const disclaimer = computed(() => props.options.copy?.disclaimer?.trim() ?? '')
const year = computed(() => props.chrome.today.iso.slice(0, 4))
const hasMobileNav = computed(() => footer.value.length > 0)
const hasNav = computed(() => hasMobileNav.value || shortcuts.value.length > 0)
</script>

<template>
  <footer class="cv-footer">
    <div class="cv-footer__inner container">
      <div class="cv-footer__about">
        <p class="cv-footer__name">
          <BrandGlyph class="cv-footer__glyph" />
          <img
            v-if="chrome.brand?.wordmark"
            class="cv-footer__wordmark"
            :src="chrome.brand.wordmark.light.src"
            :width="chrome.brand.wordmark.light.width"
            :height="chrome.brand.wordmark.light.height"
            :alt="chrome.site.name"
            loading="lazy"
            decoding="async"
          >
          <span v-else>{{ chrome.site.name }}</span>
        </p>
        <p
          v-if="chrome.site.tagline"
          class="cv-footer__tagline"
        >
          {{ chrome.site.tagline }}
        </p>
      </div>
      <nav
        v-if="hasNav"
        id="menu-situs"
        class="cv-footer__nav"
        :class="{ 'cv-footer__nav--desktop-only': !hasMobileNav }"
        aria-label="Menu footer"
      >
        <div
          v-if="shortcuts.length > 0"
          class="cv-footer__column cv-footer__column--wide"
        >
          <h2 class="cv-footer__heading">
            Urusan cepat
          </h2>
          <MenuTree
            class="cv-menu"
            :items="shortcuts"
            :depth="1"
          />
        </div>
        <div
          v-for="(group, index) in groups"
          :key="`${index}-${group.href}`"
          class="cv-footer__column"
        >
          <h2 class="cv-footer__heading">
            {{ group.label }}
          </h2>
          <MenuTree
            class="cv-menu"
            :items="group.children"
            :depth="1"
          />
        </div>
        <div
          v-if="loose.length > 0"
          class="cv-footer__column"
        >
          <MenuTree
            class="cv-menu"
            :items="loose"
            :depth="1"
          />
        </div>
      </nav>
      <p
        v-if="disclaimer !== ''"
        class="cv-footer__disclaimer"
      >
        {{ disclaimer }}
      </p>
      <p class="cv-footer__copy">
        © {{ year }} {{ chrome.site.name }}
      </p>
    </div>
  </footer>
</template>
