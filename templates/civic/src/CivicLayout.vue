<!--
  Kerangka civic: skip link, header civic, isi (slot), footer civic. View base
  yang dipakai ulang membaca chrome dan opsi lewat provide yang sama dengan
  TemplateLayout base, jadi diteruskan di sini. Berkas ini juga satu-satunya
  tempat CSS civic di-import, agar CSS-nya hanya dimuat halaman civic
  (ADR-015 butir 7).
-->
<script setup lang="ts">
import type { BaseOptions } from '@framework/template-base/manifest'
import { CHROME_KEY, OPTIONS_KEY } from '@framework/template-base/chrome'
import type { ChromeView } from '@framework/template-kit'
import { provide, toRef } from 'vue'
import AboutMascot from './components/AboutMascot.vue'
import CivicFooter from './components/CivicFooter.vue'
import CivicHeader from './components/CivicHeader.vue'
import type { CivicOptions } from './manifest'
import './styles.css'

const props = defineProps<{
  chrome: ChromeView
  options: BaseOptions
}>()

provide(CHROME_KEY, toRef(props, 'chrome'))
provide(OPTIONS_KEY, toRef(props, 'options'))
</script>

<template>
  <div class="layout cv-layout">
    <a
      class="skip-link"
      href="#isi"
    >Lompat ke isi</a>
    <CivicHeader :chrome="chrome" />
    <main
      id="isi"
      class="layout__main container"
    >
      <slot />
      <AboutMascot
        :chrome="chrome"
        :options="(options as Partial<CivicOptions>)"
      />
    </main>
    <CivicFooter
      :chrome="chrome"
      :options="(options as Partial<CivicOptions>)"
    />
  </div>
</template>
