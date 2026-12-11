<!--
  Kategori civic: judul sebagai tab map, subkategori, kartu ajakan latihan
  (hanya rubrik yang terdaftar di data site), lalu daftar ledger. Tanpa maskot
  dan tanpa sorotan.
-->
<script setup lang="ts">
import AdSlot from '@framework/template-base/components/AdSlot.vue'
import BreadcrumbNav from '@framework/template-base/components/BreadcrumbNav.vue'
import type { CategoryView } from '@framework/template-kit'
import CivicPagination from '../components/CivicPagination.vue'
import LedgerRow from '../components/LedgerRow.vue'
import PracticeCard from '../components/PracticeCard.vue'

defineProps<{ vm: CategoryView }>()
</script>

<template>
  <div class="view view--category cv-list">
    <BreadcrumbNav :items="vm.breadcrumb" />
    <header class="cv-folder">
      <h1 class="cv-folder__tab">
        {{ vm.name }}
      </h1>
    </header>
    <p
      v-if="vm.description"
      class="cv-list__lead"
    >
      {{ vm.description }}
    </p>
    <ul
      v-if="vm.children.length > 0"
      class="cv-list__children"
      aria-label="Subkategori"
    >
      <li
        v-for="child in vm.children"
        :key="child.href"
      >
        <a :href="child.href">{{ child.label }}</a>
      </li>
    </ul>
    <PracticeCard :practice="vm.practice" />
    <template v-if="vm.articles.length > 0">
      <h2 class="cv-list__heading">
        Terbaru di {{ vm.name }}
      </h2>
      <div class="cv-ledger">
        <LedgerRow
          v-for="article in vm.articles"
          :key="article.href"
          :article="article"
        />
      </div>
    </template>
    <p
      v-else
      class="article-list__empty"
    >
      Belum ada artikel di kategori ini.
    </p>
    <AdSlot position="listing" />
    <CivicPagination :pagination="vm.pagination" />
  </div>
</template>
