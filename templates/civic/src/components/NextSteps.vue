<!--
  "Langkah berikutnya" di akhir isi: sumber resmi (hanya artikel panduan, dari
  Intinya atau referensi pertama; tidak pernah mengarang tautan), ajakan latihan
  (bila data site mendaftarkan artikel ini), dan kotak cari. Satu tokoh saja:
  pemandu latihan bila ada ajakan, selain itu maskot tanpa nama. Maskot "teaching"
  masuk sekali (260 ms) saat pertama terlihat; "serious" selalu diam.
-->
<script setup lang="ts">
import { GUIDE_PORTRAIT_SIZE, guidePortraits } from '@framework/template-base/guide-portraits'
import type { MascotSlot } from '@framework/template-base/mascot'
import { useSearchHint } from '@framework/template-base/search-hints'
import type { PracticePromoView, SiteView } from '@framework/template-kit'
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { browser, type BoxElement, type ObserverHandle } from './dom'
import MascotFigure from './MascotFigure.vue'

const props = defineProps<{
  source: { label: string, url: string, official: boolean } | null
  practice: PracticePromoView | null
  mascot: MascotSlot | null
  site: SiteView | null
}>()

const id = useId()
const { placeholder: hintText, pause: pauseHint, resume: resumeHint } = useSearchHint(() => props.site)
const guide = computed(() => props.practice?.sets[0] ?? null)

const slot = ref<unknown>(null)
const motion = ref<'' | 'wait' | 'in'>('')
let observer: ObserverHandle | undefined

onMounted(() => {
  const box = slot.value as BoxElement | null
  const Observer = browser.IntersectionObserver
  if (!box || !Observer || props.mascot?.state !== 'teaching') return
  if (browser.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  // Hanya bila masih di bawah lipatan: yang sudah terlihat tidak bergerak.
  if (box.getBoundingClientRect().top <= (browser.innerHeight ?? 0)) return
  motion.value = 'wait'
  observer = new Observer((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    motion.value = 'in'
    observer?.disconnect()
  })
  observer.observe(box)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section
    class="cv-next"
    :aria-labelledby="`${id}-title`"
  >
    <h2
      :id="`${id}-title`"
      class="cv-next__title"
    >
      Langkah berikutnya
    </h2>
    <ol class="cv-next__list">
      <li
        v-if="source"
        class="cv-next__item"
      >
        <span class="cv-next__label">{{ source.official ? 'Cek langsung di sumber resmi' : 'Cek di sumber rujukan' }}</span>
        <a
          class="cv-next__link"
          :href="source.url"
          target="_blank"
          rel="noopener noreferrer nofollow"
        >{{ source.label }}</a>
      </li>
      <li
        v-if="practice"
        class="cv-next__item cv-next__practice"
      >
        <img
          v-if="guide"
          class="cv-next__guide"
          :src="guidePortraits[guide.guide.character]"
          alt=""
          :width="GUIDE_PORTRAIT_SIZE.width"
          :height="GUIDE_PORTRAIT_SIZE.height"
          loading="lazy"
          decoding="async"
        >
        <div class="cv-next__body">
          <span
            v-if="guide"
            class="cv-next__label"
          >{{ guide.guide.name }} · {{ guide.code }}</span>
          <span>{{ practice.label }}</span>
          <a
            class="cv-next__cta"
            :href="practice.href"
          >{{ practice.cta }}</a>
        </div>
      </li>
      <li
        v-if="site"
        class="cv-next__item"
      >
        <form
          class="cv-searchform"
          :action="site.searchHref"
          method="get"
          role="search"
        >
          <label :for="`${id}-q`">Cari panduan lain</label>
          <div class="cv-searchform__row">
            <input
              :id="`${id}-q`"
              type="search"
              name="q"
              :placeholder="hintText"
              required
              @focus="pauseHint"
              @blur="resumeHint"
            >
            <button type="submit">
              Cari
            </button>
          </div>
        </form>
      </li>
    </ol>
    <div
      v-if="mascot && !practice"
      ref="slot"
      class="cv-next__mascot"
      :class="motion ? `cv-next__mascot--${motion}` : undefined"
      :data-state="mascot.state"
    >
      <MascotFigure :image="mascot.image" />
      <p class="cv-next__line">
        {{ mascot.line }}
      </p>
    </div>
  </section>
</template>
