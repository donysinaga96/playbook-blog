<script setup lang="ts">
import type { HomeView } from '@framework/template-kit'
import AdSlot from '../components/AdSlot.vue'
import ArticleCard from '../components/ArticleCard.vue'
import ArticleList from '../components/ArticleList.vue'
import { sectionComponents } from '../sections/components'

defineProps<{ vm: HomeView }>()

/** Iklan beranda setelah section kedua (mis. setelah kotak cari dan daftar panduan). */
const HOME_AD_AFTER = 1

// Tipe section yang tidak punya komponen tidak dirender (core sudah
// memvalidasi layout terhadap manifest, ini hanya jaring pengaman).
function sectionComponent(type: string) {
  return Object.hasOwn(sectionComponents, type) ? sectionComponents[type as keyof typeof sectionComponents] : null
}
</script>

<template>
  <div class="view view--home">
    <template v-if="vm.sections.length > 0">
      <template
        v-for="(section, index) in vm.sections"
        :key="index"
      >
        <component
          :is="sectionComponent(section.type)"
          v-if="sectionComponent(section.type)"
          :section="section"
          :index="index"
        />
        <AdSlot
          v-if="index === HOME_AD_AFTER"
          position="home-feed"
        />
      </template>
    </template>
    <template v-else>
      <section
        v-if="vm.featured.length > 0"
        class="home__featured"
        aria-label="Pilihan redaksi"
      >
        <ArticleCard
          v-for="(article, index) in vm.featured"
          :key="article.href"
          :article="article"
          :lead="index === 0"
        />
      </section>
      <AdSlot position="home-feed" />
      <section
        class="home__latest"
        aria-labelledby="judul-terbaru"
      >
        <h2
          id="judul-terbaru"
          class="section-title"
        >
          Terbaru
        </h2>
        <ArticleList :articles="vm.latest" />
      </section>
    </template>
    <!-- Pengganti pagination: artikel lama dijangkau lewat Indeks berita. -->
    <nav
      class="home__archive"
      aria-label="Indeks berita"
    >
      <a
        class="home__archive-link"
        :href="vm.archive.href"
      >{{ vm.archive.label }}</a>
      <span class="home__archive-hint">Semua berita, terbaru dulu, per hari</span>
    </nav>
  </div>
</template>
