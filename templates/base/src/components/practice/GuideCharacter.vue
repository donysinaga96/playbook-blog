<!--
  Karakter pemandu arena latihan (ADR-014): ilustrasi 3D ninja chibi
  orisinal (WebP transparan di ./guides, dua pose: biasa dan senang),
  dibungkus SVG agar efek suasana dan gerak CSS (practice.css) tetap sama.
  Ekspresi lewat `mood`: senang = pose senang + melompat; sedih/berpikir =
  badan miring + efek; melambai = bergoyang. `talking` = badan berdenyut
  selama balon ucapan diketik. Gerak dimatikan bila prefers-reduced-motion.
  Murni hiasan: aria-hidden, nama pemandu ditulis sebagai teks di luar SVG.
-->
<script setup lang="ts">
import type { PracticeCharacter } from '@framework/template-kit'
import { computed } from 'vue'
import type { GuideMood } from './engine'
import bimaIdle from './guides/bima-idle.webp?url'
import bimaHappy from './guides/bima-happy.webp?url'
import senaIdle from './guides/sena-idle.webp?url'
import senaHappy from './guides/sena-happy.webp?url'
import tegarIdle from './guides/tegar-idle.webp?url'
import tegarHappy from './guides/tegar-happy.webp?url'
import raniIdle from './guides/rani-idle.webp?url'
import raniHappy from './guides/rani-happy.webp?url'

const props = withDefaults(defineProps<{
  character: PracticeCharacter
  mood?: GuideMood
  talking?: boolean
}>(), { mood: 'idle', talking: false })

const POSES: Record<PracticeCharacter, { idle: string, happy: string }> = {
  bima: { idle: bimaIdle, happy: bimaHappy },
  sena: { idle: senaIdle, happy: senaHappy },
  tegar: { idle: tegarIdle, happy: tegarHappy },
  rani: { idle: raniIdle, happy: raniHappy },
}

/** File gambar 258x369; tinggi 128 di viewBox, kaki di y≈126. */
const IMG = { w: 89.5, h: 128, x: 15.25, y: 0 }

const pose = computed(() => POSES[props.character])
</script>

<template>
  <svg
    class="gc"
    :class="[`gc--${character}`, `gc--${mood}`, { 'gc--talking': talking }]"
    viewBox="0 0 120 132"
    aria-hidden="true"
    focusable="false"
  >
    <ellipse
      class="gc__shadow"
      cx="60"
      cy="126"
      rx="26"
      ry="4"
    />
    <g class="gc__rig">
      <g class="gc__body">
        <!-- Kedua pose dimuat sejak awal agar pergantian ekspresi tidak berkedip -->
        <image
          class="gc__pose gc__pose--idle"
          :href="pose.idle"
          :x="IMG.x"
          :y="IMG.y"
          :width="IMG.w"
          :height="IMG.h"
        />
        <image
          class="gc__pose gc__pose--happy"
          :href="pose.happy"
          :x="IMG.x"
          :y="IMG.y"
          :width="IMG.w"
          :height="IMG.h"
        />
      </g>
    </g>

    <!-- Efek suasana -->
    <g
      class="gc__fx gc__fx--spark"
      fill="#ffc93c"
    >
      <path d="M10 30 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5 Z" />
      <path d="M106 18 l2 4.5 l4.5 2 l-4.5 2 l-2 4.5 l-2 -4.5 l-4.5 -2 l4.5 -2 Z" />
      <path d="M110 70 l1.6 3.6 l3.6 1.6 l-3.6 1.6 l-1.6 3.6 l-1.6 -3.6 l-3.6 -1.6 l3.6 -1.6 Z" />
    </g>
    <g
      class="gc__fx gc__fx--think"
      fill="#94a3b8"
    >
      <circle
        cx="98"
        cy="30"
        r="3"
      />
      <circle
        cx="106"
        cy="20"
        r="4.5"
      />
      <circle
        cx="114"
        cy="8"
        r="6"
      />
    </g>
    <path
      class="gc__fx gc__fx--drop"
      d="M98 40 Q102 48 98 52 Q94 48 98 40 Z"
      fill="#60a5fa"
    />
  </svg>
</template>
