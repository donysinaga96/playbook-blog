# IMPLEMENTATION ROADMAP — Redesign BeritaKonoha.id

- **Mode:** FEASIBILITY_CHECK (Tahap 5), baca-saja. Penulis: `redesign-frontend-engineer`, 2026-12-11, branch `feat/new-ui-ux-redesign`.
- **Yang dibaca:** `FINAL-DESIGN-SPEC.md` (seluruhnya), `04-orchestrator-decisions.md`, `04-critic-signoff.md` §5–§6, `02-ux-ia-proposal.md` Lampiran §A/§C, `01-baseline-qa.md`, dan kode: `packages/template-kit/src/{manifest,view-models,tokens}.ts`, `templates/{base,news,magazine}`, `packages/core/src/{views/build-page,views/seo,site/settings,media}`, `apps/web/{app/templates.ts,server/utils/templates.ts,server/middleware/site.ts,server/routes/media,server/utils/media.ts,server/utils/site-practice.ts,app/components/PublicPage.vue,scripts}`, `tests/*`, `.gitlab-ci.yml`.
- **Yang dijalankan (baca-saja):** `npx vitest run tests templates packages/template-kit` → 1 gagal (guard `multisite-names`, 16 sebutan di `.claude/`), 183 lulus, 1 dilewati. Tidak ada file repo yang ditulis selain dokumen ini.
- **Tidak bisa diverifikasi di sini (jujur):** (1) build Nuxt dan ukuran CSS gz nyata (build menulis `.nuxt/.output` di repo); (2) perilaku CSS async per-layout di SSR Nuxt (hanya analisis kode); (3) paket `@fontsource/zilla-slab` (tidak terpasang, butuh `pnpm add` + jaringan); (4) semua suite DB (tidak ada Postgres/Docker lokal); (5) render browser; (6) isi `site_themes` produksi (dilarang menyentuh DB produksi dari laptop).

---

## 1. Ringkasan kelayakan

Legenda: **Layak** = bisa dibangun persis seperti spesifikasi · **Berisiko** = bisa, dengan syarat/pekerjaan tambahan yang spesifikasi belum sebut · **Butuh keputusan** = spesifikasi bertentangan dengan kode atau dengan dirinya sendiri.

| # | Bagian spesifikasi | Status | Bukti (file:baris) |
|---|---|---|---|
| 1 | T1/T2 `templates/civic` mewarisi base, override layout + 5 view | **Layak** | `defineTemplate` menerima `layout` dan `views` parsial dan menggabung dengan induk: `packages/template-kit/src/manifest.ts:161-183`. Komentar `manifest.ts:21-22` menyebut override komponen "pengecualian, wajib ADR" → ADR baru (M0f) memang diperlukan, kode tidak menghalangi. `views.page` tidak di-override otomatis lewat `{...parent.views, ...input.views}` (`manifest.ts:174`). |
| 2 | Registrasi civic | **Layak** (4 titik) | `apps/web/app/templates.ts:11-16`, `apps/web/server/utils/templates.ts:11-14`, `apps/web/package.json` dependencies, `pnpm-workspace.yaml:3` (`templates/*` sudah glob). `site-create.ts:54` mengambil gabungan `menuLocations` semua template dari registry manifest. |
| 3 | Ekspor komponen base ke civic | **Layak, wajib diubah** | `templates/base/package.json` hanya mengekspor `.` dan `./manifest`; `tests/template-manifest.test.ts:41-50` melempar bila subpath tidak diekspor. Perlu `exports` aditif (`./components/*`, `./chrome`, `./sections/*`, `./views/*`). ESLint sudah mengizinkan `@framework/template-base/*` (`eslint.config.js:63`). `templates/base/src/index.ts` hanya mengekspor `config`, `fontPreloads`, `sectionComponents`. |
| 4 | Section `practice-callout` (definisi di base, komponen di civic) | **Layak** | `defineManifest` melarang `sections` di manifest turunan (`manifest.ts:130`); `HomeView` base melewati tipe tanpa komponen (`templates/base/src/views/HomeView.vue:13-17`). Definisi bisa `data: () => null` seperti `search-box` (`sections/definitions.ts:49-60`). **Sumber datanya (`practice.promote`) bukan di section**: lihat bagian 4, §B3. |
| 5 | Lokasi menu `shortcuts` dari manifest template aktif | **Berisiko** — T3 tidak mencatat perubahan core yang dibutuhkan | Core memuat menu dari `options.menuLocations ?? ['header','footer']` **per proses**, bukan per tema: `packages/core/src/views/build-page.ts:95`; `apps/web/server/utils/pages.ts:10-12` tidak mengoper apa pun. Manifest civic saja **tidak cukup**. Perlu `PageRequest.menuLocations` (per request, dari `templateManifests.get(theme.templateKey).menuLocations`) di `build-page.ts:36-55` + `middleware/site.ts:68-74`; admin `apps/web/app/pages/admin/[site]/menus.vue:11-14` juga memiliki daftar lokasi tetap. `getMenuTree` mengembalikan `null` bila baris menu belum ada (`menu-repository.ts:44`) sehingga aman bagi site lain. Baris menu `shortcuts` Konoha harus dibuat lewat jalur resmi (provision/skrip/admin). |
| 6 | Opsi `copy.*` | **Layak** | `defineManifest` meng-extend `baseOptionsSchema` (pola `templates/news/src/manifest.ts:21-26`); form admin dibangkitkan dari `.meta({title})`. |
| 7 | T8 CSS Dapur ≤ 4 KB gz | **Berisiko, mekanisme harus diubah** | Semua template diimpor eager (`apps/web/app/templates.ts:9-11`) dan CSS diimpor di `index.ts` (`templates/news/src/index.ts:6`) → CSS semua template ikut diunduh semua site. Ukuran sumber saat ini (gzip -9): base 5,7 KB, practice 5,9 KB, news 5,5 KB, magazine 1,0 KB. CSS civic (token, tab map, ledger, karcis, papan, arena) hampir pasti 8–12 KB gz → **melanggar T8 bila diimpor statis**. Mekanisme pemenuhan: impor CSS civic di dalam komponen layout civic (`CivicLayout.vue`), yang sudah dimuat async (`apps/web/app/templates.ts:23-31`, `defineAsyncComponent`), sehingga CSS menjadi chunk async yang hanya dirujuk halaman civic. **Belum terbukti**: Nuxt memiliki `features.inlineStyles` yang bisa menyisipkan CSS komponen ke HTML tiap halaman (HTML lebih besar, tidak ter-cache terpisah). Wajib diukur di M1 (spike) dengan build nyata; cadangan: `features.inlineStyles: false` untuk chunk civic atau `<link>` eksplisit. |
| 8 | `ChromeView.mascot` | **Layak, tapi jalur data perlu dipilih** | `ChromeView` di `view-models.ts:82-96`; `chrome()` di `build-page.ts:484-510`. `settings` hanya punya 4 kunci label (`site/settings.ts:79-90`) dan tidak punya `mascot`. Dua jalur (bagian 4, §B1). |
| 9 | Komponen `<img>` maskot generik | **Layak** | Tidak ada komponen gambar generik selain `SmartImage.vue` (srcset); maskot butuh komponen terpisah tanpa srcset. |
| 10 | Aset: SVG per state di media site | **Berisiko** | **Upload admin menolak SVG** (`packages/core/src/media/image-info.ts:3`), jadi tidak ada jalur UI. Preseden jalur skrip: `apps/web/scripts/sites/beritakonoha/demo.ts:388-407` (`storage.put` + insert `media` ber-mime SVG). Route media tidak butuh baris DB, hanya key diawali kode site (`apps/web/server/routes/media/[...key].get.ts:13-16`), tipe `svg` dikenal (`utils/media.ts:26`), header CSP `sandbox` + `nosniff` sudah ada (`utils/media.ts:55-56`) → aman untuk `<img>`. `cache-control: max-age=86400` tanpa `immutable` (`[...key].get.ts:21`) → nama file wajib berversi. |
| 11 | Ekspor 7 bust dari master `mascot/r2/*.svg` | **Layak** | `a-galuh-ekspresi.svg` (33,7 KB; 6,2 KB gz) berisi `<defs>` bersama + `a-badan`/`a-kepala` + grup `a-st-<state>` (10 state) yang masing-masing berisi panel `rect` latar + `<g transform=scale(0.5859)><g clip-path=url(#a-klip-panel)>` (`a-galuh-ekspresi.svg:99-103`) → perlu skrip ekstraksi Node (tanpa dependensi): buang `rect` panel, `scale`, label `<text>`, kembalikan viewBox 512×512. Hasil per file diperkirakan 3–4 KB gz (master bust utuh 3,2 KB gz), di bawah anggaran 8 KB. SVGO tidak terpasang; tidak perlu. |
| 12 | Font Zilla Slab di `FONTS` | **Berisiko** | `@fontsource/zilla-slab` **tidak ada** di `node_modules/.pnpm`. Zilla hanya punya bobot 300–700; invarian base "setiap font memuat 400/600/700/800" (`templates/base/src/styles/fonts.css:6-11`, tipe `Record<FontName, Record<Weight,string>>` di `fonts.ts:32-38`, `HEADING_WEIGHTS` termasuk `'800'` di `config.ts:11`) **tidak terpenuhi** → relaks tipe untuk Zilla (map 800→file 700) atau batasi. Masuk `FONTS` juga memunculkan "Zilla Slab" di dropdown huruf admin tema semua site (aditif tapi terlihat di admin). |
| 13 | Favicon, apple-touch, manifest, OG default | **Berisiko** — T3 tidak mencatat perubahan core/app | `<link rel="icon">` tunggal dari `seo.favicon` (`PublicPage.vue:63`, `seo.ts:136`); tidak ada apple-touch/manifest/theme-color (C-22 butuh core settings + `PublicPage.vue`, tetapi tidak ada di daftar T3). `/manifest.webmanifest` butuh route Nitro baru (`routes/` hanya punya ads/robots/rss/sitemap/media) karena tipe `webmanifest` tidak ada di `utils/media.ts:26`. OG: `defaultOgImageId` sudah didukung (`seo.ts:117`), diisi lewat admin (PNG diterima) → **tanpa tulis DB dari laptop**. |
| 14 | Host maskot di arena `.practice__host` | **Layak** | Kelas sudah ada: `PracticeArena.vue:305` (`PracticeGuide class="practice__host"`, figur disembunyikan CSS di menu). `PracticeArena` hanya dirender halaman ber-`viewKey: practice` (`PageView.vue:8-9,22-25`) → dampak ke Dapur/Kabar Tekno nol. 917 baris + `practice.css` 1404 baris: pekerjaan besar (M8). |
| 15 | Perbaikan mood mentor ("wajah sad/think tidak tersenyum") | **Butuh keputusan** | Hanya ada dua pose WebP beku (`guides/*-idle.webp`, `*-happy.webp`, D0.1); `GuideCharacter.vue:22-31,82-92`; `sad`/`think` hanya memiringkan pose `idle` (`practice.css:567-593`). Wajah `idle` tersenyum tipis (dilihat langsung di `bima-idle.webp`). **Wajah tidak bisa diubah lewat CSS/rig**; yang bisa: miring/redup/efek lebih tegas dan memastikan pose `happy` tidak pernah dipakai saat salah. Lihat §10 K4. |
| 16 | Beranda 7 section + "Urusan cepat" + sapaan maskot | **Layak** | Seluruh layout dari `site_themes.layouts` (ADR-008). Semua tipe section dikenal base kecuali `practice-callout` (butuh definisi, M1). Hitungan layar pertama 360×640 (§7.1 spesifikasi) belum bisa diverifikasi tanpa render. |
| 17 | C-17 `excludeShown` bawaan `false` | **Butuh keputusan (spesifikasi salah terhadap kode)** | Core **sudah selalu** mengecualikan artikel yang tampil di section sebelumnya: `build-page.ts:259-262` (komentar) dan `:268-280` (`shown`, `excludeIds`). Bawaan `false` akan **mematikan** perilaku ini dan mengubah beranda Dapur/Kabar Tekno (regresi), bertentangan dengan "bawaan mati = tanpa perubahan". Lihat §10 K2. |
| 18 | C-18/C-22/C-23 (VM aditif, tangga ikon, JSON-LD) | **Butuh keputusan** | Dibutuhkan oleh §10 spesifikasi (Organization, BreadcrumbList, apple-touch, manifest) tetapi **tidak ada** di daftar "persis" T3. `seo.ts:130-136` hanya menghasilkan JSON-LD artikel (`articleJsonLd`); menambah `Organization`/`BreadcrumbList` mengubah `<head>` **semua site** (diff DOM Dapur/Tekno). Lihat §10 K1. |
| 19 | Test/guard | **Layak dengan penyesuaian** | Bagian 5 dokumen ini. |
| 20 | T9 aktivasi `news` → `civic` | **Layak** | `site_themes` unik per (site, template_key) (`schema.ts:730`), `is_active` (`schema.ts:720`); aktivasi = baris baru + toggle; rollback = aktifkan baris `news`. `resolveTheme` mengembalikan ke fallback `base` + issue bila key tidak dikenal (`packages/template-kit/src/theme.ts:5`), jadi **deploy kode civic harus mendahului** aktivasi data. |

