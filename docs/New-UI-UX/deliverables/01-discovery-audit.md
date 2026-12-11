# 01 — Discovery Audit BeritaKonoha.id (Tahap 1)

- Agent: `redesign-ux-architect` (Principal UX Researcher & Information Architect), mode `DISCOVERY`
- Tanggal: 2026-12-11 · Branch: `feat/new-ui-ux-redesign`
- Sumber: kode nyata di repo (READ-ONLY terhadap `apps/`, `packages/`, `templates/`, `design-system/`). Semua rujukan berbentuk `path:baris`.
- Batasan jujur:
  - Audit ini **tidak** merender halaman di browser. Bukti visual, kontras terukur, dan ukuran HTML menjadi tugas `redesign-qa-verifier` (`01-baseline-qa.md`). Klaim yang butuh verifikasi render ditandai **[verifikasi QA]**.
  - Nilai tema produksi Berita Konoha (token, opsi, layout section) **tersimpan di database** (`site_themes`), tidak di repo. Nilainya dikutip dari dokumen yang mencatatnya (`docs/desain/u4.md:89`, `apps/web/scripts/sites/beritakonoha/agent-spec.json:90-105`).

---

## 0. Ringkasan eksekutif

1. **Berita Konoha bukan template sendiri.** Site ini memakai template `news` + opsi `ornament: 'ticket'` (`agent-spec.json:90-94`), template yang **sama** dengan `dapur-nusantara` (`packages/db/seed/dev_seed.sql:51-57`). Setiap perubahan di `templates/news` atau `templates/base` langsung mengenai Dapur Nusantara (dan base juga mengenai Kabar Tekno). Identitas Konoha hanya boleh masuk lewat token, opsi tema, kosakata site, atau data site (ADR-005).
2. **Beranda tidak punya `<h1>`.** `HomeView.vue` tidak merender h1 sama sekali (`templates/base/src/views/HomeView.vue:20-77`); judul pertama adalah h2 kotak cari (`SearchBoxSection.vue:22-27`). Ini cacat SEO dan aksesibilitas yang paling jelas.
3. **"Loket kaku" vs "arena hidup" adalah dua bahasa desain yang tidak saling kenal.** MASTER melarang animasi, ikon, dan hiasan (`design-system/berita-konoha/MASTER.md:18,77-79`), sedangkan `/p/latihan-cpns` adalah satu-satunya halaman beranimasi dengan 4 pemandu chibi (`design-system/berita-konoha/pages/latihan-cpns.md:7-12`). Tidak ada jembatan: beranda, kategori CPNS, dan artikel tidak pernah menyebut arena; arena tidak menautkan artikel CPNS.
4. **Penemuan konten lemah.** Pencarian hanya mencocokkan token persis (`websearch_to_tsquery('simple')`, tanpa stemming/prefiks/typo; `packages/core/src/repositories/content-repository.ts:332-349`) dan hanya mencari artikel, bukan halaman statis. Hasil kosong dan 404 adalah jalan buntu (`SearchView.vue:42-45`, `NotFoundView.vue:9-17`).
5. **Fondasi teknis kuat dan wajib dihormati:** SSR penuh tanpa navigasi klien (ADR-007), skema URL baku (ADR-006), canonical/OG/RSS/sitemap lengkap, srcset WebP, font self-host + preload, prefetch dimatikan untuk hemat kuota. Redesign tidak perlu (dan tidak boleh) membongkar ini.
6. **Drift dokumen ↔ kode:** token di MASTER (`--c-band`, `--c-focus`, `--c-mark`, `--c-control`, `--c-share`) tidak ada di kode; klaim "tidak ada teks < 15 px" dan "cincin fokus 3 px selalu terlihat" tidak sepenuhnya benar di CSS (rincian §9).

---

## 1. Arsitektur & alur render

| Lapisan | Fakta | Rujukan |
|---|---|---|
| Aplikasi | Satu Nuxt 4 untuk publik, `/admin` (SPA, `ssr:false`), dan API | `apps/web/nuxt.config.ts:6-16` |
| Rute publik | Semua path selain `/admin` → satu catch-all `pages/[...slug].vue` → `PublicPage.vue` | `apps/web/app/pages/[...slug].vue:1-4` |
| Resolusi site | Host → site; domain alias 301 ke primary; host tak dikenal 404 netral | `apps/web/server/middleware/site.ts:53-93` |
| Theme | Diselesaikan di server **sebelum** view model (ADR-008), lalu view model dibangun di Nitro (ADR-007) | `site.ts:65-81` |
| Latihan | `attachPractice` menempelkan sesi soal ke view model halaman `practice` | `site.ts:77` |
| Cache | `public, max-age=0, s-maxage=<TTL>` (bawaan 60 dtk), non-200 `no-store` | `apps/web/server/utils/cache-control.ts:37-48` |
| Renderer | Kelas root `.tpl .tpl-<key>`, token CSS di `<head>`, layout + view template | `apps/web/app/components/PublicPage.vue:113-133` |
| Registry | `base`, `magazine`, `news` didaftarkan bersama, fallback `base` | `apps/web/app/templates.ts:14` |
| Hemat kuota | `<link rel=prefetch>` dimatikan untuk semua chunk | `nuxt.config.ts:27-32` |
| Tanpa navigasi klien | Semua tautan `<a href>` biasa; tiap klik = muat penuh dari server | ADR-007 `docs/adr/007-render-halaman-server.md:19-26` |

Konsekuensi untuk redesign: interaksi baru harus berupa **komponen kecil yang dihidrasi** di halaman SSR, bukan SPA/transisi halaman sisi klien (ADR-007:37-41). "Page transition" ala SPA tidak mungkin tanpa ADR baru.

