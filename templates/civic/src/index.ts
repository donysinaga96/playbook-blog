// Template civic: komponen base dengan layout sendiri (ADR-015). Manifest ada
// di ./manifest.ts (ADR-008).
//
// CSS civic sengaja TIDAK di-import di sini: aplikasi meng-import semua
// template, jadi CSS di entry ini ikut diunduh semua site. Impornya ada di
// CivicLayout.vue yang dimuat async, hanya oleh halaman bertemplate civic.
import base from '@framework/template-base'
import { defineTemplate } from '@framework/template-kit'
import manifest from './manifest'

export default defineTemplate({
  manifest,
  extends: base,
  layout: () => import('./CivicLayout.vue'),
  views: {
    home: () => import('./views/HomeView.vue'),
    article: () => import('./views/ArticleView.vue'),
    category: () => import('./views/CategoryView.vue'),
    search: () => import('./views/SearchView.vue'),
    'not-found': () => import('./views/NotFoundView.vue'),
  },
})