Kesimpulan: **keseluruhan layak**. Tiga hal tidak boleh dikerjakan "persis spesifikasi" tanpa keputusan (K1 daftar T3 tak lengkap, K2 `excludeShown` terbalik, K4 mood mentor), dan satu mekanisme harus dibuktikan di build nyata (T8).

---

## 2. Keputusan teknis

| # | Keputusan | Putusan Engineer |
|---|---|---|
| E1 | `templates/civic` vs ekstensi `base` | **Terima `templates/civic`** (T1). `base` tidak mendapat bendera/edisi (ADR-005, D1.1). Perubahan base dibatasi ke daftar T3 + tambahan yang diputuskan di §10 K1. |
| E2 | Override civic | Layout + view `home`, `article`, `category`, `search`, `not-found` (T2). View `tag`, `author`, `archive` **otomatis mewarisi base** (`manifest.ts:174`) → mereka tidak berubah tampilannya kecuali lewat CSS `.tpl-civic`. Karena spesifikasi (§7.3 "Kategori, tag, penulis, arsip") menginginkan tampilan ledger yang sama, view `tag`/`author`/`archive` memakai markup base ber-kelas `listing__*`; ledger dicapai lewat komponen `ArticleList`/`ArticleCard` base + CSS civic. Bila UX menuntut markup berbeda, tambahkan override (S). **Usulan:** tidak override, cukup CSS. |
| E3 | Mitigasi fork view | Ikuti UX §C.0-8: view civic **menyusun komponen base** (`BreadcrumbNav`, `BlockRenderer`, `ArticleReferences`, `PaginationNav`, `AdSlot`, `SmartImage`, `PracticeArena`) dan hanya fork kerangka. Tambah test kontrak: fixture yang sama (`templates/base/src/test-fixtures.ts`) dirender view base dan civic → 1 h1, breadcrumb, semua block (zero content loss), referensi, slot iklan. |
| E4 | Token T4 | Token L1 (warna/huruf/radius) lewat `defaults` manifest civic (skema base tidak berubah). Token L2 `--cv-*` **sebagai CSS custom property di `.tpl-civic`** pada `styles.css`, bukan grup token manifest: `tokensToCssVars` mengubah tiap kunci menjadi `--grup-kunci` dan menolak `url()` (`tokens.ts`), sehingga grup `cv` hanya menambah form admin yang tidak perlu. Konsisten dengan T4 (tidak ada key baru di `baseTokenSchema`). |
| E5 | T8 mekanisme | CSS civic diimpor di `CivicLayout.vue` (async). Gagal ukur → cadangan: pisah via `<link>` dinamis. Diukur di M1 sebelum merge; **gerbang: delta gz entry CSS Dapur ≤ 4 KB** (aditif base saja: C-9 + Zilla `@font-face` + `.practice__host`/`mascot` netral). |
| E6 | Jalur data maskot (T6/T7) | **Terima `ChromeView.mascot` (kontrak §3 spesifikasi tidak diubah).** Untuk *sumber*, rekomendasi **Jalur B** (bagian 4 §B1): `apps/web/scripts/sites/beritakonoha/brand.json` (+ file ekspor) dimuat lewat `nitro.serverAssets` seperti `practice.json` dan ditempel ke `chrome.mascot` di middleware seperti `attachPractice` (`middleware/site.ts:76`, `utils/site-practice.ts`). Tanpa skema settings baru, tanpa baris `media`, tanpa tulis DB. Alternatif A (`settings.mascot` di core + baris media lewat skrip VPS) **ditolak sebagai default** karena menambah migrasi data produksi dan perubahan core yang ikut dites suite DB; boleh dipilih Orkestrator bila ingin maskot dikelola dari admin. |
| E7 | Font | `Zilla Slab` aditif di `FONTS`/`fonts.css`/`fonts.ts` dengan pengecualian bobot 800 (map ke file 700). Fallback P2 (Plus Jakarta Sans 800) sudah ada di base → **tidak ada pekerjaan** bila pemilik menolak Zilla. |
| E8 | Nomor ADR | Folder `docs/adr/` melompat dari 012 ke 014; ADR-013 ada di MR !2 yang ditahan. Pakai **ADR-015** (`templates/civic`) dan **ADR-016** (jalur aset maskot) agar tidak bentrok. |
| E9 | Alternatif yang **ditolak** | (a) "edition civic" di `templates/news` (D1.1); (b) opsi tema `mascot` (D1.2); (c) `v-html` SVG (D1.3); (d) CSS civic statis di `index.ts` (melanggar T8); (e) `@view-transition` (C-25); (f) mengganti `news` langsung (merusak Dapur). |

---

## 3. Pemetaan komponen dan aset

### 3.1 Berkas baru

| Berkas | Isi |
|---|---|
| `docs/adr/015-template-civic.md`, `docs/adr/016-aset-maskot.md`, baris di `docs/adr/README.md` | M0f |
| `templates/civic/package.json` | `@framework/template-civic`, exports `.` + `./manifest`, deps `template-base`/`template-kit` (salin pola `templates/news/package.json`) |
| `templates/civic/src/manifest.ts` (+ `manifest.test.ts`) | key `civic`, `extends: baseManifest`, `menuLocations: ['header','footer','shortcuts']` (**menimpa**, harus menyebut ulang header+footer: `manifest.ts:153`), `options.copy.*`, defaults token L1, `defaultLayouts.home` |
| `templates/civic/src/index.ts` | `defineTemplate({manifest, extends: base, layout, views})` **tanpa** `import './styles.css'` |
| `templates/civic/src/CivicLayout.vue` | layout + `import './styles.css'` (T8) |
| `templates/civic/src/styles.css` (mungkin pecah per modul) | semua selector berawalan `.tpl-civic` (`tests/template-css.test.ts:45-49`) |
| `templates/civic/src/views/{Home,Article,Category,Search,NotFound}View.vue` | T2 |
| `templates/civic/src/components/` | `CivicHeader`, `MenuDrawer`, `CivicFooter`, `BrandGlyph`, `QuickLinks`, `Ledger`/`LedgerRow`, `TabFolder`, `StepTicket`, `KeyFactsSheet`, `ReadProgress`, `TocDialog`, `NextSteps`, `MascotFigure`+`SpeechBoard`, `PracticeCallout`, `HomeOpening`, `RubricPair` |
| `apps/web/scripts/mascot-export.ts` (alat bangun, tanpa dependensi) | ekstrak 7 bust + glif dari `docs/New-UI-UX/deliverables/mascot/r2/*.svg` |
| `apps/web/scripts/sites/beritakonoha/brand.json` + `brand/` (SVG, PNG ikon, OG) | data maskot, ikon, theme-color (jalur B) |
| `apps/web/server/utils/site-brand.ts` | memuat `brand.json` (pola `site-practice.ts`) |
| `apps/web/server/routes/manifest.webmanifest.get.ts` | generik; 404 bila site tanpa `brand.json` |
| `apps/web/scripts/site-brand.ts` | skrip VPS: salin berkas ke storage media (idempotent, `/srv/blog/bin/tools site:brand`) |
| `tests/` baru: `templates/civic/src/*.test.ts` (manifest, render, kontrak view), test `brand` loader | |

### 3.2 Berkas diubah

| Berkas | Perubahan | Dampak site lain |
|---|---|---|
| `templates/base/package.json` | `exports` aditif | 0 |
| `templates/base/src/index.ts` | ekspor aditif | 0 |
| `templates/base/src/config.ts`, `styles/fonts.css`, `fonts.ts`, `package.json`, `pnpm-lock.yaml` | Zilla Slab (E7) | CSS `@font-face` + admin dropdown |
| `templates/base/src/sections/definitions.ts` (+ `components.ts` tidak) | `practice-callout`; C-17 sesuai keputusan K2 | admin layout melihat tipe baru |
| `templates/base/src/styles/base.css` | C-9: fokus 3 px, reduced-motion global, target 44 px (selector `.tpl ...`, bukan `:root`) | **Visual** (P7) |
| `templates/base/src/components/SiteHeader.vue` | C-8: dua `<nav>` berlabel | DOM |
| `templates/base/src/views/NotFoundView.vue`, `CategoryView.vue` | C-15 (`homeHref`, tanpa `<code>` path), C-13 (h2 visually-hidden) | Visual kecil / DOM |
| `templates/base/src/components/practice/{PracticeArena,PracticeGuide,GuideCharacter}.vue`, `engine.ts`, `styles/practice.css` | C-21; **`engine.ts` hanya bila perlu pemetaan mood, `engine.test.ts` wajib tetap hijau** | hanya site ber-practice |
| `templates/base/src/components/MascotImage.vue` (baru, base) | `<img>` generik per state | 0 (tidak dirender tanpa `chrome.mascot`) |
| `packages/template-kit/src/view-models.ts` | `ChromeView.mascot` (opsional, aditif), `MascotView` types | 0 |
| `packages/core/src/views/build-page.ts` | `PageRequest.menuLocations`; (opsional K1: VM aditif C-18) | 0 untuk bawaan |
| `apps/web/server/middleware/site.ts` | oper `menuLocations`, tempel `mascot`/`brand` | 0 |
| `apps/web/app/templates.ts`, `server/utils/templates.ts`, `apps/web/package.json`, `pnpm-lock.yaml` | registrasi civic | byte CSS 0 bila T8 lolos |
| `apps/web/app/pages/admin/[site]/menus.vue` | daftar lokasi dari manifest tema aktif | tampilan admin tiap site tetap header/footer |
| `apps/web/app/components/PublicPage.vue` | link icon tambahan, manifest, theme-color (dari `seo.icons`), preload font dari token (sudah generik) | 0 bila kosong |
| `packages/core/src/site/provision.ts` | `MENU_NAMES.shortcuts = 'Urusan cepat'` | baris menu `shortcuts` ikut dibuat site baru (kosong) |
| `tests/multisite-names.test.ts` | M0a | — |
| `apps/web/scripts/sites/beritakonoha/agent-spec.json` | `site.template.key`, `homeLayout`, `renderingRules` (C-11) dan sumber `templates/news/src/styles.css` → civic; `agent-spec.test.ts` tidak memeriksa path sumber (diverifikasi grep), jadi sinkronisasi manual saat aktivasi | — |
| `apps/web/scripts/sites/beritakonoha/practice.json` | `practice.promote`/`reading` (UX §7) | — |
| `.gitlab-ci.yml` | tambah civic ke `SMOKE_HOSTS` + site CI ber-`--template civic` | — |

