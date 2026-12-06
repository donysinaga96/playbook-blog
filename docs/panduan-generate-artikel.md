# Panduan & Aturan Generate Artikel dari Daftar Judul

Dokumen ini adalah acuan standar setiap kali pengguna meminta AI/agent membuat satu atau beberapa artikel dari daftar judul yang diberikan, lalu memasukkannya ke **Antrian terbit** (`generated_articles`) untuk ditinjau admin sebelum dipublikasikan.

---

## 1. Dari Mana Struktur & Aturan Diambil (Hierarki Kebenaran)

Sebelum menulis satu kata pun, AI/agent **wajib** membaca sumber berikut sesuai urutan prioritas (jika ada perbedaan, lapisan di atas yang menang):

| Urutan | Sumber | Isi yang Diambil |
|---|---|---|
| **1. Kode aplikasi** | `packages/core/src/generated/payload.ts`<br>`packages/core/src/content/blocks.ts`<br>`packages/core/src/generated/generated-repository.ts`<br>`packages/core/src/media/s3-storage.ts`<br>`templates/base/src/views/ArticleView.vue`<br>`templates/base/src/components/BlockRenderer.vue` | Skema Zod ketat `generatedPayloadSchema` (v1), struktur block `body` v3, aturan approval `review()`, penyimpanan media R2/S3, serta cara halaman artikel merender lembar *Intinya*, daftar isi (TOC), dan gambar. |
| **2. Kontrak umum multi-site** | [docs/kontrak-agent.md](kontrak-agent.md) | Alur `generated_articles`, hak role `blog_agent`, format JSON payload, aturan gambar, embed, dan referensi. |
| **3. Spesifikasi per site** | `apps/web/scripts/sites/<kode-site>/agent-spec.json`<br>*(contoh: `apps/web/scripts/sites/beritakonoha/agent-spec.json`)* | Daftar kategori sah (`validPostingCategorySlugs`), aturan pemilihan kategori (`categoryRoutingRules`), bentuk & urutan block (`articleShapes`), gaya bahasa & peringatan (`writingRules`), aturan render (`renderingRules`), dan cek pra-insert (`preInsertValidation`). |
| **4. Data live database** | Query ke tabel `sites`, `categories`, `authors`, `tags`, `articles`, dan `generated_articles` | Memastikan kategori & penulis `ACTIVE` sama dengan `agent-spec.json`, memakai ulang ejaan tag yang sudah ada, dan mencegah duplikasi topik atau bentrok `slug`. |

> **Aturan berhenti (`stopRule`):** Bila kategori `ACTIVE` atau penulis `ACTIVE` di database tidak cocok dengan `agent-spec.json`, berhenti tanpa menulis ke database dan laporkan bahwa spec perlu diperbarui.

---

## 2. Alur Kerja Wajib (Langkah demi Langkah)

### Langkah 1 — Pastikan Target Lingkungan & Muat Konteks DB
1. Pastikan target database: **Produksi (VPS)**, **Dev lokal (`blog_dev`)**, atau **Keduanya**. Jika belum disebutkan di prompt, tanyakan ke pemilik proyek sebelum menulis ke database.
2. Jalankan query konteks untuk `<kode-site>` (sesuai `agentPipeline.contextQueries` di `agent-spec.json`) ditambah cek `slug` pada tabel `articles` agar tidak terjadi bentrok saat approval.

### Langkah 2 — Riset Web & Verifikasi Anti-Hoaks (WAJIB)
1. **Dilarang menulis dari ingatan.** Lakukan pencarian web dan verifikasi data terkini dari sumber resmi (domain `.go.id`, lembaga negara terkait, atau portal cek fakta kredibel).
2. **Dilarang mengarang** angka, nominal, jadwal/tanggal, kuota, syarat, pasal, kutipan, maupun URL.
3. **Penanganan judul bernada clickbait:** Jika judul yang diberikan pengguna bernada sensasional (mis. *"Cair Serentak"*, *"Bansos Tambahan"*, *"Program Baru"*), pertahankan judul sesuai permintaan (kecuali pemilik proyek meminta diubah), tetapi **luruskan faktanya secara jujur dan tegas di paragraf pembuka** serta catat pelurusannya di `agent_note`.
4. **Cek HTTP 200 semua URL:** Setiap URL yang akan dimasukkan ke `references`, block `link`, maupun `facts.source` **wajib** diuji dan mengembalikan **HTTP 200**. URL yang `403`, `404`, `503`, atau timeout tidak boleh dicantumkan.

### Langkah 3 — Tentukan Kategori, Bentuk (`articleShapes`), dan Format
Ikuti `categoryRoutingRules` dan `articleTypeRules` pada `agent-spec.json` site tujuan:

