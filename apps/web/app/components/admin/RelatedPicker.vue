<!--
  Pemilih "Panduan serupa" (design-system/berita-konoha/MASTER.md, komponen 3).
  Redaksi memilih paling banyak 4 artikel, urut tampil; 2 pertama muncul
  setelah paragraf pembuka, sisanya di "Baca juga". Kosong = semua saran
  dibuat otomatis (tag, rubrik, kemiripan judul). Di bawahnya tampil saran
  yang dilihat pembaca sekarang (setelah disimpan), agar hasil otomatis bisa
  diperiksa sebelum memilih sendiri.
-->
<script setup lang="ts">
import type { ArticleListItem, Page } from '@framework/core'

export interface RelatedRow {
  id: string
  title: string
  status: string
}

interface Suggestion {
  id: string
  title: string
  category: string
  source: 'manual' | 'auto'
}

const MAX = 4

const props = withDefaults(defineProps<{ siteId: string; articleId: string | null; invalid?: boolean; error?: string }>(), {
  invalid: false,
  error: '',
})
const model = defineModel<RelatedRow[]>({ required: true })

const query = ref('')
const results = ref<Json<ArticleListItem>[]>([])
const searching = ref(false)
const searched = ref(false)
const searchError = ref('')

const STATUS_LABEL: Record<string, string> = { DRAFT: 'draf', REVIEW: 'ditinjau', ARCHIVED: 'diarsipkan' }

const chosenIds = computed(() => new Set(model.value.map((r) => r.id)))
const full = computed(() => model.value.length >= MAX)

async function search() {
  const q = query.value.trim()
  searchError.value = ''
  if (q.length < 2) {
    searchError.value = 'Ketik minimal 2 huruf dari judul.'
    return
  }
  searching.value = true
  try {
    const page = await adminApi<Json<Page<ArticleListItem>>>(props.siteId, 'articles', { query: { q } })
    results.value = page.items.filter((a) => a.id !== props.articleId)
    searched.value = true
  } catch (e) {
    searchError.value = apiErrorMessage(e)
  } finally {
    searching.value = false
  }
}

function add(a: Json<ArticleListItem>) {
  if (full.value || chosenIds.value.has(a.id)) return
  model.value = [...model.value, { id: a.id, title: a.title, status: a.status }]
}

function remove(index: number) {
  model.value = model.value.filter((_, i) => i !== index)
}

function move(index: number, delta: -1 | 1) {
  const next = [...model.value]
  const target = index + delta
  if (target < 0 || target >= next.length) return
  ;[next[index], next[target]] = [next[target]!, next[index]!]
  model.value = next
}

const { data: preview, refresh: refreshPreview, status: previewStatus } = useAsyncData(
  () => `related-preview-${props.siteId}-${props.articleId ?? 'new'}`,
  () => (props.articleId ? adminApi<Suggestion[]>(props.siteId, `articles/${props.articleId}/related`) : Promise.resolve([])),
  { server: false },
)

defineExpose({ refreshPreview })
</script>