### 3.3 Aset (daftar tertutup §9.5)

| Aset | Sumber | Jalur |
|---|---|---|
| `bust-{welcoming,teaching,serious,confused,surprised,celebrating,idle}.vN.svg` | `mascot/r2/a-galuh-ekspresi.svg` (grup `a-st-*`), `viewBox 0 0 512 512` identik | `mascot-export.ts` → `scripts/sites/beritakonoha/brand/` → `site:brand` ke `MEDIA_DIR/beritakonoha/brand/` |
| `glyph.svg`, `favicon.svg` | `mascot/r2/glyph.svg` | idem |
| PNG ikon 48/180/192/512/maskable 512, favicon 16/32 | `a-galuh-icon.svg`, `glyph.svg` via `sharp@0.35.5` (terpasang) | idem; render dan periksa Orkestrator |
| OG 1200×630 ≤ 300 KB | komposisi dari bust `welcoming` + wordmark (Zilla → path) | **diunggah lewat admin** (PNG diterima) lalu `defaultOgImageId` — tanpa tulis DB dari laptop |
| Wordmark path | Zilla Slab 700 → path (butuh alat konversi font; `sharp` tidak bisa) | **Belum ada alat**; tentukan: konversi manual oleh Orkestrator atau pakai `opentype.js` sekali jalan di luar repo (bukan dependensi produksi) |

Nama file berversi (`.v1`) karena cache media `max-age=86400` tanpa `immutable`.

---

## 4. Keputusan implementasi rinci

### B1. Jalur data maskot — dua opsi
- **A (spesifikasi harfiah):** `settings.mascot` (Zod di `site/settings.ts`), `build-page.ts chrome()` memetakan media ke `ImageView`, baris `media` dibuat lewat skrip. Konsekuensi: perubahan core + suite DB + `updateSiteSettings` (`editor-repository.ts:636-677`) harus mempertahankan kunci baru + media tidak terlindungi dari hapus di perpustakaan media (`editor-repository.ts:488` hanya melindungi logo/favicon).
- **B (rekomendasi):** `brand.json` per site (serverAssets) + file di storage; core **tidak berubah**; `ImageView` dibangun dari `brand.json` (`src`, `width`, `height`, `alt: ''`). Lebih sedikit risiko produksi, sepenuhnya reversibel (hapus berkas). Pembaruan kalimat/gambar = commit + deploy (sesuai kebiasaan `practice.json`).

### B2. Header, font, preload
`PublicPage.vue:54` memuat preload dari `fontPreloads(tokens.font, tokens.weight.heading)` yang berbasis token → Zilla 700 + SS3 400 otomatis setelah `FILES` diperluas. Fallback m14 (preload hanya SS3) = ubah baris itu untuk civic via opsi, atau lewat token.

### B3. Sumber data `practice-callout` dan jembatan arena↔artikel
Definisi section tidak membawa data (`data: () => null`). Data mentor/ajakan berasal dari `practice.json`, yang hari ini hanya ditempel untuk halaman `viewKey: practice` (`utils/site-practice.ts:38-39`: `if (vm.view !== 'page' || vm.viewKey !== PRACTICE_VIEW_KEY) return`). UX §7 butuh `HomeView`, `ArticleView`, `CategoryView` mendapat `practice` (C-18). Implementasi yang tidak menyentuh core: generalisasi `attachPractice` menjadi `attachPracticePromo` (hanya `promote`/`reading`, tanpa soal) untuk view home/article/category — mengubah `view-models.ts` aditif (`practice?: PracticePromoView`) dan 1 fungsi di apps/web. **Tidak ada kueri DB tambahan** (hanya JSON ter-cache). Sama dengan jalur B.

### B4. Rilis aman
Deploy kode (civic terdaftar, belum aktif) → verifikasi di host pratinjau (`/admin/preview`) → baru aktivasi data (M10). Aktivasi tanpa deploy ulang; rollback = aktifkan baris `news`.

---

## 5. Test/guard yang terdampak

| Test | Dampak | Tindakan |
|---|---|---|
| `tests/multisite-names.test.ts` | Merah sekarang (dikonfirmasi: 1 gagal; sebutan di `.claude/agents/*`, `.claude/skills/*`). **Dua pola guard**: `/konoha/i` untuk semua kode bersama dan `PORTAL_WORDS = paspor|skck|bansos|cpns` untuk `templates/` + `apps/web/app/` non-test (baris 62-70) | M0a: kecualikan `.claude/` (dan `docs/` sudah di `ALLOWED`). **Aturan penulisan civic:** tidak boleh ada kata "konoha", "cpns", "bansos", "paspor", "skck" di `templates/civic/**` non-test, `templates/base/**`, `apps/web/app/**`. Nama tokoh ("Galuh") aman. "Info CPNS"/"Bansos" masuk lewat data site (`brand.json`, menu DB, `copy.*` default netral) |
| `tests/template-css.test.ts` | Otomatis memindai `templates/civic/src/**/*.css` (`key !== 'base'` → prefiks `.tpl-civic`); `html/body/:root/@view-transition` dilarang; `@keyframes` langkah diabaikan; `fonts.css` dikecualikan | Tulis CSS dengan awalan `.tpl-civic`; C-9 di base memakai `.tpl ...` |
| `tests/template-manifest.test.ts` | `./manifest` civic tidak boleh menjangkau `.vue/.css`; subpath base harus ada di `exports` | Manifest civic hanya mengimpor `@framework/template-base/manifest`; **jangan** mengimpor komponen di manifest |
| `tests/architecture.test.ts` + `eslint.config.js:58-66` | civic hanya boleh import `template-kit`/`template-base` (dan subpath) | patuh |
| `templates/base/src/render.test.ts`, `test-fixtures.ts` | Menguji view/komponen base; C-8, C-13, C-15, C-9 mengubah DOM | perbarui assert; tambah test netral untuk `MascotImage` (null → tidak ada DOM) |
| `templates/base/src/components/practice/engine.test.ts` | Logika Latihan CPNS tidak boleh berubah | jalankan tiap milestone yang menyentuh `practice/`; perubahan mood hanya di komponen/CSS |
| `templates/{news,magazine}/src/manifest.test.ts` | `expect(news.layout).toBe(base.layout)` dll. | tidak boleh rusak: jangan ubah `index.ts` news/magazine |
| `packages/template-kit/src/*.test.ts` | VM aditif opsional | tambah tipe saja |
| `packages/core/src/**` suite DB (`repositories`, `editor-repository`, `feeds`, `generated-repository`, `seed-consistency`, snapshot VM `view-models.snapshot.test.ts`, dll.; 13 file / 107 test gagal ECONNREFUSED di `01-baseline-qa.md`) | Tak bisa dijalankan lokal. Dengan Jalur B perubahan core hanya `PageRequest.menuLocations` (+ opsional K1) | **Gerbang = job `check` GitLab CI** (`.gitlab-ci.yml:39-79`, Postgres 18.7, `pnpm lint && typecheck && test`) pada tiap MR milestone; lokal hanya suite non-DB |
| `apps/web smoke/gate` (CI `.gitlab-ci.yml:132-135`) | Menguji render semua host template | tambah site CI `--template civic` dan host ke `SMOKE_HOSTS` (M1) |
| `packages/core/src/generated/agent-spec.test.ts` | Tidak memeriksa path sumber `renderingRules` | spec JSON diperbarui manual (M10), cek `verification.verifiedAgainstCode` |

---

## 6. MILESTONE 0 — Gerbang implementasi (S8, T10)

**Disalin utuh dari FINAL-DESIGN-SPEC §12 + T10:**

> **T10:** Milestone 0 wajib hijau sebelum commit apa pun ke `templates/base` atau registrasi `civic` (§12, S8).
>
> **Milestone 0 (S8, wajib sebelum commit ke `templates/base` / registrasi civic):**
> (a) guard `multisite-names` hijau (P10); (b) suite DB dijalankan di lingkungan yang tersedia (container/CI), atau ditulis eksplisit suite mana yang menjadi gerbang bila DB tidak ada; (c) baseline screenshot Dapur Nusantara + Kabar Tekno 360/1280 termasuk status fokus, paginasi, tag, footer; (d) baseline CSS gzip yang diunduh Dapur; (e) rekonsiliasi `site_themes` produksi vs `agent-spec.json`; (f) ADR `templates/civic` + ADR jalur aset maskot (`ChromeView.mascot` + `<img>` per state). **Kriteria keluar: (a)–(f) hijau/terarsip.**

**Cara mengerjakan tiap butir (Engineer):**

| Butir | Langkah konkret | Keluaran | Verifikasi |
|---|---|---|---|
| (a) | Tambah `[/^\.claude\//, 'definisi agent/skill orkestrasi, bukan kode aplikasi']` ke `ALLOWED` di `tests/multisite-names.test.ts:19-30` (`docs/` sudah ada di baris 22). Satu-satunya perubahan; tidak mengubah `REAL_SITES` atau `PORTAL_WORDS`. | commit kecil di `tests/` | `npx vitest run tests/multisite-names.test.ts` hijau; `tests templates packages/template-kit` = 0 gagal |
| (b) | **Gerbang ditetapkan:** (1) lokal: seluruh suite non-DB (`vitest run` memberi 107 gagal ECONNREFUSED yang diterima sebagai "DB tidak tersedia", daftar file dari `01-baseline-qa.md` §2); (2) **CI GitLab job `check` (Postgres 18.7)** pada setiap MR milestone = gerbang suite DB; (3) `smoke` + `gate` di job `build` untuk render lintas template. Bila pemilik punya mesin ber-Docker: `pnpm db:up && pnpm db:migrate && pnpm test`. | catatan di dokumen ini + hasil pipeline baseline di `main` | pipeline `check` & `build` hijau di branch sebelum M1 |
| (c) | Butuh situs yang berjalan: Postgres + `pnpm --filter @framework/web demo` (seed Dapur Nusantara = `news`, Kabar Tekno = `magazine`; `apps/web/scripts/sites/*/demo.ts`) lalu Playwright (Chromium 1148/1255 ada di `~/.cache/ms-playwright`; kebutuhan `LD_LIBRARY_PATH` tercatat di `01-baseline-qa.md`) pada `*.localhost`. Halaman: beranda, kategori (paginasi), artikel (tag, daftar isi, footer), 404; tiap 360 dan 1280; **plus status fokus** (Tab pada tautan menu, paginasi, tag, tombol). Simpan ke `docs/New-UI-UX/deliverables/screenshots/baseline-dapur/` + `baseline-tekno/`. | PNG + metrik | **Tidak bisa dikerjakan di WSL ini (tanpa Postgres).** Butuh mesin/CI ber-DB; alternatif: job CI yang menyimpan screenshot sebagai artefak. **Ini pemblokir M1+ bila tidak ada DB.** |
| (d) | `pnpm --filter @framework/web build` lalu catat `gzip -9` setiap `.output/public/_nuxt/*.css` yang dirujuk HTML Dapur (entry CSS + chunk). Ukur juga HTML beranda Dapur (kunci C-18, ≤ +2%). Perkiraan dari sumber: base 5,7 + practice 5,9 + news 5,5 + magazine 1,0 ≈ 18 KB gz sebelum minifikasi. | tabel byte di dokumen ini | build berhasil tanpa DB (diharapkan; belum diverifikasi) |
| (e) | Skrip baca-saja dijalankan **pemilik/Orkestrator di VPS** (bukan laptop): `SELECT s.code, t.template_key, t.template_version, t.is_active, t.tokens, t.options, t.layouts FROM site_themes t JOIN sites s ON s.id=t.site_id ORDER BY 1;` lalu banding dengan `agent-spec.json:91-106` (`site.template.key = news`, `ornament = ticket`, `homeLayout` 9 elemen), `practice.json`, dan menu header/footer produksi vs `menusAndClickableMap`. Catat selisih (mis. `Latihan CPNS`/`CPNS` setelah Beranda, commit 5fce44d). | tabel rekonsiliasi di roadmap | **Tidak bisa saya verifikasi** (dilarang menyentuh DB produksi) |
| (f) | Tulis `docs/adr/015-template-civic.md` (override layout+5 view, ekspor aditif base, CSS async per layout, daftar perubahan base C-xx, aturan penamaan netral) dan `docs/adr/016-aset-maskot.md` (`ChromeView.mascot`, `<img>` per state, ekspor dari master, jalur B/A, nama file berversi, SVG tidak lewat upload admin karena `image-info.ts:3`). Perbarui `docs/adr/README.md`. Catat amandemen ADR-005 §2 dan ADR-008 (tipe section baru). | 2 ADR + README | ditinjau Orkestrator |

