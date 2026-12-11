<!--
  Satu tombol "Bagikan" di baris meta. Tanpa JavaScript (atau tanpa Web Share
  API) tautan ini membuka WhatsApp; bila Web Share API ada, ketukan membuka
  lembar bagikan bawaan perangkat.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { browser } from './dom'

const props = defineProps<{ url: string, title: string }>()

const whatsapp = computed(() => `https://wa.me/?text=${encodeURIComponent(`${props.title} ${props.url}`)}`)

function share(event: Event) {
  if (!browser.navigator?.share) return
  event.preventDefault()
  // Ditutup pengguna = bukan galat.
  browser.navigator.share({ title: props.title, url: props.url }).catch(() => {})
}
</script>

<template>
  <a
    class="cv-sharenow"
    :href="whatsapp"
    target="_blank"
    rel="noopener noreferrer"
    @click="share"
  >Bagikan</a>
</template>
