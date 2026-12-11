<!--
  Kartu ajakan latihan di halaman rubrik yang terdaftar di data site: satu
  pemandu (dekoratif), kalimat ajakan, dan tombol. Tanpa data: tidak merender.
-->
<script setup lang="ts">
import { GUIDE_PORTRAIT_SIZE, guidePortraits } from '@framework/template-base/guide-portraits'
import type { PracticePromoView } from '@framework/template-kit'
import { computed } from 'vue'

const props = defineProps<{ practice: PracticePromoView | null | undefined }>()

const guide = computed(() => props.practice?.sets[0]?.guide ?? null)
</script>

<template>
  <aside
    v-if="practice"
    class="cv-drill"
    aria-label="Latihan soal"
  >
    <img
      v-if="guide"
      class="cv-drill__guide"
      :src="guidePortraits[guide.character]"
      alt=""
      :width="GUIDE_PORTRAIT_SIZE.width"
      :height="GUIDE_PORTRAIT_SIZE.height"
      loading="lazy"
      decoding="async"
    >
    <div class="cv-drill__text">
      <p
        v-if="guide"
        class="cv-drill__name"
      >
        {{ guide.name }}
      </p>
      <p class="cv-drill__line">
        {{ practice.label }}
      </p>
      <a
        class="cv-drill__cta"
        :href="practice.href"
      >{{ practice.cta }}</a>
    </div>
  </aside>
</template>