**Kriteria keluar M0:** (a) hijau; (b) gerbang tertulis + pipeline CI baseline hijau; (c) screenshot baseline Dapur & Tekno 360/1280 terarsip; (d) tabel byte CSS terarsip; (e) tabel rekonsiliasi terarsip dan selisih dijawab pemilik; (f) ADR-015/016 `Diterima`. Tidak ada commit ke `templates/base`/registrasi civic sebelum semua terpenuhi.

---

## 7. Milestone berurutan

Ukuran: S ≤ 300 baris diff, M 300–900, L 900–2000, XL > 2000 (termasuk CSS). Setiap milestone: `pnpm lint`, `pnpm typecheck`, `npx vitest run tests templates packages/template-kit` lokal; pipeline CI (`check`, `build`) di MR; satu commit/branch per milestone di `feat/new-ui-ux-redesign`.

### M1 — Fondasi `civic` (tanpa tampilan)
- **Cakupan:** paket civic kosong-berfungsi; registrasi; ekspor aditif base; definisi `practice-callout`; `menuLocations` per request; mekanisme CSS async + **spike T8**; CI smoke civic.
- **Berkas:** `templates/civic/{package.json,src/{manifest,index,CivicLayout.vue,styles.css (kosong berprefiks)}}`; `templates/base/{package.json,src/index.ts,src/sections/definitions.ts}`; `apps/web/{app/templates.ts,server/utils/templates.ts,package.json,server/middleware/site.ts,app/pages/admin/[site]/menus.vue}`; `packages/core/src/views/build-page.ts` (+`PageRequest.menuLocations`), `site/provision.ts` (`MENU_NAMES`); `.gitlab-ci.yml`; `pnpm-lock.yaml`.
- **Test:** `civic/manifest.test.ts` (lineage `['civic','base']`, `menuLocations` memuat header/footer/shortcuts, layout/view/section diwarisi, `page/tag/author/archive` sama dengan base); test core `menuLocations` per request (suite DB di CI); test `definitions` untuk `practice-callout`; `template-css`, `template-manifest`, `architecture`, `multisite-names`.
- **Kriteria selesai:** semua test hijau lokal + CI; site CI ber-`--template civic` ter-render di `smoke`; **T8 terukur**: delta gz CSS Dapur ≤ 4 KB (dengan civic CSS dummy berukuran ±10 KB untuk membuktikan CSS tidak masuk entry); jika `features.inlineStyles` membuat HTML civic membengkak, putuskan cadangan sebelum lanjut.
- **Risiko:** CSS async tidak terpisah (T8); `menuLocations` mengubah kueri halaman (+1 kueri hanya untuk civic); `pnpm install` butuh jaringan.
- **Dampak Dapur/Tekno:** 0 piksel; satu opsi tipe section baru di admin layout.
- **Ukuran:** M.

### M2 — Perbaikan bersama base (P7) + a11y global
- **Cakupan:** C-9 (target 44 px paginasi/subkategori/daftar isi/footer/tag; cincin fokus 3 px hanya `:focus-visible`; `prefers-reduced-motion` global), C-8 (dua `<nav>` laci), C-13 (h2 visually-hidden kategori base), C-15 (404 `homeHref`, tanpa `<code>` path), C-17 sesuai putusan K2.
- **Berkas:** `templates/base/src/styles/base.css`, `components/SiteHeader.vue`, `PaginationNav.vue`, `views/{NotFoundView,CategoryView}.vue`, `render.test.ts`; (C-17) `sections/definitions.ts` + `build-page.ts`.
- **Test:** `render.test.ts` diperbarui; template-css; **screenshot diff Dapur & Tekno vs baseline M0c, hanya tiga diff yang diizinkan (P7)**, ditunjukkan ke pemilik **sebelum merge**.
- **Kriteria selesai:** diff = target 44/fokus/404 saja; persetujuan pemilik tercatat; delta CSS entry ≤ 4 KB gz (jumlahkan dengan M3 font).
- **Risiko:** target 44 px menggeser tata letak news/magazine (disadari: "Visual"); jarak vertikal berubah.
- **Dampak:** Dapur/Tekno visual terkontrol (P7).
- **Ukuran:** M.

### M3 — Token, huruf, kerangka (layout civic)
- **Cakupan:** Zilla Slab (E7), token L1 default civic, token L2 `--cv-*`, skala tipografi, `CivicHeader` (glif 32/40 + wordmark; tombol teks ≥ 360, ikon 44 px < 360; padding 8/jarak 6/4), laci `<dialog>`, baris rubrik HP bergulir, `CivicFooter` + `copy.disclaimer`, skip link, garis ganda, `BrandGlyph`. Tanpa maskot.
- **Berkas:** `templates/civic/src/{CivicLayout.vue,components/*,styles.css}`, `templates/base/src/{config.ts,styles/fonts.css,fonts.ts,package.json}`, `pnpm-lock.yaml`, `templates/civic/src/manifest.ts` (copy.*), glif SVG.
- **Test:** test render layout civic (1 `<header>`, 2 `<nav>` berlabel, skip link, footer disclaimer); `fontPreloads` untuk Zilla (test unit); `template-css`.
- **Verifikasi browser:** 320/359/360/768/1280 tanpa overflow horizontal; tinggi header 59 px (spesifikasi §4.2); fokus terlihat.
- **Kriteria selesai:** header 320 satu baris tanpa wordmark terpotong; gz font preload (Zilla 700 + SS3 400) ≈ 41,8 KB sesuai spesifikasi.
- **Risiko:** Zilla bobot 800 (E7); paket belum terpasang; `FONTS` baru terlihat di admin; wordmark path belum ada alatnya (§3.3).
- **Dampak Dapur/Tekno:** `@font-face` Zilla di CSS bersama (± < 1 KB gz); dropdown admin.
- **Ukuran:** L.

### M4 — Data & pipeline maskot/brand (tanpa menampilkan tokoh)
- **Cakupan:** `ChromeView.mascot` (tipe), `site-brand.ts` loader + `brand.json` Konoha (lines ≤ 120 karakter, `seriousCategories`, `noMascotCategories`), `MascotImage` base + `MascotFigure`/`SpeechBoard` civic, skrip ekspor (7 bust + glif), `site:brand` skrip VPS, route `manifest.webmanifest`, link ikon/apple-touch/theme-color, favicon.
- **Berkas:** `packages/template-kit/src/view-models.ts`; `apps/web/{server/utils/site-brand.ts,server/middleware/site.ts,server/routes/manifest.webmanifest.get.ts,app/components/PublicPage.vue,scripts/{mascot-export,site-brand}.ts,nuxt.config.ts (serverAssets pola brand.json)}`; `templates/base/src/components/MascotImage.vue`; civic komponen; `scripts/sites/beritakonoha/{brand.json,brand/*}`.
- **Test:** unit `site-brand` (valid/invalid/kosong → `null`); test render: `chrome.mascot === null` → **tidak ada DOM `<img>` maskot**; state tidak ada → papan tanpa tokoh, tidak pernah ganti state (spesifikasi §3); `width/height` selalu ada; pemeriksa ekspor: viewBox identik, ukuran ≤ 8 KB gz, tanpa `<text>`/`rect` panel.
- **Gerbang manusia:** Orkestrator merender ekspor (S4) sebelum slot maskot di-merge; sebelum itu slot = teks tanpa tokoh.
- **Kriteria selesai:** tidak ada request maskot di Dapur/Tekno (uji jaringan); aset 7 state + ikon terpasang di storage lokal dev.
- **Risiko:** tipe `webmanifest` route baru; cache `max-age=86400` (nama berversi); OG diisi lewat admin (aksi pemilik).
- **Dampak:** 0 (semua `null`/tanpa `brand.json`).
- **Ukuran:** L.

### M5 — Beranda
- **Cakupan:** `HomeView` civic: h1 kecil + garis ganda + dek (`copy.homeDek`), kotak cari + `QuickLinks` (menu `shortcuts`), hero, panduan pilihan (guide-list), `PracticeCallout` (mentor WebP, tanpa skor), Terbaru, pasangan rubrik (lengkap + ringkas), sapaan maskot A5 (setelah Urusan cepat), ketahanan section (C-16), `attachPracticePromo` (B3), `defaultLayouts.home` civic.
- **Berkas:** `templates/civic/src/{views/HomeView.vue,components/*,styles.css}`, `apps/web/server/utils/site-practice.ts` + `view-models.ts` (aditif).
- **Test:** kontrak view (1 h1, semua section dirender, `practice-callout` tanpa data = dilewati); test layout civic: tidak ada 3 strip beruntun (C-3); fixture strip 1 artikel & lead tanpa gambar.
- **Verifikasi browser:** 360×640 dan 320×568: h1 + cari + ≥ 4 pintu di atas lipatan (target 6; hitungan ±533 px); CLS 0; satu maskot; tanpa animasi di atas lipatan.
- **Risiko:** hitungan layar pertama berbasis spesimen; `excludeShown` (K2) memengaruhi isi pasangan rubrik.
- **Dampak:** 0.
- **Ukuran:** L.

### M6 — Artikel
- **Cakupan:** `ArticleView` civic: urutan HP (judul → meta → Intinya ≤ 640 px), langkah berkarcis, tab bagian 44 px, progres baca (M8), daftar isi HP `<dialog>` (m4), salin tautan beraria-live (M10), "Langkah berikutnya" + maskot A7/A8 (kondisional: kategori serius, jarak iklan ≥ 4 block, A9 mentor), kolom meta desktop, rujukan/BlockRenderer base utuh.
- **Berkas:** `templates/civic/src/{views/ArticleView.vue,components/{KeyFactsSheet,StepTicket,TocDialog,ReadProgress,NextSteps}.vue,styles.css}`; `agent-spec.json` `renderingRules` (disiapkan di M10).
- **Test:** kontrak "zero content loss" dengan `test-fixtures.ts` (semua tipe block, referensi, slot iklan `in-article`, 1 h1); maskot tidak muncul di kategori berita/`noMascotCategories`.
- **Risiko:** `renderingRules` agent (facts hanya di indeks 0, split setelah paragraf pertama, karcis) harus tetap benar; JS ≤ 2,5 KB gz non-arena (tanpa pustaka); `animation-timeline: view()` tanpa dukungan → statis.
- **Dampak:** 0.
- **Ukuran:** L.

### M7 — Kategori, tag/penulis/arsip, Cari, 404, Tentang
- **Cakupan:** `CategoryView` civic (tab map h1, subkategori 44 px, ledger, paginasi), `SearchView` (jumlah hasil bila `total` tersedia; **cari kosong** + saran + maskot `confused`), `NotFoundView` (kotak cari, Urusan cepat, maskot `surprised`), halaman Tentang (potret `idle` + tokoh fiksi — lewat blok/ruang di PageView base atau data), ledger untuk tag/penulis/arsip via CSS.
- **Berkas:** `templates/civic/src/{views/{Category,Search,NotFound}View.vue,components/{Ledger,TabFolder}.vue}`; **bergantung K1** bila `SearchView.total`/`CategoryView.featured` (C-18) diminta.
- **Test:** h1 → h2 → h3 benar (C-13); 404 tanpa path mentah; cari kosong menampilkan saran.
- **Risiko:** `SearchView.total` dan `CategoryView.featured` tidak ada di VM (`view-models.ts`); membutuhkan core (+1 kueri `featured` per halaman kategori, **kena semua site**) → default saya: **tunda** sampai K1 diputus; cari berhasil tanpa total dulu.
- **Dampak:** 0 (civic) — core aditif bila dilakukan.
- **Ukuran:** L.

