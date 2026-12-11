<!--
  Beranda civic. Susunan: pembuka (h1 kecil, garis ganda, dek dari opsi
  copy.homeDek) + kotak cari + Urusan cepat + sapaan maskot, lalu section
  layout satu per satu. Dua `category-strip` berurutan dipasangkan (lengkap +
  ringkas); strip ketiga berturut-turut tidak dipasangkan. Tipe section tanpa
  komponen dilewati (jaring pengaman, seperti beranda base). Tanpa layout:
  sorotan + terbaru seperti beranda base.
-->
<script setup lang="ts">
import AdSlot from '@framework/template-base/components/AdSlot.vue'
import { CHROME_KEY, OPTIONS_KEY } from '@framework/template-base/chrome'
import { mascotSlot } from '@framework/template-base/mascot'
import type { HomeView, SectionView } from '@framework/template-kit'
import type { Component } from 'vue'
import { computed, inject } from 'vue'
import CategoryStrip from '../components/CategoryStrip.vue'
import GuideListSection from '@framework/template-base/sections/GuideListSection.vue'
import HeadlineListSection from '@framework/template-base/sections/HeadlineListSection.vue'
import HeroStory from '../components/HeroStory.vue'
import LeadStory from '../components/LeadStory.vue'
import LedgerRow from '../components/LedgerRow.vue'
import LedgerSection from '../components/LedgerSection.vue'
import PracticeCallout from '../components/PracticeCallout.vue'
import SearchPanel from '../components/SearchPanel.vue'
import SpeechBoard from '../components/SpeechBoard.vue'
import type { CivicOptions } from '../manifest'

const props = defineProps<{ vm: HomeView }>()

/** Iklan beranda setelah section kedua di layout (sama dengan beranda base). */
const HOME_AD_AFTER = 1

const chrome = inject(CHROME_KEY, null)
const options = inject(OPTIONS_KEY, null)

const name = computed(() => chrome?.value.site.name ?? '')
const dek = computed(() => (options?.value as Partial<CivicOptions> | undefined)?.copy?.homeDek?.trim() ?? '')
const greeting = computed(() => mascotSlot(chrome?.value.mascot, 'home', 'welcoming'))

interface Slot {
  kind: 'plain' | 'strip' | 'pair'
  index: number
  section: SectionView
  /** Hanya untuk 'pair': strip kedua. */
  second?: { index: number, section: SectionView }
  variant?: 'full' | 'compact'
}

const OWN_SECTIONS: Readonly<Record<string, Component>> = {
  'guide-list': GuideListSection,
  'headline-list': HeadlineListSection,
}

// Pembuka memakai section search-box pertama; section lain mengikuti urutan layout.
const opening = computed(() => props.vm.sections.findIndex((section) => section.type === 'search-box'))
const openingSection = computed(() => (opening.value >= 0 ? props.vm.sections[opening.value] : undefined))
// Section pembuka tidak ada di daftar slot, jadi posisi iklan ikut bergeser satu.
const adAfter = computed(() => (opening.value >= 0 && opening.value <= HOME_AD_AFTER ? HOME_AD_AFTER - 1 : HOME_AD_AFTER))

/** Mengelompokkan strip berurutan: lengkap + ringkas berpasangan; sisanya ringkas sendiri. */
const slots = computed<Slot[]>(() => {
  const out: Slot[] = []
  const sections = props.vm.sections
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i]
    if (!section || i === opening.value) continue
    if (section.type !== 'category-strip' || section.articles.length === 0) {
      out.push({ kind: 'plain', index: i, section })
      continue
    }
    // Hitung berapa strip berisi berurutan mulai dari i.
    let run = 0
    while (sections[i + run]?.type === 'category-strip') run++
    const next = sections[i + 1]
    if (run === 1 || !next || next.articles.length === 0) {
      out.push({ kind: 'strip', index: i, section, variant: 'full' })
      continue
    }
    out.push({ kind: 'pair', index: i, section, second: { index: i + 1, section: next } })
    i++
    // Strip ketiga dan seterusnya dalam deret yang sama: ringkas, tidak dipasangkan.
    while (sections[i + 1]?.type === 'category-strip') {
      i++
      const extra = sections[i]
      if (extra && extra.articles.length > 0) out.push({ kind: 'strip', index: i, section: extra, variant: 'compact' })
    }
  }
  return out
})
</script>

<template>
  <div class="view view--home cv-home">
    <div class="cv-opening">
      <div class="cv-opening__head">
        <h1 class="cv-opening__name">
          {{ name }}
        </h1>
        <div class="cv-double" />
        <p
          v-if="dek"
          class="cv-opening__dek"
        >
          {{ dek }}
        </p>
      </div>
      <SearchPanel
        v-if="openingSection"
        class="cv-opening__panel"
        :section="openingSection"
      />
      <SpeechBoard
        v-if="greeting"
        class="cv-opening__greeting"
        :entry="greeting"
      />
    </div>

    <template v-if="vm.sections.length > 0">
      <template
        v-for="(slot, position) in slots"
        :key="slot.index"
      >
        <HeroStory
          v-if="slot.kind === 'plain' && slot.section.type === 'hero'"
          :section="slot.section"
          :index="slot.index"
        />
        <LedgerSection
          v-else-if="slot.kind === 'plain' && slot.section.type === 'latest-grid'"
          :section="slot.section"
          :index="slot.index"
        />
        <PracticeCallout
          v-else-if="slot.kind === 'plain' && slot.section.type === 'practice-callout'"
          :section="slot.section"
          :practice="vm.practice"
        />
        <component
          :is="OWN_SECTIONS[slot.section.type]"
          v-else-if="slot.kind === 'plain' && Object.hasOwn(OWN_SECTIONS, slot.section.type)"
          :section="slot.section"
          :index="slot.index"
        />
        <CategoryStrip
          v-else-if="slot.kind === 'strip'"
          :section="slot.section"
          :index="slot.index"
          :variant="slot.variant"
        />
        <div
          v-else-if="slot.kind === 'pair' && slot.second"
          class="cv-pair"
        >
          <CategoryStrip
            :section="slot.section"
            :index="slot.index"
            variant="full"
          />
          <CategoryStrip
            :section="slot.second.section"
            :index="slot.second.index"
            variant="compact"
          />
        </div>
        <AdSlot
          v-if="position === adAfter"
          position="home-feed"
        />
      </template>
    </template>
    <template v-else>
      <section
        v-if="vm.featured.length > 0"
        class="section cv-spot"
        aria-label="Pilihan redaksi"
      >
        <LeadStory
          v-for="(article, i) in vm.featured.slice(0, 1)"
          :key="`${i}-${article.href}`"
          :article="article"
          eager
        />
      </section>
      <AdSlot position="home-feed" />
      <section
        class="section cv-latest"
        aria-labelledby="judul-terbaru"
      >
        <h2
          id="judul-terbaru"
          class="cv-latest__title"
        >
          Terbaru
        </h2>
        <div class="cv-ledger">
          <LedgerRow
            v-for="article in vm.latest"
            :key="article.href"
            :article="article"
          />
        </div>
      </section>
    </template>
    <!-- Pengganti pagination: artikel lama dijangkau lewat indeks (/archive). -->
    <nav
      class="home__archive cv-archive"
      :aria-label="vm.archive.label"
    >
      <a
        class="home__archive-link"
        :href="vm.archive.href"
      >{{ vm.archive.label }}</a>
      <span class="home__archive-hint">{{ vm.archive.hint }}</span>
    </nav>
  </div>
</template>