---

## 2. Inventaris rute & halaman publik

Skema URL dari ADR-006 (`docs/adr/006-skema-url.md:15-25,63-73`); permalink Berita Konoha `/:category/:slug` (`agent-spec.json:83`).

| URL | View (`templates/base/src/views/`) | `<h1>` | Canonical / robots | Sitemap | Catatan |
|---|---|---|---|---|---|
| `/` | `HomeView.vue` | **tidak ada** | canonical home | ya | Section dari layout tema; `/?page=N` → 301 `/archive` (ADR-006:71) |
| `/:category/:slug` | `ArticleView.vue` | judul artikel (`:96-98`) | canonical; path lain 301 ke kanonik (ADR-006:31-32) | ya (+lastmod) | JSON-LD `Article` |
| `/category/{slug}` | `CategoryView.vue` | nama kategori (`:15-17`) | `?page=N` canonical sendiri | ya | Induk ikut menampilkan subkategori |
| `/tag/{slug}` | `TagView.vue` | nama tag (`:16-18`) | canonical | ya | Tanpa breadcrumb, tanpa deskripsi |
| `/author/{slug}` | `AuthorView.vue` | nama penulis (`:26-28`) | canonical | ya | Avatar + bio |
| `/p/{slug}` | `PageView.vue` | judul halaman (`:17-22`) | canonical | ya | `viewKey` memilih varian; `practice` → arena |
| `/p/latihan-cpns` | `PageView.vue` + `PracticeArena.vue` | judul **disembunyikan** (`visually-hidden`, `PageView.vue:19`) | canonical | ya | Satu-satunya halaman beranimasi (ADR-014) |
| `/search?q=` | `SearchView.vue` | "Cari" (`:13-15`) | `noindex, follow`; `Disallow: /search` di robots | tidak | Hanya artikel |
| `/archive` | `ArchiveView.vue` | "Indeks berita" (dari kosakata site) | `?page=N` canonical | ya | Per hari, jam terbit |
| 404 | `NotFoundView.vue` | "Halaman tidak ditemukan" | tanpa canonical | — | Tanpa cari/saran |
| `/sitemap.xml`, `/robots.txt`, `/rss.xml`, `/ads.txt` | server routes | — | — | — | `apps/web/server/routes/*` |
| `/media/...` | server route | — | — | — | Varian WebP |

Halaman statis Berita Konoha yang tercatat (`agent-spec.json:196-205,254-267`): `/p/latihan-cpns`, `/p/tentang-kami`, `/p/kontak`, `/p/pedoman-media-siber`, `/p/kebijakan-privasi`, `/p/disclaimer`.

Prefix & segmen cadangan yang tidak boleh dipakai sebagai slug kategori/halaman: `category, tag, author, p, search, archive, api, media, _nuxt, __nuxt, admin` (ADR-006:54-57).

---

## 3. Konfigurasi BeritaKonoha (data site, bukan kode bersama)

### 3.1 Tema (DB `site_themes`, dicatat di `docs/desain/u4.md:89` dan `agent-spec.json:90-105`)
- Template `news` 1.1.0, `ornament: 'ticket'`, header `compact`, kartu `thumb`.
- Warna: primary `#0e2f56`, surface `#ffffff`, text `#0f172a`, accent `#ffc93c`. Huruf judul Plus Jakarta Sans (bobot 800), isi Source Sans 3. Sudut 8 px.
- Ruang gerak token sangat sempit: 4 warna hex, 5 pilihan font, bobot judul 600/700/800, radius `0/2/4/8/16px` (`templates/base/src/config.ts:11,19-49`). Opsi: `header.style`, `header.showDate`, `cards.image` (`config.ts:51-71`) + `ornament` di news (`templates/news/src/manifest.ts:21-26`).

### 3.2 Susunan beranda (`agent-spec.json:95-105`)
1. `search-box` "Mau mengurus apa hari ini?"
2. `hero` (artikel `is_featured`, 1)
3. `guide-list` "Urusan paling dicari" (tag `urusan-populer`, 5) — **dikurasi admin lewat tag**, bukan data pencarian nyata
4. `latest-grid` "Terbaru" (6)
5. `category-strip` × 4: "Politik" (slug `berita`), "Panduan layanan", "Bantuan sosial", "Seputar CPNS"
6. Tautan "Indeks berita" → `/archive`

Batas kontrak: maks 8 section per halaman, 12 artikel per section (ADR-008:56-57). Susunan di atas sudah memakai 8 section.

### 3.3 Menu header (urutan, `agent-spec.json:186-253`)
Beranda · Latihan CPNS (`/p/latihan-cpns`) · CPNS · Panduan Layanan (sub: Surat Pribadi, Perizinan) · Bantuan Sosial · Berita (sub: Politik Nasional, Politik Daerah).

Footer: Redaksi (Tentang Kami, Kontak) · Kebijakan (Pedoman Media Siber, Kebijakan Privasi, Disclaimer) · Sumber resmi (SSCASN BKN) (`agent-spec.json:254-267`).

### 3.4 Kategori (8 ACTIVE, `agent-spec.json:277-286`)
`berita` > `politik-nasional`, `politik-daerah` · `panduan-layanan` > `surat-pribadi`, `perizinan` · `bantuan-sosial` · `cpns`.

### 3.5 Latihan CPNS (`apps/web/scripts/sites/beritakonoha/practice.json`)
Judul "Arena Latihan CPNS" (`:7`); set TWK/Kak Bima (`:38-51`, sesi 30), TIU/Prof. Sena (`:75-88`, 35), TKP/Mas Tegar (`:112-125`, 45), SKB/Mbak Rani (`:149-158`, 20). Nama, peran, dan kalimat pemandu datang dari data site, bukan template (ADR-014:39-42).