| Jenis Isi | Bentuk (`articleShapes`) | `format` | Ringkasan Urutan Block (`body.version = 3`) |
|---|---|---|---|
| Cara, syarat, biaya, langkah mengurus/cek/daftar | `panduan-layanan` | `STANDARD` | `facts` (indeks 0, wajib) → `paragraph` pembuka → `h2` syarat → `list` (`bullet`) → `h2` langkah → `list` (`numbered`) → bagian tambahan (`h2` + isi) → `link` resmi → `paragraph` penutup (peringatan). |
| Daftar poin berurutan/berperingkat, rincian, atau latihan soal | `daftar-materi-atau-latihan` | `LISTICLE` | `facts` (opsional, indeks 0) → `paragraph` pembuka → beberapa bagian (`h2` + `list` `numbered`/`bullet` + penjelasan) → `link` resmi → `paragraph` penutup. |
| Pengumuman, kebijakan, jadwal resmi | `berita-kebijakan` | `STANDARD` | `facts` (opsional, indeks 0 bila ada angka/jadwal resmi) → `paragraph` teras berita → `h2` poin utama → `paragraph` + `list` (`bullet`) → bagian tambahan → `link` resmi → `paragraph` penutup. |
| Berbasis video resmi (YouTube/Vimeo) atau galeri foto | `media-visual` | `VIDEO` / `GALLERY` | `facts` (opsional) → `paragraph` → `embed`/`image` → `h2` ringkasan → `list` (`bullet`) → `paragraph` penutup. |
| Artikel seri (hub + sub-artikel) | `hub-seri` | `STANDARD` | Ikuti aturan `seriesAndInternalLinks` di `agent-spec.json`. |

### Langkah 4 — Aturan Penulisan & Struktur Payload v1
Setiap artikel wajib memenuhi batas kode (`generatedPayloadSchema`) dan aturan redaksi:
- **`version`**: `1`, **`body.version`**: `3`.
- **`slug`**: Wajib diisi eksplisit, huruf kecil + angka + tanda hubung (`^[a-z0-9]+(-[a-z0-9]+)*$`), maks 120 karakter, unik.
- **`excerpt`**: Wajib 1–2 kalimat, **tidak boleh sama** dengan paragraf pembuka.
- **`author`**: Gunakan slug penulis `ACTIVE` (mis. `"redaksi"`).
- **`tags`**: 1–6 tag, maks 60 karakter per tag, unik per slug. Pakai ejaan persis untuk tag yang sudah ada di DB. **Dilarang** memakai tag `"Urusan populer"` (kurasi khusus admin; sarankan lewat `agent_note`).
- **Teks polos murni:** Dilarang memakai sintaks Markdown (`**tebal**`, `*miring*`, `[teks](url)`, `# judul`) atau tag HTML di teks. Untuk tautan yang bisa diklik, gunakan block `link` dengan URL absolut (`https://...` atau `mailto:...`).
- **Lembar *Intinya* (`facts`):**
  - Hanya boleh di `body.blocks[0]` (maksimal 1 per artikel).
  - Field `title` **wajib dikosongkan** (otomatis tampil *"Intinya"*).
  - `highlight: true` hanya untuk baris `Biaya` dan `Tenggat`; bila ada `Biaya`, wajib di baris pertama.
  - `source.url` wajib tercantum juga di `references`.
- **Subjudul (`heading`):** Hanya level `2` atau `3` (dilarang 1 dan 4), tidak boleh mengulang judul artikel. Gunakan **minimal 2 subjudul** agar fitur **Daftar Isi** dan **Sticky Rail Desktop** di `ArticleView.vue` aktif.
- **Daftar (`list`):** `numbered` khusus langkah berurutan atau peringkat; syarat/berkas/poin tanpa urutan wajib `bullet`.
- **Panjang artikel:** **600–1.200 kata** (dihitung dari `paragraph`, `heading`, `list`, `quote`, `facts`). Pengecualian 350–700 kata hanya untuk berita singkat/hub/sub-artikel seri.
- **Paragraf penutup (kategori layanan, bansos, CPNS):** Wajib mengingatkan bahwa ketentuan/jadwal/biaya bisa berubah dan pembaca perlu cek sumber resmi, serta menegaskan transaksi hanya lewat kanal resmi tanpa membayar perantara.
- **Sumber di bawah artikel (`references`):** Wajib minimal 1 sumber, URL unik, urut sesuai kemunculan di artikel. Semua URL dari `facts.source`, block `link`, dan `embed` wajib masuk di sini.
- **`seo.description`**: Wajib diisi (maks 320 karakter).
- **`agent_note`**: Wajib mencatat sumber yang dicek, pelurusan fakta (jika ada), baris `facts` yang dihilangkan, serta saran kurasi untuk admin.

