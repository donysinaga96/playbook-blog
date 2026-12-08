<!--
  Karakter pemandu arena latihan (ADR-014): SVG buatan sendiri, digerakkan
  CSS (practice.css). Ekspresi lewat `mood`; `talking` mengganti mulut
  dengan mulut bicara. Gerak dimatikan bila prefers-reduced-motion.
  Murni hiasan: aria-hidden, nama pemandu ditulis sebagai teks di luar SVG.
-->
<script setup lang="ts">
import type { PracticeCharacter } from '@framework/template-kit'
import { computed } from 'vue'
import type { GuideMood } from './engine'

const props = withDefaults(defineProps<{
  character: PracticeCharacter
  mood?: GuideMood
  talking?: boolean
}>(), { mood: 'idle', talking: false })

interface Look {
  main: string
  light: string
  dark: string
  /** Posisi dan jari-jari mata. */
  eyes: { lx: number, rx: number, y: number, r: number }
  mouthY: number
  head: { rx: number, ry: number }
}

const LOOKS: Record<PracticeCharacter, Look> = {
  komodo: { main: '#4f8a3c', light: '#d4e7a1', dark: '#2c5320', eyes: { lx: 45, rx: 75, y: 48, r: 7 }, mouthY: 77, head: { rx: 37, ry: 31 } },
  owl: { main: '#8b5e3c', light: '#f3e0c0', dark: '#55361f', eyes: { lx: 46, rx: 74, y: 55, r: 8.5 }, mouthY: 80, head: { rx: 34, ry: 33 } },
  orangutan: { main: '#c8641e', light: '#f5c9a0', dark: '#7d340b', eyes: { lx: 51, rx: 69, y: 55, r: 5.5 }, mouthY: 74, head: { rx: 33, ry: 32 } },
  anoa: { main: '#5b5e6e', light: '#ded6c8', dark: '#2f313a', eyes: { lx: 46, rx: 74, y: 51, r: 6.5 }, mouthY: 79, head: { rx: 33, ry: 31 } },
}