---

## 4. Inventaris komponen kunci (`templates/base/src/`)

| Komponen | Fungsi | Catatan audit |
|---|---|---|
| `TemplateLayout.vue` | Skip link "Lompat ke isi" → `<main id="isi">`; kelas `layout--ornament-<nilai>` dari opsi | `:24-27,35-48`. Kait resmi untuk gaya khusus satu site |
| `components/SiteHeader.vue` | Header `compact` 56 px: brand, `<details>` Cari, `<details>` Menu (tanpa JS) | Rubrik dirender **dua kali**: `<nav aria-label="Rubrik">` (`:44-53`) dan `<nav aria-label="Menu utama">` di laci (`:83-100`) |
| `components/MenuTree.vue` | Menu rekursif, `aria-current` page/true | `:16-19` |
| `components/SiteFooter.vue` | Grup menu → kolom ber-`h2` | `:46-58` |
| `components/ArticleCard.vue` | Kartu; judul `h3`; media `aria-hidden` + `tabindex=-1` (tidak dobel tab) | `:32-53` |
| `components/ArticleList.vue` | Grid kartu + teks kosong | `:13-28` |
| `components/BlockRenderer.vue` | paragraph, heading (id `bagian-N`), image, quote, list, embed (iframe sandbox), link, facts (Intinya) | Teks selalu di-escape, tanpa `v-html` (`:1-14`) |
| `components/RelatedGuides.vue` | "Mungkin ini yang Anda cari" (inline, 1–2) dan "Baca juga" | `:20-47` |
| `components/ShareButtons.vue` | WhatsApp (tautan) + Salin tautan (Clipboard, fallback input) | `:35-70` |
| `components/ArticleReferences.vue` | "Sumber dan referensi", `nofollow` | `:13-39` |
| `components/BreadcrumbNav.vue` | `aria-current="page"` di item terakhir | `:7-28` |
| `components/PaginationNav.vue` | prev/next + nomor | `:7-45` |
| `components/AdSlot.vue` | Hanya bila ID unit ada; tinggi dipesan (CLS) | `:34-49` |
| `components/SmartImage.vue` | srcset/sizes, rasio + titik fokus, `fetchpriority=high` bila eager | `:42-55` |
| `sections/*` | `hero`, `latest-grid`, `headline-list`, `search-box`, `guide-list`, `category-strip` | Definisi `sections/definitions.ts:17-74` |
| `components/practice/PracticeArena.vue` | Mesin latihan: menu → briefing → quiz (Belajar/Simulasi CAT) → hasil | 917 baris |
| `components/practice/PracticeGuide.vue` | Pemandu + balon ketik + `aria-live` | `:64-99` |
| `components/practice/GuideCharacter.vue` | SVG pembungkus WebP 2 pose + efek | `:42-113`; karakter union `bima|sena|tegar|rani` di template-kit |
| `components/practice/engine.ts` | Acak, skor, ambang proporsional, `localStorage` `practice:v1:` | `engine.ts:143-180` |

Gaya: `styles/base.css` (1.444 baris), `styles/practice.css` (1.404 baris), `templates/news/src/styles.css` (953 baris). Ketiganya + `magazine` diimpor statis (`templates/base/src/index.ts:9-11`, `apps/web/app/templates.ts:9-14`), jadi kemungkinan besar CSS semua template dan arena ikut dimuat di setiap halaman semua site **[verifikasi QA lewat output build]**.

---

## 5. Design system eksisting & drift

### 5.1 Isi MASTER (arah A "Loket", U4 "karcis antrean")
- Gaya "Accessible & Ethical + Minimalism", datar; dihindari: hiasan, gradien, bayangan dekoratif, efek gerak, ikon tanpa informasi (`MASTER.md:18`).
- Karcis bertakik hanya untuk angka berurutan (langkah, peringkat) (`MASTER.md:20`).
- Isi 18/19 px, kecil min. 15 px, tanpa huruf kapital semua untuk label (`MASTER.md:51-64`).
- Target sentuh 44×44, tanpa ikon di navigasi, fokus 3 px, **tanpa animasi** kecuali buka/tutup menu (`MASTER.md:76-80`).
- Halaman latihan menimpa MASTER: animasi, karakter, arena 960 px, bayangan tipis (`pages/latihan-cpns.md:7-12`).

### 5.2 Drift dokumen ↔ kode (wajib diluruskan, jangan diwariskan)
| Klaim di dokumen | Kenyataan di kode | Rujukan |
|---|---|---|
| Token `--c-band`, `--c-focus`, `--c-mark`, `--c-control`, `--c-share` | Tidak ada di kode; kode memakai `--color-*`, `--color-*-contrast`, `--c-tint`, `--c-border`, `--c-muted` | `MASTER.md:28-40` vs `base.css:10-19` (grep hanya menemukan di MASTER dan mockup) |
| "Tidak ada teks di bawah 15 px" (`MASTER.md:64`, `docs/desain/u4.md:61`) | Label rubrik di atas h1 artikel 13 px **huruf kapital** (`news/styles.css:501-513`); "Diperbarui" 13 px (`:537-542`); sub-daftar isi 14 px (`base.css:435-438`); kicker "Tag"/"Penulis" 14 px (`base.css:838-843`); lencana jawaban latihan 14 px (`practice.css:926-936,1166-1169`) | — |
| "Cincin fokus 3 px selalu terlihat" (`MASTER.md:78`) | Hanya didefinisikan untuk header compact (`base.css:1073-1077`), pita cari (`news/styles.css:233-236`), footer (`:853-856`), dan arena. Tautan isi, kartu, daftar isi, tag, paginasi memakai outline bawaan browser | grep `focus-visible` |
| "Tanpa pill/hiasan" (anti-pattern master prompt §4) | Pill `999px` di label rubrik, "Diperbarui", tombol bagikan, tag (`news/styles.css:505,539,746,821`) | — |