### M8 — Arena Latihan CPNS
- **Cakupan:** C-21 di base: slot `.practice__host` (isi: `MascotImage` dari `chrome.mascot`, bust di papan terang `.cv-board` lewat CSS civic), hapus rotasi spotlight, briefing, bilah pemandu 48 px HP, peta nomor, `alertdialog` konfirmasi, `aria-live` persisten, h1 tunggal, state `welcoming/celebrating/teaching` + prefetch 2 file saat soal dimulai, cap "Latihan", lembar hasil, mentor di bidang terpisah; perbaikan mood sejauh bisa (K4). CSS arena civic (`.tpl-civic .practice*`).
- **Berkas:** `templates/base/src/components/practice/{PracticeArena,PracticeGuide,GuideCharacter}.vue`, `styles/practice.css` (hanya penambahan netral), `templates/civic/src/styles/arena.css`.
- **Test:** `engine.test.ts` tidak diubah dan hijau; test render arena (menu, host ada bila `mascot`, tidak ada bila `null`); skrip fungsi arena di browser: tahap, mode, skor TKP berbbobot, ambang, A–E/panah, retry, **`localStorage practice:v1:` lama terbaca**; keyboard dan fokus dialog.
- **Risiko:** `PracticeArena.vue` 917 baris & `practice.css` 1404 baris — perubahan terbesar pada kode fungsional; kelas `cv-*` dilarang di markup base (T3); S12 gate "stiker" (render nyata); mentor WebP beku.
- **Dampak:** Dapur/Tekno 0 (tanpa halaman practice); Konoha: seluruh fungsi harus tetap.
- **Ukuran:** XL.

### M9 — SEO, a11y, performa, polish
- **Cakupan:** JSON-LD `Organization`/`BreadcrumbList` (sesuai K1), `og:image:alt`, title beranda, canonical, preload font (m14 bila LCP memburuk), audit axe/heading/landmark, reduced-motion tabel §6.6 Visual, console/network bersih, `prefers-reduced-motion`, `aria-live`, kontras terukur.
- **Berkas:** `packages/core/src/views/seo.ts` (bila K1 setuju), `PublicPage.vue`, CSS/komponen civic.
- **Test:** unit `seo.ts` (Dapur: output sama bila K1 menolak/menggating); Rich Results Test manual.
- **Verifikasi:** 320/360/768/1280, LCP 360 tidak memburuk (bandingkan baseline), CLS 0, ukuran HTML Dapur ≤ +2%, gz CSS Dapur ≤ +4 KB.
- **Ukuran:** M.

### M10 — Aktivasi produksi dan sinkronisasi spec (langkah operasional, bukan kode)
- **Urutan (T9, D2.15):** (1) deploy kode milestone M1–M9 (civic terdaftar, belum aktif); (2) `/srv/blog/bin/tools site:brand` untuk berkas brand ke media; (3) buat baris menu `shortcuts` + butir (6–8, "Latihan CPNS" wajib) lewat admin menu (setelah `menus.vue` mengenalinya); (4) unggah OG 1200×630 via admin, set `defaultOgImageId`; (5) **buat baris `site_themes` `civic` (tidak aktif)** menyalin token/options/layout dari baris `news` + `copy.*`; pratinjau lewat `/admin/preview`; (6) toggle `is_active` ke `civic`; (7) pantau 24 jam (`log:report`); (8) sinkronkan `agent-spec.json` (`site.template.key`, `homeLayout`, `renderingRules`, sumber file, `verifiedOn`) dan `practice.json`.
- **Rollback:** aktifkan kembali baris `news` (tanpa deploy). Baris civic dibiarkan.
- **Syarat:** M0e selesai (tahu isi `site_themes` produksi), keputusan pemilik P1–P10, Gate LIVE_AUDIT S12.
- **Dampak Dapur/Tekno:** 0.
- **Ukuran:** S (operasional).

---

## 8. Risiko teknis dan mitigasi

| # | Risiko | Mitigasi |
|---|---|---|
| R1 | T8: CSS civic ikut ke semua site | CSS di dalam layout async; ukur di M1/M2/M9; cadangan `inlineStyles` / `<link>` dinamis |
| R2 | Hidrasi SSR: komponen async layout + CSS async, `<dialog>`, `animation-timeline` | Tanpa `Date`/`Math.random` saat render; `<dialog>` dibuka hanya pada klien; uji hidrasi 0 warning di `browser-check` |
| R3 | Hanya `news` → `civic` memuat view fork: perbaikan base tak sampai | E3 (compose base) + test kontrak fixture sama |
| R4 | LCP/CLS: font Zilla + gambar maskot | `width/height` wajib; maskot `lazy` kecuali 404/cari kosong; preload sesuai m14; ukur LCP 360 |
| R5 | Cache publik (CDN Cloudflare, `setPublicCache`): konten bergantung waktu | Tidak ada sapaan jam (D2.8); semua kalimat statis dari `brand.json` |
| R6 | `menuLocations` per request menambah kueri | Hanya lokasi di manifest aktif; civic +1 kueri; Dapur tak berubah |
| R7 | Regresi arena | Tidak menyentuh `engine.ts`; skrip fungsi + `engine.test.ts` tiap commit M8 |
| R8 | Suite DB tak bisa lokal | Gerbang CI (M0b); jangan merge tanpa pipeline hijau |
| R9 | Aset maskot cacat (kontur, viewBox, ukuran) | Skrip pemeriksa + render Orkestrator sebelum merge slot; fallback teks tanpa tokoh |
| R10 | SVG tidak bisa lewat upload admin | Jalur skrip VPS/berkas (B), bukan UI; keamanan `<img>` + CSP `sandbox` sudah ada |
| R11 | `pnpm add @fontsource/zilla-slab` mengubah lockfile & butuh jaringan; versi di luar repo | Pin persis seperti `lexend 5.3.0`; commit lockfile; verifikasi tersedia sebelum M3 |
| R12 | Guard penamaan memblokir kata portal di template | Aturan §5; teks khusus site lewat data |
| R13 | Perbaikan mood mentor tak bisa mengubah wajah | K4 |
| R14 | Spec agent memuat sumber `templates/news` | M10 sinkronisasi; tidak ada test yang memeriksa path |
| R15 | Perubahan `PageRequest` memengaruhi preview tema admin (`theme-preview.ts:111,122`) | Oper `menuLocations` juga di jalur preview |

---

## 9. Rencana verifikasi per milestone

- **Unit/lokal tiap milestone:** `pnpm lint` · `pnpm typecheck` (`tsc` + `vue-tsc templates` + `nuxt typecheck`) · `npx vitest run tests templates packages/template-kit` (+ `packages/core` non-DB). Output hanya kegagalan + ringkasan.
- **CI:** job `check` (Postgres) dan `build` (`smoke`, `gate`) pada setiap MR; tambahkan host civic ke `SMOKE_HOSTS`.
- **Browser (Playwright, viewport 320×568, 360×640, 768, 1280):** tidak ada overflow horizontal, satu h1, CLS 0, target sentuh ≥ 44, fokus 3 px terlihat saat Tab, reduced-motion (emulasi) tanpa animasi, console/network bersih, tidak ada `<img>` maskot di Dapur/Tekno, maksimal 1 maskot utama per halaman non-arena. Konoha butuh DB seed lokal (`beritakonoha/demo.ts`) — **saat ini tidak tersedia di WSL** → jalankan di mesin/CI ber-Postgres (lihat M0c).
- **Screenshot diff Dapur/Tekno:** setelah M2, M3, M5–M9 terhadap baseline M0c; satu-satunya diff sah = P7 (target 44, fokus 3 px, baris path 404). Diff lain = regresi.
- **Pengukuran:** gz CSS entry Dapur (M0d) vs tiap milestone; HTML Dapur ≤ +2%; LCP 360 vs baseline `screenshots/baseline/_metrics.json`.
- **Gate manusia:** render ekspor maskot (S4); S12(a) arena menu 360/1280, S12(b) `welcoming` 48 px.

---

## 10. Yang butuh keputusan Orkestrator sebelum Tahap 6

| # | Masalah | Bukti | Usulan Engineer |
|---|---|---|---|
| K1 | **Daftar "persis" T3 tidak lengkap** terhadap §10 dan UX §C. Perubahan core/app yang dibutuhkan tetapi tak terdaftar: C-5 (`menuLocations` per request + admin `menus.vue`), C-18 (VM aditif `CategoryView.featured`, `SearchView.total`, `PageView.updatedAt`, `PracticeView.reading`, `practice` di Home/Article/Category), C-22 (link ikon/apple-touch/manifest/theme-color + route `manifest.webmanifest`), C-23 (JSON-LD `Organization`/`BreadcrumbList`/`publisher.logo` di `seo.ts` — **mengubah `<head>` semua site** dan menambah 1 kueri `featured` di kategori semua site). | `FINAL-DESIGN-SPEC.md:70` vs UX §C C-5/18/22/23; `build-page.ts:95`; `seo.ts:130-136` | Tambahkan C-5 (wajib) dan C-22 (aditif, dikunci pada keberadaan `brand.json`) ke T3. **C-18 dan C-23:** setujui hanya sebagai opt-in per site (VM aditif dihitung hanya bila `theme.templateKey`/`brand` mengaktifkannya) atau tetapkan sebagai perubahan global berdiff-DOM dan masukkan ke P7. Default saya: C-23 hanya untuk site ber-`brand.json`; C-18 `featured`/`total` ditunda (cari tanpa total, kategori tanpa `featured`) |
| K2 | C-17 `excludeShown` bawaan `false` **terbalik terhadap kode**: dedup antar-section sudah selalu aktif (`build-page.ts:259-262, 268-280`). | idem | Ganti jadi prop opt-out `includeShown` (bawaan `false` = perilaku sekarang), atau hapus C-17 bila rubrik berpasangan tidak butuh duplikasi |
| K3 | Jalur data maskot: A (settings + media, core) vs B (`brand.json`, apps/web). Spesifikasi T6 menyebut "diisi core". | bagian 4 §B1 | **B**; ubah teks T6 menjadi "diisi pipeline server (middleware) dari data site"; kontrak `ChromeView.mascot` tidak berubah |
| K4 | **Mood mentor**: "wajah sad/think tidak lagi tersenyum" tidak bisa dipenuhi tanpa aset baru (dua WebP beku, `idle` tersenyum tipis). | `GuideCharacter.vue:22-31`, `practice.css:567-593`, D0.1, `§9.4` ("mentor memakai `disappointed` lewat pemetaan `sad`" — tidak ada aset `disappointed` mentor) | Terima perbaikan parsial (postur/efek lebih tegas, pose `happy` tak dipakai saat salah) dan ubah kalimat spesifikasi; render ulang mentor tetap [N] |
| K5 | **Zilla Slab tanpa bobot 800** dan belum terpasang; masuk dropdown admin semua site. | bagian 1 #12 | Terima dengan pengecualian 800→700 dan pin versi; atau gunakan cadangan P2 (PJS 800, tanpa dependensi baru) |
| K6 | **Wordmark Zilla → path** (m1) belum punya alat konversi di repo. | §3.3 | Orkestrator menyediakan SVG path, atau izinkan satu kali konversi di luar repo (`opentype.js` tidak dipasang sebagai dependensi) |
| K7 | **OG default** dan **baris menu `shortcuts`** adalah aksi data produksi (admin/VPS), bukan commit. | M10 | Pemilik/Orkestrator menjalankan; Engineer menyiapkan berkas dan skrip |
| K8 | **Pemblokir lingkungan:** baseline screenshot (M0c), suite DB, dan render Konoha lokal butuh Postgres; WSL ini tidak punya. | `01-baseline-qa.md` §2–§3; `which postgres` kosong | Tetapkan mesin/CI untuk M0c dan gerbang DB sebelum M1; tanpa itu M1 tidak boleh merge |
| K9 | View `tag`/`author`/`archive` tidak di-override (T2). Spesifikasi §7.3 menginginkan tampilan sekelas kategori. | `manifest.ts:174` | Cukup CSS civic atas markup base; konfirmasi diterima |
| K10 | Hitungan layar pertama beranda (±533 px) bergantung tinggi baris pencarian/tombol yang belum dirender. | spesifikasi §7.1 | Ukur di M5; jika < 4 pintu muat di 320×568, kurangi baris Urusan cepat di < 360 px (keputusan Orkestrator, bukan Engineer) |

