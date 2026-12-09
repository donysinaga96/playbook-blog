<script setup lang="ts">
import type { PageView } from '@framework/template-kit'
import { defineAsyncComponent } from 'vue'
import BlockRenderer from '../components/BlockRenderer.vue'

defineProps<{ vm: PageView }>()

// Arena latihan (ADR-014) hanya dimuat oleh halaman ber-viewKey 'practice'.
const PracticeArena = defineAsyncComponent(() => import('../components/practice/PracticeArena.vue'))
</script>

<template>
  <article
    class="view view--page page"
    :class="`page--${vm.viewKey}`"
  >
    <h1
      class="page__title"
      :class="{ 'visually-hidden': vm.practice }"
    >
      {{ vm.title }}
    </h1>
    <PracticeArena
      v-if="vm.practice"
      :practice="vm.practice"
    />
    <BlockRenderer :blocks="vm.blocks" />
  </article>
</template>
