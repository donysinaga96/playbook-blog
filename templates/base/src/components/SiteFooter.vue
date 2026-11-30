<!--
  Footer: nama dan tagline site, lalu menu footer. Item menu yang punya anak
  menjadi kolom berjudul (mis. Rubrik, Redaksi, Kebijakan); item tanpa anak
  dikumpulkan dalam satu kolom tanpa judul. Menu tanpa grup tampil sebaris
  seperti sebelumnya. Di atas hak cipta ada catatan sumber informasi,
  bertautan ke Disclaimer (atau Pedoman Media Siber) bila ada di menu footer.
-->
<script setup lang="ts">
import type { ChromeView, MenuItemView } from '@framework/template-kit'
import { computed } from 'vue'
import MenuTree from './MenuTree.vue'
import SmartImage from './SmartImage.vue'
import { findPolicyLink } from '../chrome'

const props = defineProps<{ chrome: ChromeView }>()

const footer = computed(() => props.chrome.menus['footer'] ?? [])
const groups = computed(() => footer.value.filter((i) => i.children.length > 0))
const loose = computed<MenuItemView[]>(() => footer.value.filter((i) => i.children.length === 0))
const policy = computed(() => findPolicyLink(props.chrome, ['disclaimer', 'pedoman-media-siber']))
const year = computed(() => props.chrome.today.iso.slice(0, 4))
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner container">
      <div class="site-footer__about">
        <p class="site-footer__name">
          <SmartImage
            v-if="chrome.site.icon"
            class="site-footer__icon"
            :image="{ ...chrome.site.icon, alt: '' }"
            sizes="2.5rem"
          />
          {{ chrome.site.name }}
        </p>
        <p
          v-if="chrome.site.tagline"
          class="site-footer__tagline"
        >
          {{ chrome.site.tagline }}
        </p>
      </div>
      <nav
        v-if="groups.length > 0"
        class="site-footer__columns"
        aria-label="Menu footer"
      >
        <div
          v-for="(group, index) in groups"
          :key="`${index}-${group.href}`"
          class="site-footer__column"
        >
          <h2 class="site-footer__heading">
            {{ group.label }}
          </h2>
          <MenuTree
            :items="group.children"
            :depth="1"
          />
        </div>
        <div
          v-if="loose.length > 0"
          class="site-footer__column"
        >
          <MenuTree
            :items="loose"
            :depth="1"
          />
        </div>
      </nav>
      <nav
        v-else-if="footer.length > 0"
        class="site-footer__nav"
        aria-label="Menu footer"
      >
        <MenuTree :items="footer" />
      </nav>
      <p class="site-footer__note">
        Informasi di situs ini dihimpun dari sumber resmi dan terpercaya, lalu diperiksa redaksi sebelum terbit.
        <template v-if="policy">
          Baca <a :href="policy.href">{{ policy.label }}</a>.
        </template>
      </p>
      <p class="site-footer__copy">
        © {{ year }} {{ chrome.site.name }}
      </p>
    </div>
  </footer>
</template>
