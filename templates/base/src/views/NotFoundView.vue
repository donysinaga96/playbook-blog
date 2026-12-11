<script setup lang="ts">
import type { NotFoundView } from '@framework/template-kit'
import { inject } from 'vue'
import { CHROME_KEY } from '../chrome'

defineProps<{ vm: NotFoundView }>()

const chrome = inject(CHROME_KEY, null)
</script>

<template>
  <div class="view view--not-found not-found">
    <h1 class="not-found__title">
      Halaman tidak ditemukan
    </h1>
    <p>
      Alamat yang Anda buka tidak ada. Mungkin sudah dipindah atau salah ketik.
    </p>
    <p>
      <a :href="chrome?.site.homeHref ?? '/'">Kembali ke beranda</a>
    </p>
  </div>
</template>