---

## 11. Ringkasan perkiraan

| M | Judul | Ukuran | Tergantung |
|---|---|---|---|
| M0 | Gerbang | S–M (dokumen/tes) + pemblokir DB | — |
| M1 | Fondasi civic | M | M0, K8 |
| M2 | Perbaikan bersama base (P7) | M | M1; persetujuan pemilik atas diff |
| M3 | Token, huruf, kerangka | L | M1, K5/K6 |
| M4 | Pipeline maskot/brand | L | M1, K1, K3 |
| M5 | Beranda | L | M3, M4 |
| M6 | Artikel | L | M3 |
| M7 | Kategori/Cari/404/Tentang | L | M3, M4, K1 |
| M8 | Arena | XL | M4, K4 |
| M9 | SEO/a11y/perf | M | M5–M8 |
| M10 | Aktivasi produksi | S | M9, M0e |

---

## 12. Keputusan Orkestrator atas §10 (Ronde 3, 2026-12-11)

Semua butir K1–K10 diputus di `04-orchestrator-decisions.md` **D3.1–D3.11**; FINAL-DESIGN-SPEC §3 sudah disinkronkan. Ringkas: C-5 & C-22 masuk T3 (C-22/C-23 hanya untuk site ber-`brand.json`), C-18 `total`/`featured` ditunda, C-17 dihapus, jalur maskot B, mood mentor parsial, Zilla 800→700, wordmark dikonversi sekali jalan di M3 di luar repo, aksi data produksi milik pemilik di M10, gerbang DB = CI `check` + baseline produksi baca-saja, ADR 015/016.

---

## 13. Hasil Milestone 0 (2026-12-11)

| Butir | Status | Catatan |
|---|---|---|
| (a) guard `multisite-names` | Terpenuhi | `.claude/` dikecualikan; `tests templates packages/template-kit`: 184 lulus, 1 dilewati |
| (b) gerbang test | Sebagian | Lokal dengan Postgres 18.7 portabel dan seed bersih: **825 lulus, 1 dilewati (63 file)**; `pnpm typecheck` lulus. **Pipeline CI `check`/`build` di branch ini belum dijalankan** (belum di-push) |
| (c) screenshot baseline | Terpenuhi (dari lokal, bukan produksi) | `screenshots/baseline-dapur/`, `screenshots/baseline-tekno/`, `screenshots/baseline-multisite-metrics.json` |
| (d) byte CSS | Terpenuhi | tabel di bawah |
| (e) rekonsiliasi `site_themes` | **Belum**: skrip siap, belum dijalankan di produksi | `apps/web/scripts/sites/beritakonoha/rekonsiliasi-tema.sql` |
| (f) ADR | Terpenuhi | `docs/adr/015-template-civic.md`, `016-aset-maskot.md` |

**Kriteria keluar M0 belum penuh** sampai pipeline CI hijau (b) dan hasil (e) dibandingkan serta selisihnya dijawab pemilik.

### 13.1 Gerbang test
- Gerbang suite DB: job `check` GitLab CI pada setiap MR milestone (D3.8); render lintas template: `smoke` + `gate` di job `build`.
- Lokal: `vitest run` penuh bisa dijalankan dengan Postgres portabel di `~/.local/pg18` (server dari paket npm `@embedded-postgres/linux-x64@18.7.0-beta.19`, `psql` dari `.deb` `postgresql-client-18` dan `libpq5` 18.3-1). Nyalakan:
  `LD_LIBRARY_PATH=~/.local/pg18/pkg/package/native/lib ~/.local/pg18/pkg/package/native/bin/pg_ctl -D ~/.local/pg18/data -l ~/.local/pg18/server.log -o "-p 5432 -h 127.0.0.1 -k $HOME/.local/pg18/sock -c timezone=UTC" -w start`
- Database `blog_dev` = seed bersih (untuk test). Database `blog_baseline` = seed + demo Dapur + `fixtures.sql` (untuk screenshot).
- `pnpm lint` lokal gagal 4 error di `.github/modernize/` (file lokal yang diabaikan git, bukan bagian repo); di luar folder itu hijau.

### 13.2 Mengulang screenshot (pembanding M2+)
1. Nyalakan Postgres; `pnpm --filter @framework/web build`.
2. Jalankan server: `DATABASE_URL=<url .env, database blog_baseline> MEDIA_DIR=$HOME/.local/pg18/baseline-media PORT=3100 HOST=127.0.0.1 node --env-file=.env apps/web/.output/server/index.mjs` (variabel shell mengalahkan `--env-file`).
3. `LD_LIBRARY_PATH=~/.local/chromelibs/usr/lib/x86_64-linux-gnu node docs/New-UI-UX/deliverables/baseline-tools/capture.mjs <dir> 3100`.

Cakupan: beranda, kategori halaman 1 dan 2, artikel, tag, cari, 404 pada 360 dan 1280 (halaman penuh); fokus menu, tombol, paginasi, tag, footer. Gambar konten diganti blok abu-abu (`media.mjs`; seed tidak menyimpan file). Saat membandingkan, abaikan teks yang bergantung waktu: tanggal di header Kabar Tekno dan "Diperbarui …" pada artikel.

Temuan baseline: beranda kedua site tanpa `<h1>`; tidak ada overflow horizontal maupun gambar rusak; fokus selain footer memakai outline bawaan browser (1 px); target paginasi 36×35 px dan tag 68×38 px pada Dapur (di bawah 44 px).

### 13.3 CSS dan HTML sebelum redesign (build produksi, `gzip -9`)

| Yang diunduh | Mentah (B) | gzip (B) |
|---|---|---|
| CSS publik Dapur/Tekno: `PublicPage.*.css` (satu-satunya `<link rel=stylesheet>`; memuat base, news, magazine, practice, `@font-face`) | 111.832 | 23.775 |
| HTML beranda Dapur (termasuk `<style>` token inline) | 19.448 | 4.582 |
| HTML kategori Dapur | 17.062 | 3.922 |
| HTML beranda Tekno | 19.602 | 4.559 |
| HTML kategori Tekno | 17.917 | 4.231 |

Ambang: CSS publik Dapur ≤ 23.775 + 4.096 = **27.871 B gzip** (T8). HTML diukur dengan data baseline; bandingkan hanya dengan data yang sama.

### 13.4 Menjalankan rekonsiliasi (e), oleh pemilik/Orkestrator di VPS
Salin `rekonsiliasi-tema.sql` ke VPS, lalu `/srv/blog/bin/tools psql -v ON_ERROR_STOP=1 -f - < rekonsiliasi-tema.sql > rekonsiliasi.txt`. Seluruh query berada dalam transaksi `READ ONLY`. Sudah diuji di database dev. Bandingkan dengan `agent-spec.json` (`site.template`, `site.homeLayout`, `menusAndClickableMap`) dan `practice.json`.

### Hasil penutupan M0 (2026-12-11, Orkestrator)

- **(b)** MR !3, pipeline 3184209403 (`1665c93`): `check`, `db`, `build` hijau.
- **(e)** Rekonsiliasi `site_themes` produksi (baca-saja): `news` 1.0.0, `ornament = ticket`, header/footer, halaman, kategori cocok dengan `agent-spec.json`. Satu selisih: section "Tata cara mengurus" menunjuk kategori `tata-cara` yang tidak ada; atas perintah pemilik diganti di produksi menjadi "Panduan layanan" / `panduan-layanan` (cadangan di `~/playbook-backups/site_themes-layouts-beritakonoha-2026-12-11.json`). Heading produksi masih Plus Jakarta Sans (berubah di M3/M10).
- **Semua gerbang M0 terpenuhi.**

---

## 14. Hasil Milestone 1 (2026-12-11)

- Lokal (Postgres portabel): `vitest run` 834 lulus, 1 dilewati; `pnpm typecheck` lulus; `pnpm lint` hanya gagal di `.github/modernize/` (lihat §13.1). Smoke (termasuk `civic.localhost`), `gate`, `gate:admin`, `gate:proxy`, `gate:content` lulus pada database sekali pakai. **Pipeline CI belum dijalankan** (belum di-push).
- **T8:** dengan CSS civic dummy 15.598 B gzip, CSS publik tetap 111.832 B / 23.775 B gzip. CSS civic menjadi chunk `CivicLayout.*.css`; tanpa pengaturan, Nuxt menyisipkannya ke HTML civic (48.936 B), jadi `features.inlineStyles` dimatikan khusus `templates/civic/`. Setelah itu halaman civic memakai `<link>` terpisah.
- **Admin menu:** `GET /api/admin/sites/{id}/menus` memberi lokasi menurut template aktif; baris menu `shortcuts` yang belum ada dibuat saat item pertama disimpan (`editor.ensureMenu`).
- **Catatan untuk M10:** tab "Urusan cepat" baru muncul setelah `civic` aktif, jadi langkah (3) (isi menu `shortcuts`) dikerjakan sesudah langkah (6), atau barisnya diisi lewat SQL di VPS sebelum aktivasi.
- Admin Tema di semua site kini menawarkan template "Civic" (belum bertampilan) dan tipe section `practice-callout`. Jangan diaktifkan sebelum M10.

---

## 15. Hasil Milestone 2 (2026-12-11)

- P7 diterapkan di `templates/base` (ketiga site): target 44 px (paginasi, subkategori, daftar isi, footer, tag), cincin fokus 3 px `:focus-visible`, 404 tanpa path mentah dengan tautan `homeHref`. Ditambah reduced-motion global (C-9) dan h2 tersembunyi di kategori (C-13). C-8 tidak perlu perubahan: dua `<nav>` laci sudah berlabel "Rubrik" dan "Menu utama". P8 dan P9 tidak dikerjakan; C-17 sudah dihapus (D3).
- `vitest run` 836 lulus, 1 dilewati; `pnpm typecheck` lulus; `eslint templates` bersih. Pipeline CI belum dijalankan (belum di-push).
- CSS publik: 112.629 B / 23.910 B gzip (+135 B dari baseline; ambang 27.871 B).
- Browser (Dapur + Tekno, 360 dan 1280): target terukur semua ≥ 44 px; cincin muncul saat Tab, tidak saat klik. Pengecualian: `iframe` video sematan tidak mendapat cincin.
- Bukti untuk pemilik **sebelum merge**: `screenshots/m2-sebelum-sesudah.png`; screenshot penuh di `screenshots/m2/`. Persetujuan tampilan: **belum dicatat**.

---

## 16. Hasil Milestone 3 (2026-12-11)