---

## 6. Peta perjalanan pengguna saat ini (5 skenario)

Asumsi perangkat: Android 360×~640 px, header compact 56 px + baris rubrik geser (~44 px) (`base.css:1047-1052`, `news/styles.css:145-188`).

**(a) Mencari panduan layanan publik (mis. "cara buat SKCK")**
1. Beranda → pita "Mau mengurus apa hari ini?" (h2) → ketik → `/search?q=`.
2. Pencarian mencocokkan token persis, AND antar-kata, tanpa stemming (`content-repository.ts:337`): "pendaftaran skck online" gagal bila artikel menulis "daftar"; salah ketik = nol hasil.
3. Nol hasil = "Tidak ada artikel yang cocok." tanpa saran, tanpa topik populer, tanpa tautan kategori (`SearchView.vue:42-45`).
4. Jalur alternatif lewat menu: subkategori (Surat Pribadi, Perizinan) **tidak terlihat** di baris rubrik HP (`news/styles.css:183-187`); harus membuka laci Menu.
Friksi: 3–5 ketukan bila beruntung; jalan buntu bila kosakata tidak persis.

**(b) Membaca artikel panjang di HP**
Urutan aktual (`ArticleView.vue:85-222`): breadcrumb → label rubrik (pill kapital) → h1 → excerpt → meta (penulis, tanggal, menit baca) → Intinya → **WhatsApp/Salin** → gambar 16:9 → daftar isi (`<details>` tertutup) → paragraf pertama → "Mungkin ini yang Anda cari" → 3 block → iklan → sisa → bagikan lagi → "Baca juga" → sumber → tag.
Friksi: paragraf pertama baru muncul setelah ±2 layar (perkiraan; **[verifikasi QA]**); daftar isi tertutup dan tidak menempel; tidak ada progres baca; tidak ada "langkah berikutnya" yang kontekstual (mis. ke arena untuk artikel CPNS); tag dan sumber resmi terkubur di dasar.

**(c) Menjelajah kategori/topik**
Beranda → rubrik → `/category/{slug}`: h1 + deskripsi + tautan subkategori polos → daftar kartu identik 10/halaman → paginasi (`CategoryView.vue:12-43`). Tanpa artikel unggulan, tanpa pengelompokan (panduan vs berita), tanpa filter/urutan, tanpa identitas visual kategori. Label tidak konsisten: menu "Berita" vs strip beranda "Politik" untuk slug yang sama (`agent-spec.json:100,241`).

**(d) Latihan soal CPNS**
Menu "Latihan CPNS" → `/p/latihan-cpns` → menu kartu 4 set + pemandu yang bergiliran tiap 5 dtk (`PracticeArena.vue:268-272`) → briefing → pilih mode → soal (A–E, panah) → hasil (cincin skor, per topik, pembahasan, ulangi yang salah).
Friksi: tidak ada pintu masuk ke arena dari beranda, kategori CPNS, atau artikel CPNS; arena tidak menautkan artikel pendukung (kisi-kisi, ambang batas); skor hanya `localStorage`, tanpa ringkasan kemajuan lintas sesi selain sparkline; dua item menu "Latihan CPNS" dan "CPNS" bersebelahan dengan beda yang tidak dijelaskan.

**(e) Mendarat dari Google ke artikel lalu mencari panduan lanjutan**
Masuk langsung ke artikel (tanpa konteks beranda). Penolong yang ada: "Mungkin ini yang Anda cari" (maks 2) setelah paragraf pertama, "Baca juga" di akhir, breadcrumb (item terakhir disembunyikan di HP, `base.css:1320-1324`). Yang hilang: kotak cari di dalam alur baca (cari hanya di balik tombol header), jalan pintas ke urusan populer, "artikel ini bagian dari seri/panduan X", ajakan ke arena untuk topik CPNS.

---

## 7. Masalah UX, hierarki & keterbacaan (diprioritaskan)