### Langkah 5 — Foto Sampul & Upload ke Cloudflare R2
1. **Spesifikasi gambar:**
   - Format JPEG, PNG, atau WebP sah (disarankan **WebP 1280×720**, ukuran < 10 MB), rasio 16:9 dengan subjek utama berada di tengah (`focalX: 0.5`, `focalY: 0.5`) agar aman saat dipotong 1:1 di kartu daftar.
   - `storageKey`: `<kode-site>/<yyyy>/<mm>/<slug>.webp` (diawali kode site, unik).
   - Wajib isi `altText` dan `credit` (mis. `"Ilustrasi: Redaksi Berita Konoha"`) atau `sourceUrl` (untuk foto berlisensi bebas seperti Wikimedia Commons).
2. **Penyimpanan di Cloudflare R2:**
   - Aplikasi membaca & menulis media melalui `createMediaStorageFromEnv()` di `packages/core/src/media/s3-storage.ts` (aktif di `useMediaStorage()` dan `media:variants`).
   - Upload file ke bucket R2 pada path `r2:<MEDIA_R2_BUCKET atau R2_BUCKET>/<MEDIA_R2_PREFIX>/<storageKey>` (bawaan `MEDIA_R2_PREFIX=media`, sehingga tersimpan di `media/<kode-site>/...` dan terpisah aman dari folder `backups/`).
   - File **wajib sudah terunggah di R2 sebelum artikel di-approve** agar pemeriksaan `review()` tidak gagal.

### Langkah 6 — Validasi Programatis, Insert ke Antrian Terbit, & Verifikasi
1. **Validasi otomatis sebelum INSERT:** Uji seluruh JSON payload secara programatis terhadap `generatedPayloadSchema` (`packages/core/src/generated/payload.ts`), cek panjang kata (600–1.200), cek teks polos (tanpa Markdown/HTML), cek urutan block, cek keunikan slug/referensi, dan cek magic bytes file gambar. Jika ada 1 saja yang gagal, perbaiki dulu — **dilarang INSERT**.
2. **Upsert ke `generated_articles`:**
   - Format `external_id`: `run-YYYY-MM-DD-<topik>/<slug>`.
   - Gunakan SQL upsert baku dari `docs/kontrak-agent.md` (`WHERE generated_articles.status = 'READY_TO_PUBLISH'`).
   - Status otomatis `READY_TO_PUBLISH` (tidak tampil di web publik sebelum disetujui admin di Antrian terbit).
3. **Verifikasi akhir:**
   - Pastikan semua baris tercatat `READY_TO_PUBLISH` di `generated_articles`.
   - Uji `GET https://<domain-site>/media/<storageKey>` mengembalikan **HTTP 200** dengan `content-type` gambar yang sesuai.
   - Setelah admin meng-approve artikel di dashboard, jalankan `sudo /srv/blog/bin/tools media:variants` di VPS (opsional) untuk membangkitkan varian WebP `srcset` 320–1600 px ke R2.

---

## 2a. Menjalankan dengan Subagent Claude Code

Alur di atas sudah dikemas sebagai skill proyek [.claude/skills/tulis-artikel](../.claude/skills/tulis-artikel/SKILL.md) dengan empat subagent di `.claude/agents/` (riset, penulis, pemeriksa fakta, ilustrator sampul AI). Pemeriksaan pra-insert tanpa jaringan dijalankan dengan:

```bash
pnpm --filter @framework/web articles:check --site <kode-site> <folder-run>
```

Aturannya ada di `packages/core/src/generated/pre-insert.ts` (fungsi yang sama dipakai test spec agent). Perintah produksi (konteks DB, cek URL dan slug dari VPS, unggah sampul ke R2, upsert sebagai `blog_agent`) ada di `.claude/skills/tulis-artikel/scripts/prod.sh`.

---

## 3. Template Prompt Siap Pakai

Saat ingin membuat artikel baru dari daftar judul di sesi berikutnya, cukup salin dan isi template berikut:

```text
Ikuti aturan lengkap di docs/panduan-generate-artikel.md, docs/kontrak-agent.md, dan apps/web/scripts/sites/beritakonoha/agent-spec.json.

Site: beritakonoha (target: produksi VPS / dev lokal)
Kategori: <nama kategori, mis. Bantuan Sosial / Surat Pribadi / CPNS>
Foto sampul: <ilustrasi editorial unik ke R2 / tanpa foto dulu>

Buatkan artikel yang akurat, anti-hoaks, lengkap dengan sumber resmi terverifikasi HTTP 200 dan tautan bila perlu, lalu validasi dan masukkan ke Antrian terbit (READY_TO_PUBLISH) untuk saya review sebelum publish.

Daftar judul:
1. <Judul 1>
2. <Judul 2>
...
```