const look = computed(() => LOOKS[props.character])
const pupil = computed(() => look.value.eyes.r * 0.5)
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
      rx="30"
      ry="4.5"
    />
    <g class="gc__rig">
      <!-- Badan dan lengan -->
      <g class="gc__arm gc__arm--l">
        <ellipse
          cx="33"
          cy="103"
          rx="7.5"
          ry="13"
          :fill="look.main"
          transform="rotate(24 33 103)"
        />
      </g>
      <ellipse
        cx="60"
        cy="106"
        rx="30"
        ry="20"
        :fill="look.main"
      />
      <ellipse
        cx="60"
        cy="110"
        rx="18"
        ry="12"
        :fill="look.light"
      />
      <template v-if="character === 'owl'">
        <path
          d="M52 104 l3 3 l3 -3 M62 104 l3 3 l3 -3 M57 112 l3 3 l3 -3"
          :stroke="look.dark"
          stroke-width="1.6"
          fill="none"
          stroke-linecap="round"
        />
      </template>
      <g class="gc__arm gc__arm--r">
        <ellipse
          cx="87"
          cy="103"
          rx="7.5"
          ry="13"
          :fill="look.main"
          transform="rotate(-24 87 103)"
        />
      </g>

      <g class="gc__head">
        <!-- Ciri di belakang kepala -->
        <template v-if="character === 'komodo'">
          <path
            d="M37 33 L43 17 L51 30 Z M49 28 L57 11 L64 27 Z M62 27 L71 13 L76 31 Z M74 32 L83 21 L85 38 Z"
            :fill="look.dark"
          />
        </template>
        <template v-else-if="character === 'owl'">
          <path
            d="M29 38 L32 13 L49 29 Z M91 38 L88 13 L71 29 Z"
            :fill="look.dark"
          />
        </template>
        <template v-else-if="character === 'orangutan'">
          <circle
            cx="27"
            cy="60"
            r="7"
            :fill="look.light"
            :stroke="look.main"
            stroke-width="3"
          />
          <circle
            cx="93"
            cy="60"
            r="7"
            :fill="look.light"
            :stroke="look.main"
            stroke-width="3"
          />
        </template>
        <template v-else>
          <path
            d="M44 31 L35 6 L51 27 Z M76 31 L85 6 L69 27 Z"
            fill="#e9dcc3"
            :stroke="look.dark"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
          <ellipse
            cx="25"
            cy="47"
            rx="11"
            ry="5.5"
            :fill="look.main"
            transform="rotate(-22 25 47)"
          />
          <ellipse
            cx="95"
            cy="47"
            rx="11"
            ry="5.5"
            :fill="look.main"
            transform="rotate(22 95 47)"
          />
        </template>

        <ellipse
          cx="60"
          cy="58"
          :rx="look.head.rx"
          :ry="look.head.ry"
          :fill="look.main"
        />

        <!-- Wajah -->
        <template v-if="character === 'komodo'">
          <ellipse
            cx="60"
            cy="71"
            rx="25"
            ry="14"
            :fill="look.light"
          />
          <circle
            cx="54"
            cy="64"
            r="1.6"
            :fill="look.dark"
          />
          <circle
            cx="66"
            cy="64"
            r="1.6"
            :fill="look.dark"
          />
        </template>
        <template v-else-if="character === 'owl'">
          <circle
            cx="46"
            cy="55"
            r="15"
            :fill="look.light"
          />
          <circle
            cx="74"
            cy="55"
            r="15"
            :fill="look.light"
          />
        </template>
        <template v-else-if="character === 'orangutan'">
          <path
            d="M44 32 L50 18 L55 30 L60 14 L65 30 L70 18 L76 32 Z"
            :fill="look.main"
          />
          <ellipse
            cx="60"
            cy="63"
            rx="24"
            ry="22"
            :fill="look.light"
          />
        </template>
        <template v-else>
          <ellipse
            cx="60"
            cy="72"
            rx="19"
            ry="13"
            :fill="look.light"
          />
          <circle
            cx="54"
            cy="70"
            r="1.8"
            :fill="look.dark"
          />
          <circle
            cx="66"
            cy="70"
            r="1.8"
            :fill="look.dark"
          />
        </template>

        <!-- Alis -->
        <g
          class="gc__brows"
          :stroke="look.dark"
          stroke-width="2.4"
          stroke-linecap="round"
        >
          <line
            class="gc__brow gc__brow--l"
            :x1="look.eyes.lx - 6"
            :y1="look.eyes.y - look.eyes.r - 5"
            :x2="look.eyes.lx + 5"
            :y2="look.eyes.y - look.eyes.r - 6"
          />
          <line
            class="gc__brow gc__brow--r"
            :x1="look.eyes.rx - 5"
            :y1="look.eyes.y - look.eyes.r - 6"
            :x2="look.eyes.rx + 6"
            :y2="look.eyes.y - look.eyes.r - 5"
          />
        </g>

        <!-- Mata: lengkung saat senang, bulat dengan kedip selain itu -->
        <g
          v-if="mood === 'happy'"
          :stroke="look.dark"
          stroke-width="3"
          fill="none"
          stroke-linecap="round"
        >
          <path :d="`M${look.eyes.lx - 6} ${look.eyes.y + 2} Q${look.eyes.lx} ${look.eyes.y - 6} ${look.eyes.lx + 6} ${look.eyes.y + 2}`" />
          <path :d="`M${look.eyes.rx - 6} ${look.eyes.y + 2} Q${look.eyes.rx} ${look.eyes.y - 6} ${look.eyes.rx + 6} ${look.eyes.y + 2}`" />
        </g>
        <g
          v-else
          class="gc__eyes"
        >
          <circle
            :cx="look.eyes.lx"
            :cy="look.eyes.y"
            :r="look.eyes.r"
            fill="#fff"
          />
          <circle
            :cx="look.eyes.rx"
            :cy="look.eyes.y"
            :r="look.eyes.r"
            fill="#fff"
          />
          <g class="gc__pupils">
            <circle
              :cx="look.eyes.lx + 1"
              :cy="look.eyes.y + 0.5"
              :r="pupil"
              fill="#111827"
            />
            <circle
              :cx="look.eyes.rx + 1"
              :cy="look.eyes.y + 0.5"
              :r="pupil"
              fill="#111827"
            />
            <circle
              :cx="look.eyes.lx + 2.2"
              :cy="look.eyes.y - 1"
              :r="pupil * 0.35"
              fill="#fff"
            />
            <circle
              :cx="look.eyes.rx + 2.2"
              :cy="look.eyes.y - 1"
              :r="pupil * 0.35"
              fill="#fff"
            />
          </g>
        </g>

        <!-- Aksesori wajah -->
        <template v-if="character === 'owl'">
          <g
            fill="none"
            stroke="#1f2937"
            stroke-width="2.4"
          >
            <circle
              cx="46"
              cy="55"
              r="11.5"
            />
            <circle
              cx="74"
              cy="55"
              r="11.5"
            />
            <path d="M57.5 54 Q60 51 62.5 54" />
          </g>
          <path
            d="M55 66 L65 66 L60 75 Z"
            fill="#f59e0b"
            stroke="#b45309"
            stroke-width="1"
            stroke-linejoin="round"
          />
        </template>

        <!-- Mulut -->
        <g
          class="gc__mouth"
          :transform="`translate(60 ${look.mouthY})`"
        >
          <ellipse
            v-if="talking"
            class="gc__talk"
            rx="5.5"
            ry="4.5"
            fill="#7f1d1d"
          />
          <path
            v-else-if="mood === 'happy'"
            d="M-9 -2 Q0 12 9 -2 Z"
            fill="#7f1d1d"
            :stroke="look.dark"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
          <path
            v-else-if="mood === 'sad'"
            d="M-6 4 Q0 -2 6 4"
            fill="none"
            :stroke="look.dark"
            stroke-width="2.6"
            stroke-linecap="round"
          />
          <path
            v-else-if="mood === 'think'"
            d="M-5 2 L5 -1"
            fill="none"
            :stroke="look.dark"
            stroke-width="2.6"
            stroke-linecap="round"
          />
          <path
            v-else
            d="M-7 -1 Q0 6 7 -1"
            fill="none"
            :stroke="look.dark"
            stroke-width="2.6"
            stroke-linecap="round"
          />
        </g>

        <!-- Pipi merona -->
        <g
          class="gc__blush"
          fill="#f87171"
        >
          <ellipse
            :cx="look.eyes.lx - 5"
            :cy="look.eyes.y + look.eyes.r + 6"
            rx="4.5"
            ry="2.5"
          />
          <ellipse
            :cx="look.eyes.rx + 5"
            :cy="look.eyes.y + look.eyes.r + 6"
            rx="4.5"
            ry="2.5"
          />
        </g>
      </g>

      <!-- Aksesori badan -->
      <template v-if="character === 'komodo'">
        <path
          d="M33 84 Q60 98 87 84 L87 90 Q60 104 33 90 Z"
          fill="#d32f2f"
        />
        <path
          d="M33 90 Q60 104 87 90 L87 95 Q60 109 33 95 Z"
          fill="#ffffff"
        />
        <path
          d="M78 92 L84 110 L76 108 Z"
          fill="#d32f2f"
        />
      </template>
      <template v-else-if="character === 'orangutan'">
        <path
          d="M42 86 Q60 94 78 86 L60 104 Z"
          fill="#ffc93c"
          stroke="#b7791f"
          stroke-width="1"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="character === 'anoa'">
        <path
          d="M46 86 L56 104 M74 86 L64 104"
          stroke="#1d4ed8"
          stroke-width="3"
          stroke-linecap="round"
        />
        <rect
          x="50"
          y="102"
          width="20"
          height="15"
          rx="2"
          fill="#ffffff"
          stroke="#94a3b8"
        />
        <path
          d="M54 108 H66 M54 112 H62"
          stroke="#64748b"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </template>
    </g>

    <!-- Efek suasana -->
    <g
      class="gc__fx gc__fx--spark"
      fill="#ffc93c"
    >
      <path d="M14 30 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5 Z" />
      <path d="M104 18 l2 4.5 l4.5 2 l-4.5 2 l-2 4.5 l-2 -4.5 l-4.5 -2 l4.5 -2 Z" />
      <path d="M108 70 l1.6 3.6 l3.6 1.6 l-3.6 1.6 l-1.6 3.6 l-1.6 -3.6 l-3.6 -1.6 l3.6 -1.6 Z" />
    </g>
    <g
      class="gc__fx gc__fx--think"
      fill="#94a3b8"
    >
      <circle
        cx="96"
        cy="30"
        r="3"
      />
      <circle
        cx="104"
        cy="20"
        r="4.5"
      />
      <circle
        cx="113"
        cy="8"
        r="6"
      />
    </g>
    <path
      class="gc__fx gc__fx--drop"
      d="M92 36 Q96 44 92 48 Q88 44 92 36 Z"
      fill="#60a5fa"
    />
  </svg>
</template>