| # | Masalah | Bukti | Dampak |
|---|---|---|---|
| U1 | Beranda tanpa h1 dan tanpa pernyataan identitas; pembaca baru tidak diberi tahu "situs apa ini, untuk siapa" | `HomeView.vue:20-77`; brand hanya `<a rel=home>` (`SiteHeader.vue:28-43`) | SEO, orientasi, kepercayaan |
| U2 | Beranda = deretan pola daftar yang sama (pita cari → 1 hero → daftar bernomor → 4–5 grid/strip kartu thumb identik) | `agent-spec.json:95-105`, `news/styles.css:351-403` | Monoton, tidak ada "momen" |
| U3 | "Urusan paling dicari" mengklaim popularitas padahal dikurasi tag | `definitions.ts:55-67`, `agent-spec.json:98` | Risiko kredibilitas; tidak memakai data nyata |
| U4 | Pencarian rapuh (token persis, AND, tanpa prefiks/typo), hanya artikel, dan halaman hasil tanpa jumlah/saran | `content-repository.ts:332-349`; `SearchView.vue:38-48`; vm tanpa total (`template-kit/src/view-models.ts:352-360`) | Tugas utama pembaca (a) sering gagal |
| U5 | 404 jalan buntu: path mentah dalam `<code>`, satu tautan ke `/` yang di-hardcode | `NotFoundView.vue:12-17` | Kehilangan pembaca dari tautan lama |
| U6 | Subkategori tak terjangkau dari baris rubrik HP; rubrik aktif di luar layar tidak tergulir | `news/styles.css:183-187`; `docs/desain/u4.md:71` | Navigasi tersembunyi |
| U7 | Menu ganda di DOM (Rubrik + Menu utama), pembaca layar mendengar dua daftar sama | `SiteHeader.vue:44-53,83-100` | Bising untuk AT |
| U8 | Artikel: tombol bagikan ditempatkan sebelum gambar dan isi; daftar isi tertutup di HP dan tidak menempel; tanpa progres baca | `ArticleView.vue:130-167`; `base.css:411-448` | Isi terdorong ke bawah lipatan |
| U9 | Kategori tanpa identitas, unggulan, pengelompokan, atau filter; tag tanpa breadcrumb/deskripsi | `CategoryView.vue`, `TagView.vue` | Penemuan lemah |
| U10 | Jurang gaya "loket" vs "arena": arena punya maskot, warna karakter, bayangan, konfeti; halaman lain sepenuhnya datar dan tanpa karakter | `MASTER.md:79` vs `latihan-cpns.md:9-12` | Identitas terbelah |
| U11 | Kosakata Konoha nyaris absen di luar nama situs; tidak ada kerangka kapan istilah tematik boleh dipakai | `agent-spec.json`, `MASTER.md:87` | Peluang merek belum digarap; sekaligus belum ada pagar agar tidak membingungkan |
| U12 | Label rubrik di atas h1 artikel 13 px kapital pill bersaing dengan judul | `news/styles.css:501-513` | Hierarki & aturan MASTER dilanggar |
| U13 | Halaman statis (`/p/*`) polos: h1 + block, tanpa breadcrumb, tanpa tanggal diperbarui | `PageView.vue:12-28` | Halaman kepercayaan (redaksi, kebijakan) tidak meyakinkan |
| U14 | Label strip "Politik" vs menu "Berita" untuk kategori sama | `agent-spec.json:100,241` | Inkonsistensi IA |

---

## 8. Latihan CPNS — mesin yang wajib dipertahankan

Kontrak fungsional yang **tidak boleh hilang** saat redesign (`PracticeArena.vue`):
- Tahap `menu → briefing → quiz → result` (`:24`), mode `learn` (pembahasan langsung) dan `exam` (batas waktu proporsional, ragu-ragu, peta nomor) (`:127-159,186-199`).
- Papan ketik A–E memilih, panah kiri/kanan pindah, diabaikan saat mengetik atau dengan Ctrl/Meta/Alt (`:250-262`).
- Penilaian benar/salah vs berbobot TKP 1–5 (`:73-75,231-236`), ambang batas proporsional berlabel (`:774-799`; ADR-014:47-50).
- Ulangi semua / hanya yang belum tepat (retry tidak mengubah skor terbaik) (`:206-207,841-863`).
- Skor di `localStorage` kunci `practice:v1:<set>` (`engine.ts:143-180`) — mengganti prefiks = skor lama pembaca hilang.
- Fokus pindah ke judul tahap + gulir halus (dimatikan saat reduced-motion) (`:241-248`).
- Server hanya merender menu (hidrasi bersih) (`:11-12`).

Temuan aksesibilitas/UX arena:
- Giliran sorotan otomatis tiap 5 dtk tanpa tombol jeda (berhenti hanya saat interaksi; mati saat reduced-motion) (`:268-272`) — perlu kontrol (WCAG 2.2.2).
- `role="alertdialog"` konfirmasi selesai tidak memindahkan fokus (`:192-199,652-675`).
- Balon ucapan bisa diketuk untuk menampilkan teks utuh, tapi berupa `<div @click>` (tidak bisa dengan papan ketik) (`PracticeGuide.vue:76-79`).
- Wilayah `aria-live` berada di dalam blok tahap yang di-mount ulang; pengumuman pertama tiap tahap berisiko terlewat **[verifikasi QA dengan pembaca layar]** (`PracticeGuide.vue:92-97`).
- Teks khas satu jenis site tertulis mati di base: "Ketentuan resmi SKD" (`PracticeArena.vue:393-395`), "Simulasi CAT" (`:496`) — bertentangan dengan aturan kosakata netral (`design-system/komponen.md:9`).
- Pemandu menempel di atas soal di < 1000 px (`practice.css:778-797`), memakan ±100 px tinggi layar HP **[verifikasi QA]**.
- `h1` halaman disembunyikan; judul tampak adalah h2 arena (`PageView.vue:17-22`, `PracticeArena.vue:293-300`) — sah, tapi konten h1 ("Latihan Ujian CPNS") dan judul tampak ("Arena Latihan CPNS") berbeda.

---

## 9. Audit aksesibilitas

**Yang sudah baik (pertahankan):** skip link ke `#isi` (`TemplateLayout.vue:35-48`); `lang` dari locale site (`PublicPage.vue:78`); breadcrumb dan menu memakai `aria-current` (`BreadcrumbNav.vue:22-25`, `MenuTree.vue:16-19`); kartu tidak menggandakan tab (`ArticleCard.vue:32-38`); label form ada (`SiteHeader.vue:67`, `SearchView.vue:22-25`); cari & menu bekerja tanpa JS (`<details>`); tombol bagikan berupa teks ≥ 44 px (`base.css:591-604`); Intinya memakai `<dl>` dan `<mark>`; biaya selalu tertulis, bukan hanya warna (`MASTER.md:46`); arena memberi label teks "Benar/Pilihanmu/Nilai N" (`PracticeArena.vue:577-580`) dan mematikan gerak saat reduced-motion (`practice.css:1393`).

