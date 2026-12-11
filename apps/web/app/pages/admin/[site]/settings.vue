<!--
  Pengaturan site: nama, tagline, logo, favicon, SEO bawaan, kosakata tampilan, dan iklan AdSense. Permalink
  hanya ditampilkan: mengubahnya mengganti URL semua artikel. Simpan membawa
  updatedAt yang dibaca saat halaman dibuka (409 bila diubah di tempat lain).
-->
<script setup lang="ts">
import type { SiteSettingsRecord } from '@framework/core'

definePageMeta({ layout: 'admin' })

const site = useAdminSite()
const me = useAdminMe()

const { data, error, refresh } = await useAsyncData(
  () => `settings-${site.value?.id}`,
  () => (site.value ? adminApi<Json<SiteSettingsRecord>>(site.value.id, 'settings') : Promise.resolve(null)),
  { server: false },
)

const form = reactive({
  name: '', tagline: '', logoMediaId: null as string | null, faviconMediaId: null as string | null,
  titleTemplate: '', defaultDescription: '', defaultOgImageId: null as string | null,
  googleTagManagerId: '',
  adsenseClient: '', slotInArticle: '', slotHomeFeed: '', slotListing: '',
  labelSearch: '', labelSearchPlaceholder: '', labelArchive: '', labelArchiveHint: '',
  searchHintTag: '',
})
watch(data, (d) => {
  if (!d) return
  Object.assign(form, {
    name: d.name, tagline: d.tagline ?? '', logoMediaId: d.logoMediaId, faviconMediaId: d.faviconMediaId,
    titleTemplate: d.seo.titleTemplate ?? '', defaultDescription: d.seo.defaultDescription ?? '', defaultOgImageId: d.seo.defaultOgImageId,
    googleTagManagerId: d.analytics.googleTagManagerId ?? '',
    adsenseClient: d.ads.adsenseClient ?? '', slotInArticle: d.ads.slots['in-article'] ?? '',
    slotHomeFeed: d.ads.slots['home-feed'] ?? '', slotListing: d.ads.slots['listing'] ?? '',
    labelSearch: d.labels.search ?? '', labelSearchPlaceholder: d.labels.searchPlaceholder ?? '',
    labelArchive: d.labels.archive ?? '', labelArchiveHint: d.labels.archiveHint ?? '',
    searchHintTag: d.search.hintTag ?? '',
  })
}, { immediate: true })

const errors = ref<Record<string, string>>({})
const message = ref<{ kind: 'ok' | 'error'; text: string } | null>(null)
const busy = ref(false)
const err = (field: string) => fieldError(errors.value, field)

