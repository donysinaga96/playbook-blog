<!--
  Sumber dan referensi artikel (ADR-010), sesuai urutan. Tautan keluar
  dibuka di tab baru dan tidak meneruskan peringkat (nofollow).
  Di bawahnya catatan bahwa isi dihimpun dari sumber tersebut dan diperiksa
  redaksi, bertautan ke Pedoman Media Siber (atau Disclaimer) bila halaman
  itu ada di menu footer site.
-->
<script setup lang="ts">
import type { ReferenceView } from '@framework/template-kit'
import { computed, inject } from 'vue'
import { CHROME_KEY, findPolicyLink } from '../chrome'

defineProps<{ items: ReferenceView[] }>()

const chrome = inject(CHROME_KEY, null)
const policy = computed(() => findPolicyLink(chrome?.value, ['pedoman-media-siber', 'disclaimer']))

const KIND_LABEL: Record<ReferenceView['kind'], string | null> = { ARTICLE: null, VIDEO: 'Video', IMAGE: 'Gambar', OTHER: null }
</script>

<template>
  <section
    class="article__references"
    aria-labelledby="sumber-referensi"
  >
    <h2 id="sumber-referensi">
      Sumber dan referensi
    </h2>
    <ol>
      <li
        v-for="(r, i) in items"
        :key="i"
      >
        <a
          :href="r.url"
          target="_blank"
          rel="noopener noreferrer nofollow"
        >{{ r.title }}</a>
        <span
          v-if="r.publisher || KIND_LABEL[r.kind]"
          class="article__reference-meta"
        >
          {{ [r.publisher, KIND_LABEL[r.kind]].filter(Boolean).join(' · ') }}
        </span>
      </li>
    </ol>
    <p class="article__references-note">
      Informasi dalam tulisan ini dihimpun dari sumber di atas dan diperiksa redaksi sebelum terbit.
      <template v-if="policy">
        Selengkapnya: <a :href="policy.href">{{ policy.label }}</a>.
      </template>
    </p>
  </section>
</template>