**Masalah:**
| # | Masalah | Rujukan |
|---|---|---|
| A1 | Beranda tanpa h1 | `HomeView.vue` |
| A2 | Lompatan level heading: listing h1 → kartu h3 (tanpa h2) | `CategoryView.vue:15`, `ArticleCard.vue:51` |
| A3 | Fokus 3 px tidak global; konten bergantung outline bawaan browser | `base.css` (hanya `:1073-1077`) |
| A4 | Target sentuh < 44 px: nomor paginasi (±36 px, `base.css:933-941`), tautan subkategori (`:849-855`), tautan daftar isi (`:426-443`), tautan footer (`:1027-1030`), tag (`news/styles.css:819-826`) | — |
| A5 | Teks < 15 px dan huruf kapital pada label (lihat §5.2) | `news/styles.css:501-513,537-542` |
| A6 | Navigasi ganda identik di DOM | `SiteHeader.vue:44-53,83-100` |
| A7 | Tidak ada aturan `prefers-reduced-motion` di base/news (transisi kecil `related__link` 0,15 s, `news/styles.css:808`) — penting begitu gerak ditambahkan ke halaman non-arena | grep |
| A8 | Isu arena: auto-rotate tanpa jeda, alertdialog tanpa fokus, balon `div` klik (§8) | `PracticeArena.vue`, `PracticeGuide.vue` |
| A9 | Kontras `--c-muted` dihitung 75 % teks (news) ≈ 7:1 menurut MASTER; di base 62 % (`base.css:12`) — site base/magazine lebih rendah. **[verifikasi QA ukur nyata]** | `news/styles.css:17` |

---

## 10. Mobile-first (Android 360 px)

- Lebar: aturan pemotong kata panjang ada (`base.css:1309-1317`, `.facts` `overflow-wrap:anywhere`), dan riwayat uji menyatakan tanpa scroll samping di 320/360 (`docs/desain/u3.md:31`, `u4.md:76`). Wajib diuji ulang setelah redesign.
- Header compact 56 px + baris rubrik geser dengan tepi memudar (`news/styles.css:145-188,904-911`). Header tidak menempel: di artikel panjang, cari/menu hanya di puncak.
- Gambar selebar layar di HP untuk hero, sampul, figur isi (`news/styles.css:40-62`); figur potret dibatasi `min(55svh,26rem)` (`:595-602`).
- Kartu thumb 96 px mengunduh varian kecil (`ArticleCard.vue:20-24`, `news/styles.css:356-377`).
- Intinya: label pindah ke atas isi < 600 px (`news/styles.css:878-895`).
- Iklan: tinggi dipesan 250/280 px (`base.css:1342-1349`) — pada 360×640 satu iklan in-article ≈ 44 % layar; letaknya setelah 3 block sesudah paragraf pertama (`ArticleView.vue:17-19,184`).
- Payload: seluruh view model disalin ke state Nuxt (`apps/web/app/plugins/site.server.ts:21-22`), sehingga isi artikel kemungkinan terserialisasi dua kali di HTML (markup + payload); halaman latihan sudah ±120 KB sebelum kompresi (ADR-014:43-46). **[verifikasi QA ukuran HTML]**
- Font: preload hanya judul (bobot token) + isi 400 (`fonts.ts:49-56`); bobot 600/700 Source Sans (dipakai label, Intinya, tombol) diunduh belakangan → kemungkinan pergeseran huruf kecil. `fonts.css` memuat 20 deklarasi bobot untuk semua font (`fonts.css:11-30`), tapi browser hanya mengunduh yang dipakai.

---

## 11. SEO eksisting

**Wajib dipertahankan:**
- Title: `titleTemplate` site, beranda = nama + tagline, listing ke-N diberi " – Halaman N" (`packages/core/src/views/seo.ts:96-106`).
- Description bertingkat: seo konten > excerpt > default site (`seo.ts:108`).
- Canonical absolut di domain primary, override per konten, 404 tanpa canonical (`seo.ts:109-111`; `PublicPage.vue:59`).
- Robots: pencarian & 404 `noindex, follow` (`seo.ts:112`); `robots.txt` menolak `/api/` dan `/search` + `Sitemap:` (`packages/core/src/feeds/feeds.ts:84-93`).
- Open Graph lengkap (type, title, description, url, image+alt+ukuran, siteName, locale) + Twitter card + `article:*` (`PublicPage.vue:22-40`).
- JSON-LD `Article` dengan headline, tanggal, section, keywords, author, publisher, citation dari referensi; `<` di-escape (`seo.ts:145-161`; `PublicPage.vue:70,80`).
- Sitemap: home, archive, artikel (+lastmod), halaman, kategori, tag, penulis (`feeds.ts:99-115`). RSS + `<link rel=alternate>` (`PublicPage.vue:60`).
- Redirect: alias domain 301 (`site.ts:85-91`), permalink kanonik 301 dan tabel `redirects` (ADR-006:29-37), slash ujung 301, `/?page=N` → `/archive` (ADR-006:71).
- Satu h1 per halaman (kecuali beranda yang nol), heading isi level 2–3 (`agent-spec.json:557-561`).

**Celah (peluang tanpa mengubah URL):**
- Beranda tanpa h1 (U1).
- JSON-LD hanya `Article`: belum ada `BreadcrumbList` (padahal breadcrumb tampil), `WebSite` + `SearchAction`, `Organization` dengan logo untuk `publisher`; author tanpa `url`; halaman statis/kategori tanpa data terstruktur (`seo.ts:134`). Format `HowTo`/`FAQPage` jangan dipakai tanpa konten yang memenuhi pedoman.
- Pencarian internal tidak mengindeks halaman statis (`content-repository.ts:333-349`).