async function save() {
  if (!site.value || !data.value) return
  busy.value = true
  errors.value = {}
  message.value = null
  try {
    const saved = await adminApi<Json<SiteSettingsRecord>>(site.value.id, 'settings', {
      method: 'PUT',
      body: {
        settings: {
          name: form.name, tagline: form.tagline || null, logoMediaId: form.logoMediaId, faviconMediaId: form.faviconMediaId,
          seo: { titleTemplate: form.titleTemplate || null, defaultDescription: form.defaultDescription || null, defaultOgImageId: form.defaultOgImageId },
          labels: {
            search: form.labelSearch.trim() || null,
            searchPlaceholder: form.labelSearchPlaceholder.trim() || null,
            archive: form.labelArchive.trim() || null,
            archiveHint: form.labelArchiveHint.trim() || null,
          },
          search: { hintTag: form.searchHintTag.trim() || null },
          analytics: { googleTagManagerId: form.googleTagManagerId.trim() || null },
          ads: {
            adsenseClient: form.adsenseClient.trim() || null,
            slots: {
              'in-article': form.slotInArticle.trim() || null,
              'home-feed': form.slotHomeFeed.trim() || null,
              'listing': form.slotListing.trim() || null,
            },
          },
        },
        updatedAt: data.value.updatedAt,
      },
    })
    data.value = saved
    // Nama di pemilih site ikut berubah tanpa memuat ulang.
    const entry = me.value?.sites.find((s) => s.id === site.value?.id)
    if (entry) entry.name = saved.name
    message.value = { kind: 'ok', text: 'Pengaturan site disimpan.' }
  } catch (e) {
    errors.value = apiFieldErrors(e)
    message.value = { kind: 'error', text: apiStatus(e) === 409 ? 'Pengaturan sudah diubah di tempat lain. Muat ulang lalu simpan lagi.' : apiErrorMessage(e) }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <header class="adm-head">
      <h1>Pengaturan site</h1>
      <div class="adm-head__actions">
        <button
          type="button"
          class="btn btn--primary"
          :disabled="busy || !data"
          @click="save"
        >
          {{ busy ? 'Menyimpan…' : 'Simpan' }}
        </button>
      </div>
    </header>

    <p
      v-if="error"
      class="notice notice--error"
    >
      {{ apiErrorMessage(error) }}
    </p>
    <div
      v-if="message"
      class="notice"
      :class="{ 'notice--error': message.kind === 'error' }"
      role="status"
    >
      {{ message.text }}
      <button
        v-if="message.kind === 'error'"
        type="button"
        class="btn btn--small"
        @click="refresh()"
      >
        Muat ulang
      </button>
    </div>

    <div
      v-if="data && site"
      class="adm-editor"
    >
      <div class="stack">
        <section class="adm-panel stack">
          <h2>Identitas</h2>
          <label class="field">
            <span>Nama site</span>
            <input
              v-model="form.name"
              type="text"
              maxlength="120"
              :aria-invalid="!!err('name') || undefined"
            >
            <span
              v-if="err('name')"
              class="field__error"
            >{{ err('name') }}</span>
          </label>
          <label class="field">
            <span>Tagline</span>
            <input
              v-model="form.tagline"
              type="text"
              maxlength="160"
            >
            <span class="field__hint">Tampil di samping nama site di kepala halaman.</span>
          </label>
        </section>

        <section class="adm-panel stack">
          <h2>SEO bawaan</h2>
          <label class="field">
            <span>Pola judul halaman</span>
            <input
              v-model="form.titleTemplate"
              type="text"
              maxlength="120"
              :placeholder="`%s | ${form.name}`"
              :aria-invalid="!!err('seo.titleTemplate') || undefined"
            >
            <span class="field__hint">%s diganti judul artikel atau halaman. Kosong: "%s | nama site".</span>
            <span
              v-if="err('seo.titleTemplate')"
              class="field__error"
            >{{ err('seo.titleTemplate') }}</span>
          </label>
          <label class="field">
            <span>Deskripsi bawaan</span>
            <textarea
              v-model="form.defaultDescription"
              rows="3"
              maxlength="320"
            />
            <span class="field__hint">Dipakai mesin pencari dan media sosial bila halaman tidak punya ringkasan.</span>
          </label>
          <div class="field">
            <span>Gambar bagikan bawaan</span>
            <AdminMediaPicker
              v-model="form.defaultOgImageId"
              :site-id="site.id"
              label="Gambar bagikan"
              :invalid="!!err('seo.defaultOgImageId')"
            />
          </div>
        </section>
        <section class="adm-panel stack">
          <h2>Kosakata tampilan</h2>
          <p class="field__hint">
            Kata-kata di halaman publik yang bergantung pada jenis site. Kosong: memakai kata bawaan yang netral (tampil abu-abu).
          </p>
          <label class="field">
            <span>Label kotak cari</span>
            <input
              v-model="form.labelSearch"
              type="text"
              maxlength="60"
              :placeholder="data.labelDefaults.search ?? ''"
              :aria-invalid="!!err('labels.search') || undefined"
            >
            <span class="field__hint">Di kepala halaman dan kotak cari beranda, mis. "Cari resep".</span>
            <span
              v-if="err('labels.search')"
              class="field__error"
            >{{ err('labels.search') }}</span>
          </label>
          <label class="field">
            <span>Contoh di kotak cari</span>
            <input
              v-model="form.labelSearchPlaceholder"
              type="text"
              maxlength="80"
              :placeholder="data.labelDefaults.searchPlaceholder ?? ''"
              :aria-invalid="!!err('labels.searchPlaceholder') || undefined"
            >
            <span class="field__hint">Teks samar di dalam kotak cari, mis. "Contoh: rendang, soto". Kosong: tanpa contoh.</span>
            <span
              v-if="err('labels.searchPlaceholder')"
              class="field__error"
            >{{ err('labels.searchPlaceholder') }}</span>
          </label>
          <label class="field">
            <span>Tag untuk contoh bergantian</span>
            <input
              v-model="form.searchHintTag"
              type="text"
              class="mono"
              maxlength="200"
              placeholder="slug tag, mis. paling-dicari"
              :aria-invalid="!!err('search.hintTag') || undefined"
            >
            <span class="field__hint">Judul artikel terbaru ber-tag ini (paling banyak 10) bergantian menjadi contoh di kotak cari. Kosong, atau tag belum punya artikel: memakai contoh di atas.</span>
            <span
              v-if="err('search.hintTag')"
              class="field__error"
            >{{ err('search.hintTag') }}</span>
          </label>
          <label class="field">
            <span>Judul indeks</span>
            <input
              v-model="form.labelArchive"
              type="text"
              maxlength="60"
              :placeholder="data.labelDefaults.archive ?? ''"
              :aria-invalid="!!err('labels.archive') || undefined"
            >
            <span class="field__hint">Judul halaman /archive dan tautannya di bawah beranda.</span>
            <span
              v-if="err('labels.archive')"
              class="field__error"
            >{{ err('labels.archive') }}</span>
          </label>
          <label class="field">
            <span>Keterangan indeks</span>
            <input
              v-model="form.labelArchiveHint"
              type="text"
              maxlength="120"
              :placeholder="data.labelDefaults.archiveHint ?? ''"
              :aria-invalid="!!err('labels.archiveHint') || undefined"
            >
            <span class="field__hint">Di samping tautan indeks di beranda.</span>
            <span
              v-if="err('labels.archiveHint')"
              class="field__error"
            >{{ err('labels.archiveHint') }}</span>
          </label>
        </section>
        <section class="adm-panel stack">
          <h2>Analitik (Google Tag Manager)</h2>
          <p class="field__hint">
            Kosongkan untuk mematikan pelacakan. GA4 dipasang dari dasbor Tag Manager sebagai tag di container ini.
            Tidak dimuat di pratinjau tema.
          </p>
          <label class="field">
            <span>ID container</span>
            <input
              v-model="form.googleTagManagerId"
              type="text"
              autocomplete="off"
              placeholder="GTM-XXXXXXX"
              :aria-invalid="!!err('analytics.googleTagManagerId') || undefined"
            >
            <span
              v-if="err('analytics.googleTagManagerId')"
              class="field__error"
            >{{ err('analytics.googleTagManagerId') }}</span>
          </label>
        </section>
        <section class="adm-panel stack">
          <h2>Iklan (Google AdSense)</h2>
          <p class="field__hint">
            Kosongkan ID penerbit untuk mematikan semua iklan. Slot hanya tampil bila ID unitnya diisi, berlabel "Iklan",
            dengan tinggi tetap agar bacaan tidak bergeser. /ads.txt dibuat otomatis dari ID penerbit.
            Matikan "Iklan otomatis" di dasbor AdSense agar iklan hanya muncul di slot ini.
          </p>
          <label class="field">
            <span>ID penerbit</span>
            <input
              v-model="form.adsenseClient"
              type="text"
              inputmode="text"
              autocomplete="off"
              placeholder="ca-pub-1234567890123456"
              :aria-invalid="!!err('ads.adsenseClient') || undefined"
            >
            <span
              v-if="err('ads.adsenseClient')"
              class="field__error"
            >{{ err('ads.adsenseClient') }}</span>
          </label>
          <label class="field">
            <span>ID unit: di dalam artikel</span>
            <input
              v-model="form.slotInArticle"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="Mis. 1234567890"
              :aria-invalid="!!err('ads.slots.in-article') || undefined"
            >
            <span class="field__hint">Setelah beberapa paragraf/langkah, sebelum "Baca juga".</span>
            <span
              v-if="err('ads.slots.in-article')"
              class="field__error"
            >{{ err('ads.slots.in-article') }}</span>
          </label>
          <label class="field">
            <span>ID unit: beranda</span>
            <input
              v-model="form.slotHomeFeed"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="Mis. 1234567890"
              :aria-invalid="!!err('ads.slots.home-feed') || undefined"
            >
            <span class="field__hint">Setelah section kedua beranda.</span>
            <span
              v-if="err('ads.slots.home-feed')"
              class="field__error"
            >{{ err('ads.slots.home-feed') }}</span>
          </label>
          <label class="field">
            <span>ID unit: daftar artikel</span>
            <input
              v-model="form.slotListing"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="Mis. 1234567890"
              :aria-invalid="!!err('ads.slots.listing') || undefined"
            >
            <span class="field__hint">Di bawah daftar artikel rubrik, tag, penulis, dan pencarian.</span>
            <span
              v-if="err('ads.slots.listing')"
              class="field__error"
            >{{ err('ads.slots.listing') }}</span>
          </label>
        </section>
      </div>

      <aside class="stack">
        <section class="adm-panel stack">
          <h2>Logo</h2>
          <AdminMediaPicker
            v-model="form.logoMediaId"
            :site-id="site.id"
            label="Logo"
            :invalid="!!err('logoMediaId')"
          />
          <span
            v-if="err('logoMediaId')"
            class="field__error"
          >{{ err('logoMediaId') }}</span>
          <span class="field__hint">Kosong: nama site tampil sebagai teks.</span>
        </section>
        <section class="adm-panel stack">
          <h2>Favicon</h2>
          <AdminMediaPicker
            v-model="form.faviconMediaId"
            :site-id="site.id"
            label="Favicon"
            :invalid="!!err('faviconMediaId')"
          />
          <span
            v-if="err('faviconMediaId')"
            class="field__error"
          >{{ err('faviconMediaId') }}</span>
          <span class="field__hint">Ikon kecil di tab browser; gambar persegi.</span>
        </section>
        <section class="adm-panel">
          <h2>Pola URL artikel</h2>
          <p class="mono">
            {{ data.permalink }}
          </p>
          <p class="field__hint">
            Tidak bisa diubah di sini: mengubahnya mengganti alamat semua artikel.
          </p>
        </section>
      </aside>
    </div>
  </div>
</template>