- **Dikerjakan:** `@fontsource/zilla-slab` 5.3.0 (versi dipin; bobot 400/600/700, `'800'` dipetakan ke file 700) di `templates/base`; token L1 bawaan civic + opsi `copy.disclaimer` / `copy.homeDek` (bawaan netral, teks khas site masuk lewat data); token L2 `--cv-*` (`styles/tokens.css`); `CivicLayout` dengan `CivicHeader`, `MenuDrawer` (`<dialog>`), `CivicFooter`, `BrandGlyph`; baris rubrik HP bergulir dengan penanda tepi; submenu `<details>` di desktop; skip link; garis ganda. Tanpa maskot.
- **Menu tombol:** Cari = `<details>` (jalan tanpa JS); Menu = tautan ke `#menu-situs` sebelum hidrasi, lalu tombol pembuka laci.
- **Wordmark (D3.6, diizinkan pemilik):** "BeritaKonoha.id" Zilla Slab 700 diubah ke path sekali jalan dengan opentype.js yang dipasang di direktori sementara di luar repo (bukan dependensi). Hasil: `apps/web/scripts/sites/beritakonoha/brand/wordmark.v1.svg` + `zilla-slab-OFL.txt` + `README.md`. Header masih memakai teks nama site; pemasangan gambar wordmark ikut jalur brand di M4. Titik "i" ketupat (spesifikasi §3.5) belum dibuat: hasilnya Zilla polos.
- **Daftar isi (keputusan pemilik atas butir M2 #9):** baris 44 px hanya `@media (pointer: coarse)`; pointer halus kembali rapat seperti sebelum M2 (jarak 0,375 rem; rel 0,5 rem). Bukti: `screenshots/m3/toc-dapur-1280-sebelum-kiri-sesudah-kanan.png`, `toc-dapur-360-sesudah-pointer-halus.png`, `toc-dapur-360-sesudah-sentuh.png`.
- **Pengukuran:** `vitest run` penuh 849 lulus, 1 dilewati; `pnpm typecheck` dan `eslint templates tests` bersih. CSS publik 115.051 B / **24.076 B gzip** (baseline 23.775 B, ambang 27.871 B); CSS civic = chunk terpisah `CivicLayout.*.css` 2.957 B gzip. Diff Dapur/Tekno vs `screenshots/m2`: hanya artikel Dapur 1280 (daftar isi kembali rapat) dan fokus tag 1280; semua lain identik.
- **Browser (civic, 320/359/360/768/1280):** tanpa overflow horizontal; semua target header ≥ 44 px; header 52 px bar + 44 px rubrik + garis ganda; wordmark Zilla tidak terpotong di 320; Cari memfokuskan kolom, Esc menutup, laci modal menutup dan mengembalikan gulir. Screenshot: `screenshots/m3/`.
- **Tidak terpenuhi:** tinggi footer HP ≤ 60% layar (±599 px dari 640 px dengan 6 Urusan cepat + 5 tautan, target 44 px); smoke/gate CI belum dijalankan; hitungan `<h1>` beranda 0 (milik M5).

---

## 17. Hasil Milestone 4 (2026-12-11)

- **Dikerjakan:** tipe `ChromeView.mascot` + `brand` (opsional, aditif; `MascotView`, `BrandView`); `brand.json` BeritaKonoha (7 state, 9 kalimat <= 120 karakter sebagai usulan untuk ditinjau redaksi, `seriousCategories: [bantuan-sosial]`, `noMascotCategories: [berita, politik-nasional, politik-daerah]`); loader `site-brand-config.ts` (skema Zod ketat) + `site-brand.ts` yang ditempel middleware, `serverAssets` memuat `brand.json`; route `manifest.webmanifest` (404 tanpa `brand.json`); tautan ikon/apple-touch/manifest/theme-color di `PublicPage.vue` hanya bila `chrome.brand`; `MascotImage` (base, `<img>` dekoratif) + `mascotSlot`/`articleMascotSlot` (aturan state tidak diganti, rubrik tanpa maskot); `MascotFigure` + `SpeechBoard` (civic, belum dipasang di view mana pun); `mascot:export` (7 bust + glif/favicon SVG + PNG ikon + maskable + OG) dan `site:brand` (salin ke media, `--dry-run`, tolak SVG berskrip) + entri `deploy/tools.sh`.
- **Anggaran aset:** bust 2.608 sampai 2.904 B gzip per file (batas 8.192); viewBox 0 0 512 512 identik; tanpa `<text>`, latar panel, filter, gradien; semua rujukan `#id` lengkap. OG 22 KB (batas 300 KB). Ikon: 16, 32, 48, 180, 192, 512, maskable 512.
- **Pengukuran:** `vitest run` penuh 895 lulus + test baru; `pnpm typecheck` lulus; `eslint` hanya gagal di `.github/modernize/` (lihat §13.1). CSS publik **115.051 B / 24.076 B gzip, tidak berubah dari M3**; chunk civic 3.132 B gzip (+175 B mascot.css). HTML beranda, cari, dan 404 Dapur/Tekno identik byte per byte setelah nama aset ber-hash dinormalkan (sebelum/sesudah M4); tidak ada `/media/*/brand`, manifest, theme-color, atau data maskot di dalamnya; `/manifest.webmanifest` 404 di Dapur, Tekno, dan site civic tanpa `brand.json`.
- **Site ber-brand (basis data uji sekali pakai):** manifest 200 `application/manifest+json`, enam tag `<head>` brand muncul, berkas brand terlayani lewat `/media` (CSP sandbox, nosniff) dan 404 dari domain site lain; halaman tidak memuat `<img>` maskot (slot belum dipasang), data maskot hanya ada di payload hidrasi.
- **Bukti untuk S4 (Orkestrator merender ekspor):** `screenshots/m4/aset-bust-7-state.png`, `aset-tangga-ikon.png`, `aset-og-default.png`. Catatan Gate S12(b): state `welcoming` menggambar mata tertutup tersenyum; bila terbaca "mengantuk" di 48 px, pakai `idle` untuk sapaan beranda (ganti kunci di `brand.json`, bukan kode).
- **Tidak dikerjakan / tidak terpenuhi:** wordmark gambar di header (`wordmark.v1.svg` memakai `currentColor`, yang menjadi hitam bila dimuat lewat `<img>`, dan ".id" abu butuh path terpisah; header tetap teks nama site); JSON-LD `Organization`/`publisher.logo` (C-23, bukan cakupan M4); OG belum diunggah (aksi pemilik, M10); aset belum disalin ke media produksi; pipeline CI belum dijalankan (belum di-push).

---

## 18. Hasil Milestone 5 (2026-12-11)

- **Dikerjakan:** `HomeView` civic (h1 kecil + garis ganda + dek `copy.homeDek`, kotak cari berlabel + Urusan cepat dari menu `shortcuts`, sapaan maskot A5 setelah Urusan cepat, sorotan, panduan pilihan, band latihan, Terbaru ber-ledger, rubrik berpasangan, indeks); `practice.promote` (opsional di `practice.json`, divalidasi core) + `HomeView.practice` tanpa soal dan tanpa kueri DB; `defaultLayouts.home` civic netral; varian wordmark berwarna tetap (D5.4) dipakai header dan footer lewat `<img>`; kalimat maskot `home` diubah agar menunjuk "kotak cari di atas".
- **Layout produksi (hanya berkas):** `apps/web/scripts/sites/beritakonoha/beranda-civic.layout.json` + `beranda-civic.sql` (bawaan uji coba/ROLLBACK; `-v apply=1`; membuat/memperbarui baris `civic` tidak aktif, tidak menyentuh `news`). Diuji di database lokal sekali pakai (uji coba, terapkan, ulang, dan jalur insert). Belum dijalankan di VPS.
- **Layar pertama (D3.10):** 320x568: h1, dek, kotak cari, dan keenam pintu terlihat penuh (pintu terbawah 559 px dari 568). 360x640: pintu terbawah 538 px. Peringkasan 2 baris + "Semua urusan" **tidak diperlukan** dan tidak dibuat.
- **Browser (320x568, 360x640, 768, 1280):** 1 h1, tanpa overflow horizontal, tanpa gambar rusak, tanpa galat konsol, 1 maskot, tanpa animasi. Maskot statis (A5, D1.14); animasi masuk `view()` dibuat di M6 bersama slot di bawah lipatan.
- **CLS tidak 0:** 0,004-0,031 dari pergantian huruf web (SS3 700 tidak di-preload; gambar tidak menyumbang). Masuk M9 (preload atau `size-adjust`).
- **Belum seperti blueprint:** judul sorotan HP tidak "menggantung" dan gambar tidak full-bleed; skor latihan `localStorage` tidak ditampilkan (UX 3.2); Urusan cepat 4 kolom baru mulai 1000 px.
- **Pengukuran:** `vitest run` penuh 917 lulus, 1 dilewati; `pnpm typecheck` lulus; `pnpm lint` hanya gagal di `.github/modernize/` (§13.1); smoke (tekno, kuliner, civic) dan gate paralel lulus lokal. CSS publik **115.051 B / 24.076 B gzip, tidak berubah** (ambang 27.871 B); chunk civic 23.761 B / 4.719 B gzip.
- **Dapur/Tekno:** dibanding `screenshots/m2`, beda hanya daftar isi Dapur 1280 (sudah dari M3); selisih gambar lazy pada tangkapan artikel adalah waktu muat.
- **Screenshot:** `screenshots/m5/` (data contoh sintetis dari `make-fixtures.mjs`; gambar sampul gradasi, bukan foto). Pipeline CI belum dijalankan (belum di-push).

---

## 19. Hasil Milestone 6 (2026-12-11)

- **Dikerjakan:** `ArticleView` civic (urutan HP, Intinya bergaris ganda, karcis untuk daftar bernomor, "Di artikel ini" >6 bagian di `<details>`, bilah bagian 44 px + progres `scroll()` + `<dialog>`, satu tombol Bagikan, salin tautan berlabel `role="status"`, "Langkah berikutnya", kolom meta dan daftar isi di desktop); `ArticleView.practice` + `promote.categories/tags/setByTag` (A9, tanpa kueri DB); opsi `copy.editorialHref` ("Cara kami menulis"); urutan render dipindah ke `templates/base/src/article.ts` (markup base identik, diperiksa).
- **Penyimpangan dari spesifikasi:** animasi masuk maskot memakai `IntersectionObserver` + keyframes 260 ms, bukan `animation-timeline: view()` (timeline gulir tidak bisa "sekali" dan tidak punya durasi). Hanya state `teaching`; `serious` diam. Rubrik tanpa/serius dihitung dari rubrik artikel beserta induknya.
- **Pengukuran:** `vitest run` penuh 926 lulus, 1 dilewati; `pnpm typecheck` lulus; `pnpm lint` hanya gagal di `.github/modernize/`; smoke dan gate paralel lulus lokal. CSS publik tetap **115.051 B / 24.076 B gzip**. Dapur/Tekno dibanding `screenshots/m2`: beda hanya daftar isi (sudah dari M3) dan gambar lazy yang belum termuat saat ditangkap.
- **Browser (320, 360x640, 768, 1280):** 1 h1, tanpa overflow, tanpa gambar rusak, tanpa galat konsol; tepi atas Intinya 576 px (panduan, 360x640); daftar isi 44 px hanya `pointer: coarse` (fine 24 px); reduced-motion dan tanpa JS: maskot tampil diam.
- **Tidak dikerjakan:** domain ditulis di daftar sumber (komponen base dipakai apa adanya); iklan 300x600 di kolom kanan (tidak ada posisi iklannya); tautan dalam `#set-…` ke arena (M8); kartu ajakan di kategori CPNS (M7); `renderingRules` di `agent-spec.json` (M10). Pada 320x568 tepi atas Intinya 608 px (di bawah lipatan).
- **Untuk M10:** `beranda-civic.sql` kini juga mengisi `copy.editorialHref`.
- **Screenshot:** `screenshots/m6/` (data contoh sintetis, `make-fixtures.py`; gambar sampul gradasi). Pipeline CI belum dijalankan (belum di-push).

---

## 20. Hasil Milestone 7 (2026-12-11)

- **Dikerjakan:** view civic `category` (h1 tab map, subkategori 44 px, ledger, "Halaman X dari Y" di HP), `search` (tanpa total; kosong = papan maskot `confused` + Urusan cepat + rubrik), `not-found` (tanpa path mentah; maskot `surprised`); kartu ajakan latihan di rubrik yang terdaftar (`CategoryView.practice`, tanpa kueri DB); potret `idle` di halaman Tentang lewat `mascot.aboutPage` di `brand.json` -> `MascotView.aboutHref`, dirender `CivicLayout` (view `page` tidak ditimpa); tag, penulis, arsip, dan halaman statis cukup CSS civic (D3.9). D2.10 tidak dikerjakan.
- **Pengukuran:** `vitest run` penuh 934 lulus, 1 dilewati; `pnpm typecheck` dan `eslint templates tests apps packages` bersih; smoke (tekno, kuliner, konoha/civic) dan gate paralel lulus lokal. CSS publik tetap **115.051 B / 24.076 B gzip** (hash berkas sama; ambang 27.871 B); chunk civic 39.996 B / 7.043 B gzip.
- **Browser (320, 360, 1280):** tanpa overflow horizontal, tanpa gambar rusak, target ketuk terukur >= 44 px, satu maskot hanya di cari kosong, 404, dan Tentang. Galat konsol hanya status 404 halaman 404 itu sendiri.
- **Tidak terpenuhi:** tag dan penulis masih loncat h1 -> h3 (markup base tidak diubah agar situs lain 0 diff); tag tanpa breadcrumb dan arsip tanpa gaya paginasi HP "X dari Y" (base); 404 tanpa daftar "Terbaru" (`NotFoundView` tidak membawa artikel); cari tanpa total dan kategori tanpa sorotan (D3.1, sengaja); `PageView.updatedAt` tidak ada.
- **Untuk M10:** halaman Tentang harus beralamat `/p/tentang-kami`; penafian footer di `beranda-civic.sql` masih "Situs ini bukan situs pemerintah." (spesifikasi menyebut nama situs).
- **Screenshot:** `screenshots/m7/` (data contoh sintetis; gambar sampul gradasi). Pipeline CI belum dijalankan (belum di-push).

---

## 21. Hasil Milestone 8 (2026-12-11)

- **Dikerjakan:** arena di `templates/base` (satu h1 "Latihan Ujian CPNS" dengan `practice.title` sebagai eyebrow; rotasi sorotan dihapus; kartu ber-id `set-<key>`; briefing dengan 3 fakta dan label mode netral; bilah pemandu 48 px + balon penuh di bawah pilihan; peta nomor `<details>` bertanda ✓/?; dialog `alertdialog` (fokus ke judul, Esc, kembali ke pemicu); satu wilayah `aria-live`; peringatan 5 menit; label "Di atas ambang latihan (proporsional)" / "Belum mencapai ambang latihan"; cap "Latihan" hanya di atas ambang; konfeti dihapus; maskot `welcoming` di menu dan `celebrating`/`teaching` di hasil, dipra-muat saat soal dimulai; postur `sad`/`think` lebih tegas); tampilan civic `styles/arena.css`; `PracticeView.reading` dari `practice.json`; ajakan di artikel ber-tag menaut ke `#set-<key>`; penafian di `beranda-civic.sql`; `practice.title` menjadi "Akademi · Latihan".
- **Tidak berubah:** `engine.ts` dan `engine.test.ts`; kunci `practice:v1:` (catatan lama terbaca; ulang sebagian tidak mengubah skor).
- **Pengukuran:** `vitest run` penuh hijau; `pnpm typecheck` dan `eslint templates tests apps packages` bersih; smoke (tekno, kuliner, konoha/civic) dan gate paralel lulus lokal. CSS publik 116.012 B / **24.253 B gzip** (+177 B; ambang 27.871 B); chunk civic 7.799 B gzip. Dapur/Tekno dibanding `screenshots/m2`: beda hanya dua tangkapan yang sudah berubah di M3.
- **Browser (320, 360, 1280):** satu h1, tanpa overflow horizontal, target ketuk >= 44 px, tanpa galat konsol; Esc dialog, panah, A-E, `#set-tkp` diuji (`screenshots/m8/`, data contoh lokal).
- **Tidak terpenuhi:** breadcrumb arena (`PageView` tanpa breadcrumb); "Skor terbaik · 3 hari lalu" (catatan skor tanpa tanggal, logika engine tidak diubah); hitung-naik skor (M18); data `reading` belum diisi (butuh daftar artikel yang benar-benar terbit) sehingga "Bahan bacaan"/"Pelajari lagi" belum tampil, dan tautan mati tidak divalidasi otomatis; maskot hasil dan cap tidak ada pada set tanpa ambang (SKB); gate S12(a) menunggu penilaian Orkestrator.
- **Untuk M10:** arena berada di base, jadi perubahan ini (termasuk maskot) sudah tampil pada template `news` begitu kode di-deploy: jalankan `tools site:brand --site beritakonoha` bersamaan dengan deploy, kalau tidak gambar maskot 404. `practice.json` ikut image (tanpa aksi data). Pipeline CI belum dijalankan (belum di-push).

---

## 22. Hasil Milestone 9 (2026-12-11)

- **JSON-LD (C-23, D3.1):** `apps/web/server/utils/site-structured-data.ts` hanya untuk site ber-`brand.json`: `Organization` (nama, url, logo) di beranda, `BreadcrumbList` di artikel dan rubrik, `publisher.logo` di Article. Core tidak berubah; site tanpa brand mendapat JSON-LD lama apa adanya.
- **CLS huruf web:** template civic ikut mem-preload Source Sans 3 700 (`bodyPreloadWeights`). Byte font yang diunduh tetap 57.392 B; byte yang di-preload 41.796 -> 57.392 B (di atas anggaran preload 41,8 KB di spesifikasi, sengaja).
- **A11y:** kontras `.practice-mode__desc` dan `.practice-q__source` di arena civic (axe serious), landmark "Rubrik" ganda di 404, `role="status"` pada h2 cari kosong.
- **Lint:** `localStorage` ganda di `screenshots/m8/capture.mjs` (akan menggagalkan job `check`).

Pengukuran lokal (4G lambat, CPU 4x, median 3 muat, data contoh), sebelum -> sesudah:

| Halaman | CLS 360 | CLS 1280 | LCP 360 (ms) | LCP 1280 (ms) |
|---|---|---|---|---|
| beranda | 0,0264 -> 0,0000 | 0,0314 -> 0,0000 | 3109 -> 3195 | 3490 -> 3603 |
| artikel | 0,0067 -> 0,0000 | 0,0128 -> 0,0000 | 3120 -> 3194 | 3129 -> 3175 |
| rubrik | 0,0060 -> 0,0000 | 0,0103 -> 0,0000 | 3059 -> 3083 | 3072 -> 3095 |
| cari kosong | 0,0087 -> 0,0000 | 0,0056 -> 0,0000 | 3051 -> 3054 | 3051 -> 3076 |
| 404 | 0,0079 -> 0,0000 | 0,0624 -> 0,0000 | 3032 -> 3062 | 3032 -> 3101 |
| arena | 0,0054 -> 0,0001 | 0,0043 -> 0,0000 | 3201 -> 3274 | 3219 -> 3285 |

- CSS publik **116.012 B / 24.253 B gzip, tidak berubah** (ambang 27.871 B); chunk civic 7.799 -> 7.817 B gzip. HTML 18 halaman Dapur/Tekno identik setelah nama aset ber-hash dinormalkan.
- axe (WCAG 2.2 AA + best-practice), termasuk laci menu, daftar isi, dan arena dari menu sampai hasil: 0 serious/critical. Satu h1 per halaman, tanpa overflow di 320/360/768/1280, cincin fokus 3 px pada urutan Tab, tanpa gerak saat reduced-motion, tanpa galat konsol selain status 404 halaman 404.
- `vitest run` 946 lulus, 1 dilewati; `pnpm typecheck` lulus; `pnpm lint` hanya gagal di `.github/modernize/`; smoke (tanpa DB dan 4 host), gate, gate:admin, gate:proxy, gate:content lulus pada database sekali pakai.
- **Tidak terpenuhi:** LCP lab di atas 2,5 dtk (sebelum dan sesudah); tag dan penulis masih h1 -> h3 (markup base); tag, halaman statis, dan arena tanpa breadcrumb sehingga tanpa `BreadcrumbList`; `WebSite` dan `author.url` tidak ditambah (di luar D3.1); Rich Results Test, pembaca layar, dan HP asli belum diuji; tinggi footer HP (D5.5) tidak diubah. Di luar cakupan: CLS beranda Dapur 320 = 0,2015 (template `news`, sama sebelum dan sesudah).

### 22.1 Langkah M10 (pemilik/Orkestrator; belum ada yang dijalankan)

Perintah VPS sebagai root di `/srv/blog`. Tidak ada migration baru di branch ini.

0. Sebelum merge: setujui diff tampilan P7 (`screenshots/m2-sebelum-sesudah.png`), gate S12(a)/(b), kalimat maskot di `brand.json` oleh redaksi, keputusan footer D5.5. Pastikan pipeline MR hijau.
1. Merge ke `main` (pipeline otomatis men-deploy). Arena baru langsung tampil di template `news`; tautan ikon dan gambar maskot 404 sampai langkah 2.
2. Segera: `/srv/blog/bin/tools site:brand --site beritakonoha --dry-run`, lalu tanpa `--dry-run`. Cek `curl -sI https://<domain>/media/beritakonoha/brand/favicon.v1.svg` = 200.
3. Rekonsiliasi: `/srv/blog/bin/tools psql -v ON_ERROR_STOP=1 -f - < rekonsiliasi-tema.sql > rekonsiliasi.txt`. Pastikan rubrik `cpns`, `bantuan-sosial`, `berita`, tag `urusan-populer` (dipasang pada artikel pilihan), dan halaman `/p/tentang-kami` ada.
4. Admin > Media: unggah `brand/og-default.v1.png` dengan teks alternatif; Admin > Pengaturan: jadikan gambar OG bawaan.
5. `/srv/blog/bin/tools psql -v ON_ERROR_STOP=1 -f - < beranda-civic.sql` (uji coba), lalu ulangi dengan `-v apply=1`. Baris `civic` dibuat tidak aktif.
6. Admin > Tema: pilih Civic, periksa pratinjau (beranda, artikel, rubrik, cari, 404, arena) di 360 px, lalu "Simpan dan aktifkan". Halaman publik ter-cache hingga 60 dtk.
7. Segera: Admin > Menu > "Urusan cepat", isi 6-8 butir termasuk "Latihan CPNS".
8. Pantau 24 jam: `docker compose logs app | /srv/blog/bin/tools log:report`; cari log `brand config invalid` dan `page issue`; jalankan Rich Results Test untuk beranda, satu artikel, satu rubrik.
9. Engineer: sinkronkan `agent-spec.json` (`site.template.key`, `homeLayout`, `renderingRules`, `verifiedOn`).

**Rollback.**
- Tampilan (tanpa deploy): Admin > Tema, pilih News, "Simpan dan aktifkan". Bila admin tidak bisa, di `tools psql`:
  `BEGIN; UPDATE site_themes SET is_active=false WHERE site_id=(SELECT id FROM sites WHERE code='beritakonoha') AND template_key='civic'; UPDATE site_themes SET is_active=true WHERE site_id=(SELECT id FROM sites WHERE code='beritakonoha') AND template_key='news'; COMMIT;`
- Kode (arena, base, JSON-LD): ganti tema ke News dulu, lalu `/srv/blog/bin/deploy rollback`, karena versi lama tidak mengenal template `civic`. Revert di `main` setelahnya agar push berikutnya tidak memasangnya lagi.
- Berkas brand di media, menu `shortcuts`, dan baris `civic` boleh dibiarkan.