---

## 12. ADR relevan & implikasinya

| ADR | Inti | Implikasi bagi redesign |
|---|---|---|
| 005 Kontrak template (`docs/adr/005-kontrak-template.md:14-30,41-46`) | Core pegang route & data; semua template memakai komponen base; beda lewat token/CSS/section/menu; override komponen = ADR; view model publik (tambah field aman, hapus/rename = mayor) | Redesign = ubah komponen base **untuk semua site** atau tambah opsi/token; komponen khusus satu site tidak boleh |
| 006 Skema URL (`006-skema-url.md:15-25,54-73`) | Prefix Inggris, `/p/{slug}`, `?page=N`, `/archive` | URL tidak diubah; label tampilan boleh berbahasa Indonesia/Konoha |
| 007 Render server (`007-render-halaman-server.md:19-26,37-41`) | SSR penuh, `<a href>` biasa, interaksi = komponen kecil | Tidak ada SPA/page transition tanpa ADR baru |
| 008 Kontrak section (`008-kontrak-section.md:26-80`) | Section hanya di base, data lewat kosakata `latest/featured/category/tag`, maks 8 section & 12 artikel, layout per site di DB | Section baru (mis. "pintu urusan", "ajakan arena") = versi minor base + dukungan core bila sumber data baru |
| 014 Arena latihan (`014-arena-latihan-soal.md:23-50,66-80`) | `viewKey: practice`, soal di DB, konfigurasi `practice.json`, pemandu di base, satu-satunya halaman beranimasi | Maskot di luar arena = pengecualian baru yang harus dicatat (MASTER + ADR); karakter adalah union tertutup di template-kit |
| 001/012 Mode deploy & infra | Multi-site satu codebase/DB; satu VPS; cache HTTP per URL+Host | Aset baru dibundel ke semua site; TTL cache memengaruhi rotasi sesi latihan |

---

## 13. Batasan multi-site (Dapur Nusantara harus aman)

- **Template bersama:** `dapur-nusantara` → `news` (merah `#b3261e`, header `left`, layout `headline-list` + `category-strip`, tanpa `ornament`) (`dev_seed.sql:51-57`); `kabar-tekno` → `magazine` (`:43-50`). `templates/news/src/styles.css` adalah identitas Konoha yang dulu bocor ke Dapur (`docs/audit/multisite.md:50-51`), kini dibatasi lewat `.layout--ornament-ticket` (`news/styles.css:641-653`).
- **Pagar otomatis yang akan menggagalkan CI:**
  - `tests/multisite-names.test.ts:12-14,44-59`: kata `konoha` (case-insensitive) dilarang di luar `apps/web/scripts/sites/`, `design-system/<site>/`, `docs/`, test/fixture. Template baru bernama "konoha", kelas `.tpl-konoha`, atau string "Konoha"/"Hokage Konoha" di `templates/` **akan gagal**.
  - `tests/multisite-names.test.ts:65-71`: kata `paspor|skck|bansos|cpns` dilarang di `templates/` dan `apps/web/app/`. Label seperti "Latihan CPNS", "Cek bansos" harus datang dari data site.
  - `tests/template-css.test.ts:44-50`: setiap selector CSS wajib diawali `.tpl` (base) atau `.tpl-<key>`.
  - `tests/architecture.test.ts`, `tests/template-manifest.test.ts`, `apps/web/server/utils/templates.test.ts` (ADR-005:23-28, ADR-008:36-46,109-111).
- **Jalur aman untuk identitas Konoha:** (1) token tema (warna/font/radius) di DB; (2) opsi tema baru di manifest news/base yang bawaannya **mati** (pola `ornament`, `TemplateLayout.vue:24-27`); (3) kosakata site di `settings.labels` (`docs/audit/multisite.md:111`); (4) data per site di `apps/web/scripts/sites/beritakonoha/` (pola `practice.json`); (5) aset merek di media site atau `design-system/berita-konoha/`. Alternatif "template ketiga yang memperluas news" pernah dinilai tidak disarankan (`multisite.md:52`) dan namanya tidak boleh memuat "konoha".
- **Aset maskot di base** ikut terbundel ke semua site (seperti 8 WebP pemandu, `GuideCharacter.vue:14-21`); kemunculannya wajib dikendalikan data/opsi site, bukan hardcode.
- **Pengujian regresi wajib** untuk setiap milestone: Dapur Nusantara (news, warna merah) dan Kabar Tekno (magazine) pada 360/1280 px, seperti praktik `docs/desain/u3.md:31`.

---

## 14. FAKTA KERAS (wajib dihormati semua proposal berikutnya)