<template>
  <div
    class="adm-related"
    :class="{ 'is-invalid': invalid }"
  >
    <p class="field__hint">
      Pilih paling banyak {{ MAX }} panduan, urut tampil. Dua pertama tampil setelah paragraf pembuka sebagai
      "Mungkin ini yang Anda cari", sisanya di "Baca juga". Kosongkan agar dipilih otomatis.
    </p>

    <ol
      v-if="model.length > 0"
      class="adm-related__chosen"
    >
      <li
        v-for="(r, i) in model"
        :key="r.id"
      >
        <span class="adm-related__title">
          <strong>{{ i + 1 }}.</strong> {{ r.title }}
          <span
            v-if="STATUS_LABEL[r.status]"
            class="muted"
          >({{ STATUS_LABEL[r.status] }}, belum tampil ke pembaca)</span>
        </span>
        <span class="adm-related__actions">
          <button
            type="button"
            class="btn btn--small btn--ghost"
            :disabled="i === 0"
            @click="move(i, -1)"
          >
            Naik
          </button>
          <button
            type="button"
            class="btn btn--small btn--ghost"
            :disabled="i === model.length - 1"
            @click="move(i, 1)"
          >
            Turun
          </button>
          <button
            type="button"
            class="btn btn--small btn--ghost"
            @click="remove(i)"
          >
            Hapus
          </button>
        </span>
      </li>
    </ol>

    <!-- Bukan <form>: komponen ini berada di dalam form editor artikel. -->
    <div
      class="adm-related__search"
      role="search"
    >
      <label class="field">
        <span>Cari judul artikel</span>
        <input
          v-model="query"
          type="search"
          enterkeyhint="search"
          :disabled="full"
          :placeholder="full ? `Sudah ${MAX} pilihan` : 'Contoh: SKTM'"
          @keydown.enter.prevent="search"
        >
      </label>
      <button
        type="button"
        class="btn btn--small"
        :disabled="full || searching"
        @click="search"
      >
        {{ searching ? 'Mencari…' : 'Cari' }}
      </button>
    </div>
    <span
      v-if="searchError"
      class="field__error"
    >{{ searchError }}</span>
    <ul
      v-if="searched && !full"
      class="adm-related__results"
    >
      <li
        v-for="a in results"
        :key="a.id"
      >
        <span class="adm-related__title">
          {{ a.title }}
          <span class="muted">{{ a.category.name }}</span>
        </span>
        <button
          type="button"
          class="btn btn--small"
          :disabled="chosenIds.has(a.id)"
          @click="add(a)"
        >
          {{ chosenIds.has(a.id) ? 'Dipilih' : 'Pilih' }}
        </button>
      </li>
      <li
        v-if="results.length === 0"
        class="muted"
      >
        Tidak ada judul yang cocok.
      </li>
    </ul>
    <span
      v-if="error"
      class="field__error"
    >{{ error }}</span>

    <div
      v-if="articleId"
      class="adm-related__preview"
    >
      <h3>Yang dilihat pembaca sekarang</h3>
      <p
        v-if="previewStatus === 'pending'"
        class="muted"
      >
        Memuat…
      </p>
      <ol v-else-if="preview && preview.length > 0">
        <li
          v-for="s in preview"
          :key="s.id"
        >
          {{ s.title }}
          <span class="muted">{{ s.category }}, {{ s.source === 'manual' ? 'pilihan redaksi' : 'otomatis' }}</span>
        </li>
      </ol>
      <p
        v-else
        class="muted"
      >
        Belum ada saran: belum ada artikel terbit yang mirip.
      </p>
      <p class="field__hint">
        Hanya artikel yang sudah terbit. Diperbarui setelah disimpan.
      </p>
    </div>
  </div>
</template>

<style scoped>
.adm-related__chosen,
.adm-related__results,
.adm-related__preview ol {
  margin: 0.5rem 0;
  padding-left: 1.25rem;
}

.adm-related__chosen,
.adm-related__results {
  list-style: none;
  padding-left: 0;
}

.adm-related__chosen li,
.adm-related__results li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-block: 0.375rem;
  border-bottom: 1px solid var(--adm-border, #e2e8f0);
}

.adm-related__title {
  flex: 1 1 12rem;
  min-width: 0;
  overflow-wrap: anywhere;
}

.adm-related__title .muted {
  display: block;
  font-size: 0.875rem;
}

.adm-related__actions {
  display: flex;
  gap: 0.25rem;
}

.adm-related__search {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.adm-related__search .field {
  flex: 1;
  margin: 0;
}

.adm-related__preview {
  margin-top: 1rem;
}

.adm-related__preview h3 {
  margin: 0 0 0.25rem;
  font-size: 0.9375rem;
}
</style>
