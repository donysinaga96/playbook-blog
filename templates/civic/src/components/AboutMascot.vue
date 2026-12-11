<!--
  Potret maskot di halaman Tentang. Alamat halaman, nama, gelar, dan kalimat
  berasal dari data brand site (chrome.mascot); kalimat penafian dari opsi
  copy.disclaimer. Tanpa data, atau di halaman lain, tidak merender apa pun.
-->
<script setup lang="ts">
import { mascotSlot } from '@framework/template-base/mascot'
import type { ChromeView } from '@framework/template-kit'
import { computed } from 'vue'
import type { CivicOptions } from '../manifest'
import SpeechBoard from './SpeechBoard.vue'

const props = defineProps<{
  chrome: ChromeView
  options: Partial<CivicOptions>
}>()

const entry = computed(() => {
  const about = props.chrome.mascot?.aboutHref
  // Entri pertama activeHrefs = alamat halaman yang sedang dibuka.
  if (!about || props.chrome.activeHrefs[0] !== about) return null
  return mascotSlot(props.chrome.mascot, 'about', 'idle')
})
</script>

<template>
  <div
    v-if="entry"
    class="cv-about"
  >
    <SpeechBoard
      class="cv-speech--large"
      :entry="entry"
      lore
    />
    <p
      v-if="options.copy?.disclaimer"
      class="cv-about__note"
    >
      {{ options.copy.disclaimer }}
    </p>
  </div>
</template>
