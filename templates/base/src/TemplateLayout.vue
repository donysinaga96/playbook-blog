<!--
  Kerangka semua halaman: header, isi (slot), footer. Kelas root
  .tpl-<key> dipasang aplikasi di luar komponen ini, jadi layout tidak
  perlu tahu template mana yang aktif. Opsi `ornament` milik template
  turunan (mis. news: 'ticket') menjadi kelas layout--ornament-<nilai>, agar
  hiasan khas satu identitas site dipilih per site, bukan melekat di template.
-->
<script setup lang="ts">
import type { ChromeView } from '@framework/template-kit'
import SiteFooter from './components/SiteFooter.vue'
import SiteHeader from './components/SiteHeader.vue'
import { computed, provide, toRef } from 'vue'
import { CHROME_KEY, OPTIONS_KEY } from './chrome'
import type { BaseOptions } from './config'

const props = defineProps<{
  chrome: ChromeView
  options: BaseOptions
}>()

provide(CHROME_KEY, toRef(props, 'chrome'))
provide(OPTIONS_KEY, toRef(props, 'options'))

const ornamentClass = computed(() => {
  const value = (props.options as Record<string, unknown>)['ornament']
  return typeof value === 'string' && /^[a-z]+(-[a-z]+)*$/.test(value) && value !== 'none' ? `layout--ornament-${value}` : null
})
</script>

<template>
  <div
    class="layout"
    :class="ornamentClass"
  >
    <a
      class="skip-link"
      href="#isi"
    >Lompat ke isi</a>
    <SiteHeader
      :chrome="chrome"
      :options="options"
    />
    <main
      id="isi"
      class="layout__main container"
    >
      <slot />
    </main>
    <SiteFooter :chrome="chrome" />
  </div>
</template>
