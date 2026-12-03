<!--
  Judul dengan kata bertanda hubung yang pendek (mis. "E-Wallet",
  "undang-undang") dijaga tetap utuh di satu baris: browser boleh mematahkan
  baris setelah tanda hubung, dan "E-" di ujung baris sulit dibaca di HP.
  Kata yang panjang (> 16 huruf) dibiarkan agar tidak membuat halaman bisa
  digeser ke samping. Teks tetap polos (tanpa v-html). Render function,
  bukan template, agar tidak ada spasi tambahan di antara potongan teks.
-->
<script setup lang="ts">
import { h } from 'vue'

const props = defineProps<{ text: string }>()

const MAX_NOWRAP = 16
const HYPHENATED = /^\S+-\S+$/

function render() {
  // Tanpa kata bertanda hubung: teks polos (tanpa penanda fragment di HTML).
  if (!/\S-\S/.test(props.text)) return props.text
  return props.text
    .split(/(\S+-\S+)/)
    .filter(Boolean)
    .map((part) => (HYPHENATED.test(part) && part.length <= MAX_NOWRAP ? h('span', { class: 'nowrap' }, part) : part))
}
</script>

<template>
  <render />
</template>
