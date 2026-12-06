# Audit penamaan dan kode khusus satu site

3 Des 2026. Task "Audit penamaan dan kode khusus satu site" di [TASKS.md](../../TASKS.md).

Proyek ini satu codebase dan satu database untuk banyak site. Audit ini mencari nama, teks, nilai, dan aturan yang terikat ke satu site (Berita Konoha) atau satu jenis site (portal berita/panduan), padahal dipakai bersama. Yang ditelusuri: seluruh repo (kode, template, migration, seed, skrip, `deploy/`, CI, contoh agent) dan VPS (`/srv/blog/.env`, nama database, berkas backup, Caddyfile, unit systemd).

Jenis temuan:

- **(a)** nama infrastruktur
- **(b)** teks atau label tampilan yang tertulis mati
- **(c)** gaya atau perilaku tema yang tertanam di template bersama
- **(d)** skrip atau data yang wajar khusus site, tetapi tempat atau namanya perlu jelas

Sudah dikerjakan sebelum audit: bucket R2 `beritakonoha-backup` → `blog-backup` (8308d74). Keputusan pemilik proyek (3 Des 2026): semua site berbahasa Indonesia; kerjakan sesuai rekomendasi (A1, B, C1–C4, E1, F1–F2; D1 menunggu pembahasan mutu artikel). Hasilnya: [Pelaksanaan](#pelaksanaan-3-des-2026).

## Yang sudah benar

- Zona waktu dan locale tanggal diambil per site (`sites.timezone`, `sites.default_locale`, `createDateFormatter`); `Asia/Jakarta` hanya nilai bawaan `site:create`.
- Warna template diambil dari token tema; `templates/news` tidak menulis warna Berita Konoha.
- Kode site contoh (`kabar-tekno`, `dapur-nusantara`, `tekno.localhost`, `kuliner.localhost`) hanya muncul di seed dev, test, gate, dan CI. Itu data uji, jadi wajar.
- Nama bersama di VPS sudah netral: `/srv/blog`, user `blog`, `blog_app`, `blog_agent`, unit `blog-backup.*`, image `registry.gitlab.com/if413047/playbook`.

## Temuan dan usulan

### A. Infrastruktur (a)

**A1. Database produksi bernama `blog_konoha`.** Nama ini berasal dari restore set K3 (29 Nov 2026). Akibatnya, semua berkas backup bernama `blog-blog_konoha-*`, padahal isinya seluruh site. Database kosong `blog` dari deploy pertama juga masih tertinggal.
*Usulan:* backup dulu, lalu `dropdb blog` (database kosong), hentikan `app` sebentar, jalankan `ALTER DATABASE blog_konoha RENAME TO blog`, ubah `DB_NAME=blog` di `.env`, nyalakan `app` lagi, dan cek health. Perkiraan jeda sekitar 1 menit. Set backup lama tetap bisa direstore, karena `restore.sh` memakai nama set, bukan nama database.

### B. Teks tampilan bernada "portal panduan" di template bersama (b)

Semua teks di bawah ada di `templates/base` atau `packages/core`, jadi tampil di setiap site, termasuk site resep atau teknologi.

| # | Tempat | Teks sekarang | Bisa diganti per site? |
|---|---|---|---|
| B1 | `sections/SearchBoxSection.vue` | label "Cari panduan atau berita", placeholder "Contoh: paspor, SKCK, cek bansos", judul bawaan "Mau mengurus apa hari ini?" | judul ya (prop `title`); label dan placeholder tidak |
| B2 | `components/SiteHeader.vue` | label cari "Cari panduan atau berita" | tidak |
| B3 | `sections/GuideListSection.vue`, `definitions.ts` | judul bawaan "Urusan paling dicari", nama section "Daftar panduan" | judul ya; nama tidak |
| B4 | `views/ArticleView.vue` + `RelatedGuides.vue`, admin `articles/[id].vue`, `RelatedPicker.vue` | "Panduan serupa", "Pilih paling banyak 4 panduan" | tidak |
| B5 | `core/views/build-page.ts` (`ARCHIVE_TITLE`), `views/HomeView.vue` | "Indeks berita", "Semua berita dan panduan …", "Semua berita, terbaru dulu, per hari" | tidak |
| B6 | admin `queue/buat.vue`, `BlockEditor.vue` | placeholder "mis. … CPNS 2027", "mis. skck.polri.go.id" | tidak (hanya admin) |

Istilah yang umum untuk media dan boleh tetap: "Pilihan redaksi", penulis bawaan "Redaksi", "Baca juga", "Bagikan", "Intinya" (judul block bisa diubah).

*Usulan:* sediakan **kosakata site** di `sites.settings`, tanpa migration karena settings berbentuk JSON dan divalidasi Zod. Isinya kata benda konten (mis. "artikel", "resep", "panduan"), placeholder cari, judul bagian terkait, dan judul indeks. Kosakata ini diisi di `/admin/<site>/settings`. Nilai bawaannya netral: "Cari artikel", tanpa contoh di placeholder, "Artikel terkait", "Indeks artikel", "Paling dicari". Berita Konoha mengisi nilai lamanya, jadi tampilannya tidak berubah. Placeholder di admin (B6) diganti contoh netral.
Kunci section `guide-list` dan id `panduan-serupa` tetap: kunci section tersimpan di layout tema di database, jadi mengganti namanya butuh migrasi data tanpa manfaat bagi pembaca.

### C. Identitas Berita Konoha di template bersama (c)

**C1. `templates/news/src/styles.css` adalah identitas Berita Konoha.** Bentuk "karcis antrean" (mask takik pada nomor langkah dan peringkat), judul berbobot 800, dan `word-spacing` disetel untuk Plus Jakarta Sans. Komentarnya bahkan menyebut site lain bertemplate news "mendapat bentuk yang sama". Dapur Nusantara (dev, template news) sekarang ikut berkarcis.
*Usulan:* jadikan karcis sebuah **opsi tema** `options.ornament: 'ticket' | 'none'` (bawaan `none`), lewat class di root template, sesuai ADR-005 (site berbeda lewat token, opsi, dan CSS, bukan override komponen). Bobot judul menjadi token `font.headingWeight`. Berita Konoha mengisi `ticket` dan 800. Template naik ke 1.1.0 dengan `migrateConfig` yang mengisi nilai lama untuk config yang sudah ada, supaya tampilan Berita Konoha tidak berubah.
*Alternatif:* template ketiga `konoha` yang memperluas `news`. Tidak disarankan, karena menambah satu template per identitas site.

**C2. Daftar font diatur untuk Berita Konoha.** Lexend hanya dimuat dengan bobot 600 dan Plus Jakarta Sans hanya 800, juga ketika dipilih sebagai huruf **isi** (`fonts.ts`: `body: jakarta800`). Site yang memilih Plus Jakarta untuk isi akan menampilkan seluruh paragraf dengan huruf tebal 800.
*Usulan:* setiap font memuat bobot isi (400) dan bobot judul. Atau, font yang tidak punya bobot isi dikeluarkan dari pilihan "Huruf isi" di skema. Komentar yang menyebut Berita Konoha di `fonts.css` dipindah ke dokumen desain site.

**C3. Warna tertulis mati yang mengandaikan palet Berita Konoha** (`templates/base/src/styles/base.css`):
- garis fokus header `compact` berwarna kuning `#fcd34d`, yang mengandaikan header berwarna gelap
- teks stabilo `.facts mark` dan `.guide-list__fact` berwarna `#0f172a`, yang mengandaikan aksen berwarna terang

Site dengan aksen gelap atau header terang akan mendapat kontras buruk. Hijau tombol WhatsApp adalah warna merek, jadi boleh tetap.
*Usulan:* warna teks di atas primary dan di atas aksen dihitung dari kontras token saat tema di-resolve (`--color-on-primary`, `--color-on-accent`), dan garis fokus memakai warna itu.

**C4. Spesifikasi komponen bersama tinggal di `design-system/berita-konoha/MASTER.md`.** Komentar di `RelatedGuides.vue`, `ShareButtons.vue`, `RelatedPicker.vue`, `media/variants.ts`, dan `fonts.css` merujuk ke sana.
*Usulan:* pindahkan bagian komponen bersama (bagikan, terkait, varian gambar, lembar Intinya) ke `design-system/komponen.md`, dan sisakan identitas Berita Konoha di folder site itu. Komentar di migration 0005 tidak diubah, karena migration yang sudah jalan di produksi tidak diedit.

### D. Prompt pembuat konten (b, c)

**D1. Aturan penulis AI tertulis mati untuk satu jenis site.** Di [packages/core/src/generated/brief.ts](../../packages/core/src/generated/brief.ts) (jalur cadangan Mode A, dipakai semua site) dan duplikatnya di [examples/agent-minimal/src/generate.ts](../../examples/agent-minimal/src/generate.ts), aturannya berbunyi "Anda penulis dan editor untuk sebuah situs berita/panduan …" plus aturan lembar Intinya khas panduan (Biaya, Daftar, Bawa, Lama). Site resep atau teknologi akan mendapat arahan portal panduan.
*Usulan:* pisahkan **aturan umum** di kode (format block, sumber, kejujuran, `agentNote`) dari **arahan redaksi per site** (jenis site, gaya, pembaca, aturan khusus seperti Intinya), yang disimpan di `sites.settings`. Nanti arahan itu pindah ke tabel `agents` di Menu Agent AI. Satu sumber untuk kedua tempat, supaya tidak ada duplikat. Sebaiknya dikerjakan bersama pembahasan mutu artikel yang sedang ditahan, karena isinya prompt yang sama.

### E. Skrip dan data khusus site (d)

**E1. Skrip konten Berita Konoha bercampur dengan skrip bersama** di `apps/web/scripts`: `demo-konoha.ts`, `konoha-kebijakan.ts` (`SITE_CODE`, email redaksi, dan isi halaman tertulis mati), `demo-saksang.ts` (site dev `dapur-nusantara`), plus perintah `demo:konoha` di `deploy/tools.sh`.
*Usulan:*
- Halaman kebijakan (Pedoman Media Siber, Privasi, Disclaimer) dibutuhkan setiap site ber-AdSense. Jadikan perintah umum `site:policies --site <kode>` dengan isi dari templat teks plus nilai per site (nama, email, jenis iklan), lalu hapus `konoha:kebijakan`.
- Data dan skrip yang memang khusus satu site dipindah ke `sites/<kode>/` (mis. `sites/beritakonoha/demo.ts`, `sites/beritakonoha/kebijakan.json`) dan dijalankan oleh satu perintah umum `demo --site <kode>`.

**E2. Boleh tetap:** kode site contoh di seed, test, gate, dan CI; domain contoh di mock pendapatan; contoh di komentar `deploy/bin-tools.sh` dan `docs/operasional.md`; `AGENT_SITE_CODE=beritakonoha` di `.env.example` agent (satu agent memang untuk satu site); folder `design-system/berita-konoha/` dan `docs/desain/u*.md`.

### F. Pencegahan

**F1. Pemeriksaan otomatis di `pnpm check` dan CI:** skrip kecil yang menolak kode atau nama site nyata (daftar di satu berkas, mis. `sites/` atau `design-system/<kode>/`) di luar folder yang diizinkan: `sites/**`, `design-system/<kode>/**`, `docs/**`, seed, test, dan fixture. Yang ditangkap: kode site, nama site, dan domain.

**F2. Aturan tertulis:** bagian "Aturan multi-site" di README (atau di CLAUDE.md bila usulan S1 disetujui):
- nama bersama selalu netral
- teks tampilan di template bersama tidak memakai kosakata satu jenis site
- identitas site masuk lewat token, opsi, dan settings
- skrip khusus site tinggal di `sites/<kode>/`

## Tabel keputusan

| Usulan | Isi singkat | Dampak | Rekomendasi |
|---|---|---|---|
| A1 | Rename database `blog_konoha` → `blog`, hapus `blog` kosong | VPS, jeda ±1 menit | Setuju, kerjakan dulu (murah) |
| B | Kosakata site di settings + bawaan netral | template, core, admin; tanpa migration | Setuju |
| C1 | Karcis jadi opsi `ornament`, token `headingWeight`, news 1.1.0 | template + migrateConfig | Setuju |
| C2 | Bobot isi untuk setiap font, atau batasi pilihan huruf isi | template | Setuju |
| C3 | `--color-on-primary` / `--color-on-accent` dari kontras token | template-kit + CSS | Setuju |
| C4 | Spesifikasi komponen bersama ke `design-system/komponen.md` | dokumen + komentar | Setuju, prioritas rendah |
| D1 | Aturan umum vs arahan redaksi per site, satu sumber | core, agent, admin | Setuju; dikerjakan 3 Des 2026 dengan spec per site, lihat Pelaksanaan |
| E1 | `site:policies` umum + folder `sites/<kode>/` | skrip, tools | Setuju |
| F1 | Pemeriksaan nama site nyata di CI | skrip + CI | Setuju |
| F2 | Aturan multi-site tertulis | dokumen | Setuju |

Pertanyaan sebelum B dikerjakan: apakah semua site akan berbahasa Indonesia? Bila ya, kosakata per site sudah cukup. Bila ada site berbahasa lain, teks template perlu kamus per locale (lebih besar), dan kosakata site menjadi lapisan di atasnya.

## Pelaksanaan (3 Des 2026)

- **A1** di VPS: backup dulu (`blog-blog_konoha-20261203T044826Z`), `DROP DATABASE blog` (kosong: 0 site, 0 artikel, 0 user), app dihentikan, `ALTER DATABASE blog_konoha RENAME TO blog`, `DB_NAME=blog` (salinan `.env.sebelum-a1`). Situs mati 9 detik; health, beranda, dan sitemap 200. Backup berikutnya bernama `blog-blog-*`; set lama tetap bisa direstore.
- **B** kosakata site: `settings.labels` (`search`, `searchPlaceholder`, `archive`, `archiveHint`) dengan bawaan netral `SITE_LABEL_DEFAULTS` ("Cari artikel", tanpa contoh, "Indeks artikel", "Semua artikel, terbaru dulu, per hari"); `SiteView.searchLabel/searchPlaceholder` dan `HomeView.archive.hint`; form "Kosakata tampilan" di `/admin/<site>/settings`. Judul bawaan section: `search-box` = label cari site, `guide-list` = "Paling dicari". Judul artikel terkait di halaman publik ternyata sudah netral ("Mungkin ini yang Anda cari", "Baca juga"), jadi tidak perlu kosakata; teks admin "Panduan serupa" menjadi "Artikel terkait", placeholder admin dinetralkan. Berita Konoha mengisi kosakata lamanya (dev 3 Des 2026, produksi saat deploy).
- **C1** opsi tema news `ornament: 'none' | 'ticket'` (bawaan `none`; template news 1.1.0, tanpa migrateConfig) → kelas `layout--ornament-<nilai>` di layout base; mask karcis hanya di bawah kelas itu. Berita Konoha: `ornament: 'ticket'`.
- **C2** token `weight.heading` (600/700/800; base 700, news 800 = CSS lama) → `--weight-heading`; setiap font memuat bobot 400, 600, 700, 800; preload font isi selalu 400 (dulu Plus Jakarta Sans sebagai huruf isi dimuat 800).
- **C3** `--color-<nama>-contrast` (hitam/putih menurut kontras WCAG) untuk setiap warna hex token; semua teks dan garis di atas `primary` atau `accent` di base, news, dan magazine memakainya (dulu `--color-surface`, `--color-text`, `#0f172a`, `#fcd34d`).
- **C4** [design-system/komponen.md](../../design-system/komponen.md): spesifikasi komponen bersama; `MASTER.md` Berita Konoha tinggal identitas site; rujukan di kode dipindah.
- **E1** `site:policies --site <kode>` (teks bersama + `scripts/sites/<kode>/kebijakan.json`), `demo --site <kode>` (skrip di `scripts/sites/<kode>/demo.ts`); `konoha:kebijakan`, `demo:konoha`, `demo:saksang` dihapus; `deploy/tools.sh` ikut. Folder per site berada di `apps/web/scripts/sites/`, bukan `sites/` di root, karena skrip butuh paket workspace yang hanya terpasang di `apps/web` (pnpm).
- **F1** `tests/multisite-names.test.ts`: nama site nyata (`REAL_SITES`) di luar folder yang diizinkan, dan contoh portal panduan (paspor, SKCK, bansos, CPNS) di `templates/` atau admin, membuat `pnpm test` gagal. **F2** bagian "Aturan multi-site" di README.
- **D1** (3 Des 2026, struktur saja). Usulan awal (`sites.settings`, lalu tabel `agents`) diganti karena Menu Agent AI dibatalkan dan arahan Berita Konoha sudah lengkap di spec agent v2. Menyimpannya juga di settings berarti dua sumber. Pelaksanaannya:
  - Spec pindah ke `apps/web/scripts/sites/<kode>/agent-spec.json` dan mendapat field `llmSections` (v2.1.0), yaitu bagian yang dikirim ke LLM.
  - `GENERAL_RULES` di `brief.ts` netral: tanpa "berita/panduan", `.go.id`, atau baris Intinya khas panduan; contoh jawaban bertopik netral.
  - `site-spec.ts` (core) membaca spec. Aplikasi membundelnya lewat `nitro.serverAssets` (pola `*/agent-spec.json`) dan endpoint brief memuatnya menurut kode site. Kategori spec ≠ kategori ACTIVE = brief ditolak (stopRule spec).
  - Agent contoh: `AGENT_SPEC_FILE`, `src/spec.ts`, prompt sistem di-cache. Salinan `GENERAL_RULES` dijaga `brief.test.ts`.
  - Batas jalur cadangan: jawaban tanpa gambar, embed, dan `format`, sehingga bentuk artikel video/galeri dan `LISTICLE` dari spec tidak bisa dipenuhi (prompt menyuruh memilih bentuk lain; format tetap STANDARD). Aturan ketat spec (mis. tag 1-6, highlight hanya Biaya/Tenggat) belum dicek saat jawaban ditempel; hanya skema dan pemeriksaan approval yang berlaku.
  - Isi aturan menulis belum diubah: ikut pembahasan mutu artikel yang ditahan.