1. URL publik tidak berubah: `/`, `/:category/:slug`, `/category/`, `/tag/`, `/author/`, `/p/`, `/search?q=`, `/archive`, `?page=N`, feed (ADR-006). Bila ada perubahan, wajib redirect 301 lewat tabel `redirects`.
2. Halaman publik dirender penuh di server; tanpa navigasi sisi klien (ADR-007).
3. Template tidak pernah query DB; semua data dari view model core; menambah field view model aman, menghapus/mengganti nama = versi mayor (ADR-005:29-30).
4. Komponen UI hanya di `templates/base` dan dipakai semua site; Berita Konoha = `news` + `ornament: 'ticket'`; `dapur-nusantara` juga `news`.
5. Nama/kosakata satu site dilarang di kode bersama; test `multisite-names` menolak `konoha` di luar folder site dan `paspor|skck|bansos|cpns` di `templates/` + `apps/web/app/`.
6. Setiap selector CSS template diawali `.tpl` / `.tpl-<key>`.
7. Section beranda hanya dari base, sumber data `latest|featured|category|tag`, maks 8 section × 12 artikel (ADR-008).
8. Nilai tema produksi ada di DB (`site_themes`) dan diubah lewat admin/SQL; perubahan tema = langkah produksi terpisah, bukan hanya deploy kode.
9. Mesin latihan (tahap, mode, skor berbobot TKP, ambang proporsional, A–E/panah, retry, `localStorage practice:v1:`) dipertahankan utuh; soal di DB, konfigurasi di `practice.json`; nama & kalimat pemandu dari data site (ADR-014).
10. Konten tidak boleh hilang: block body v1–v3 (paragraph, heading 2–4, image, quote, list bullet/numbered, embed, link, facts), referensi, tag, artikel terkait, kredit gambar. Teks dirender polos tanpa `v-html`.
11. Lembar Intinya (`facts`) di indeks 0 tampil di bawah judul; baris highlight pertama menjadi `keyFact` di daftar beranda; agent AI menulis mengikuti aturan render ini (`agent-spec.json:525-597`). Mengubah perilaku render = memperbarui `agent-spec.json` dan test-nya (`agent-spec.json:70-75`).
12. SEO yang ada (title template, canonical, robots, OG, JSON-LD Article + citation, sitemap, RSS) minimal setara; satu h1 per halaman.
13. Iklan: slot berlabel "Iklan", tinggi dipesan, tidak dirender bila tanpa ID; tidak dimuat di pratinjau admin (`AdSlot.vue`, `PublicPage.vue:73-76`).
14. Mobile-first: tanpa scroll samping 320/360 px, target 44×44, isi ≥ 18 px, teks kecil ≥ 15 px, fokus 3 px, `prefers-reduced-motion`, warna bukan satu-satunya pembawa arti (`MASTER.md`).
15. Tanpa CDN font/aset pihak ketiga; font self-host via `@fontsource`; varian WebP 320/640/960/1600; hero `eager`+`fetchpriority=high`; prefetch chunk dimatikan.
16. Fakta pemerintahan tidak boleh dikarang; ketentuan SKD/ambang batas berlabel "proporsional" dan bersumber (ADR-014:76-80).
17. Karakter maskot tidak boleh meniru tokoh anime berhak cipta (site beriklan) (`pages/latihan-cpns.md:32`).

---

## 15. PELUANG TERBESAR (diurutkan menurut dampak bagi pembaca HP)

1. **Beranda sebagai "papan tugas warga", bukan deret kartu.** Tambah h1 + pernyataan identitas satu kalimat, pintu urusan cepat (Bansos, Dokumen, CPNS, Perizinan, Latihan) sebagai section baru di base yang datanya dari menu/kategori site, dan pisahkan "Panduan" dari "Berita" secara visual. Memperbaiki U1, U2, U14 dan SEO sekaligus.
2. **Pencarian yang memaafkan + halaman hasil/404 yang menolong.** Prefiks/`pg_trgm` atau sinonim di core, cakup halaman statis, tampilkan jumlah hasil, saran topik populer dan kategori saat kosong; 404 dengan kotak cari dan urusan populer. (U4, U5)
3. **Jembatan loket ↔ arena.** Section/komponen "ajakan latihan" di beranda dan di kategori/artikel CPNS; arena menautkan artikel kisi-kisi dan ketentuan; satu sistem karakter (maskot utama + 4 mentor) dengan aturan kapan muncul di luar arena (opt-in per site). (U10, skenario d)
4. **Artikel: "jawab dulu, baca kemudian".** Intinya tetap di atas; daftar isi ringkas yang menempel/terlihat di HP, progres baca ringan, bagikan dipindah setelah isi pembuka, blok "Langkah berikutnya" kontekstual (panduan lanjutan, arena, sumber resmi). (U8, skenario b/e)
5. **Kategori dengan identitas & struktur.** Artikel unggulan per kategori, pengelompokan panduan vs berita, chip subkategori yang terlihat di HP, deskripsi yang jelas. (U9, U6)
6. **Data terstruktur tambahan tanpa ubah URL:** `BreadcrumbList`, `WebSite`+`SearchAction`, `Organization` dengan logo, author url. (§11)
7. **Aksesibilitas yang benar-benar global:** cincin fokus 3 px untuk semua elemen interaktif, target 44 px di paginasi/tag/footer/daftar isi, hapus label 13 px kapital, satu `<nav>` utama, jeda untuk rotasi arena, fokus pada alertdialog. (§9)
8. **Kosakata Konoha berlapis:** istilah tematik hanya sebagai lapisan sekunder (eyebrow/label kecil) di samping istilah lugas ("Bantuan Sosial" tetap utama), diatur lewat `settings.labels` agar aman multi-site. (U11)
9. **Luruskan design system:** satu sumber token yang cocok dengan kode, pengecualian gerak yang terdokumentasi di MASTER + ADR baru sebelum animasi masuk ke halaman non-arena. (§5.2)

---

## 16. Hal yang perlu diverifikasi QA (bukan asumsi audit ini)

- Screenshot baseline 360/1280 px: beranda, artikel panjang (panduan paspor demo), kategori, latihan, cari kosong, 404.
- Posisi paragraf pertama artikel di 360×640; tinggi pemandu menempel di arena.
- Ukuran HTML artikel dan `/p/latihan-cpns` (dampak payload state).
- Apakah CSS semua template + `practice.css` termuat di setiap halaman.
- Kontras terukur `--c-muted`, label di atas `--c-tint`, teks di atas `accent`.
- Perilaku `aria-live` arena dengan TalkBack/NVDA.
