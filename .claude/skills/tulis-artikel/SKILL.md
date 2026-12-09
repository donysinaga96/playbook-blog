---
name: tulis-artikel
description: Orkestrasi pembuatan artikel dari daftar judul untuk site blog repo ini (kode site dipilih lewat `apps/web/scripts/sites/DEFAULT`) dengan subagent riset, penulis, pemeriksa fakta, dan ilustrator sampul AI (Figma), lalu menulis hasilnya ke Antrian terbit (generated_articles, READY_TO_PUBLISH) produksi untuk di-approve admin. Pakai skill ini setiap kali pemilik proyek memberi judul atau topik artikel, minta "generate artikel", "buatkan artikel", "isi antrian terbit", "tulis berita/panduan", atau menyebut batch artikel, walau tidak menyebut subagent atau skill ini.
---

# Tulis artikel → Antrian terbit

Skill ini menjalankan alur role yang dirancang di branch `docs/agent-terjadwal` (RISET, TULIS, PERIKSA, GAMBAR), tetapi dari sesi Claude Code dengan subagent, bukan worker terjadwal (worker itu ditahan; jangan dibahas atau dilanjutkan dari sini).

Hasil akhirnya: setiap judul yang lolos menjadi satu baris `generated_articles` berstatus `READY_TO_PUBLISH` di database **produksi**, dengan sampul ilustrasi AI di R2. Tidak ada yang tayang tanpa approve admin. Judul yang gagal pemeriksaan fakta **dibuang dan dilaporkan**, bukan dimasukkan.

## Sumber aturan (jangan disalin ke prompt dengan kata-kata sendiri)

Urutan menang bila bertentangan:
1. Kode: `packages/core/src/generated/payload.ts` (skema payload v1), `packages/core/src/content/blocks.ts`, `packages/core/src/generated/pre-insert.ts` (pemeriksaan pra-insert).
2. `docs/kontrak-agent.md`.
3. Arahan redaksi site: `apps/web/scripts/sites/<site>/agent-spec.json`, bagian yang terdaftar di `llmSections`, di belakang `GENERAL_RULES` (`packages/core/src/generated/brief.ts`).
4. `docs/panduan-generate-artikel.md` (alur langkah 1–6, aturan tambahan seperti minimal dua subjudul).

Subagent diberi **path** file-file ini dan disuruh membacanya, supaya aturan tetap satu sumber. Spec itu besar (±74 KB); penulis cukup membaca `writingRules`, `renderingRules`, `outputContract`, `categories[<kategori>]`, dan `articleShapes[<bentuk terpilih>]`.

## Subagent

| Subagent (`.claude/agents/`) | Role | Masukan | Keluaran di folder artikel |
|---|---|---|---|
| `riset-artikel` | RISET | judul, slug, `konteks.json` | `riset.json` |
| `penulis-artikel` | TULIS | `riset.json` + spec (tanpa web) | `payload.json`, `agent_note.txt`, `meta.json` |
| `pemeriksa-fakta` | PERIKSA | `payload.json` + sumber (konteks bersih, tidak melihat `riset.json` alasan penulis) | `periksa.json` |
| `penulis-caption` | CAPTION | `payload.json` (sudah lulus periksa), `docs/social-auto-post/gaya-penulisan-caption.md` | `caption.json` |
| `ilustrator-sampul` | GAMBAR | `payload.json`, fileKey + sessionId Figma | `<slug>.webp`, `gambar.json` |

Rincian tiap role (tugas, format keluaran, kesalahan yang sering terjadi) ada di `references/role-*.md`; berikan path file itu di prompt subagent.

Model dan effort diatur di frontmatter tiap subagent (permintaan pemilik 6 Des 2026, untuk menekan token): riset = sonnet/medium, penulis = opus/medium, pemeriksa = sonnet/high (sengaja beda model dari penulis), caption = sonnet/medium, ilustrator = haiku/low. Jangan menimpa model atau effort lewat parameter Agent kecuali pemilik meminta. Bahan spec per role diambil dengan `scripts/spec.py` (bukan agent-spec.json utuh) dan halaman web dibaca dengan `scripts/teks.py`.

## Alur

Folder run: `.data/article-runs/<RUN_ID>/` (sudah di-.gitignore). `RUN_ID` = `run-YYYY-MM-DD-<tema-singkat>`. Satu subfolder per artikel bernama slug.

### 0. Persiapan run
1. Pastikan target. Bawaan: produksi. Bila pemilik tidak menyebut lain, jangan menulis ke dev.
2. `bash .claude/skills/tulis-artikel/scripts/prod.sh context > .data/article-runs/<RUN_ID>/konteks.txt` dan bandingkan kategori ACTIVE dengan `validPostingCategorySlugs` spec. Beda = **berhenti** dan laporkan (stopRule spec). Penulis yang dipakai (`redaksi`) harus ACTIVE.
3. Untuk tiap judul tentukan slug awal: huruf kecil-angka-tanda hubung, ringkas (≤ 80 karakter), tanpa kata sambung yang tidak perlu. Cek bentrok: `prod.sh slugs <kategori>/<slug> ...` (setelah kategori diketahui dari riset; ulangi bila kategori berubah).
4. Figma: pakai file sampul yang tercatat di `references/role-gambar.md`; panggil `create_session` sekali per run, teruskan sessionId ke ilustrator.

### 1. Riset (paralel, 3–4 judul per gelombang)
Jalankan `riset-artikel` untuk tiap judul. Periksa hasilnya sebelum lanjut: kategori harus ada di spec, setiap fakta punya URL sumber berstatus 200, dan judul clickbait sudah punya catatan pelurusan. Judul yang di luar cakupan semua kategori: jangan ditulis, laporkan.

### 2. Tulis
Jalankan `penulis-artikel`. Lalu:
```bash
pnpm --filter @framework/web articles:check --site <kode> "$PWD/.data/article-runs/<RUN_ID>"
```
Galat → kembalikan ke penulis bersama daftar galatnya (maks 2 putaran). Masih gagal → buang, laporkan.

### 3. Periksa fakta
Jalankan `pemeriksa-fakta` dengan konteks bersih. `lulus: false` → kirim `temuan` ke penulis untuk satu kali perbaikan → `articles:check` → periksa ulang. Masih tidak lulus → **buang** (keputusan pemilik 6 Des 2026). Ringkasan hasil periksa masuk `agent_note.txt`.

### 4. Caption Threads (hanya artikel yang lulus langkah 3)
Rancangan: `docs/social-auto-post/`. Jalankan `penulis-caption` (kirim 5 caption terbaru yang sudah terbit bila ada). Lalu, untuk artikel itu:
```bash
python3 .claude/skills/tulis-artikel/scripts/gabung-caption.py .data/article-runs/<RUN_ID>/<slug>
pnpm --filter @framework/web articles:check --site <kode> --social "$PWD/.data/article-runs/<RUN_ID>"
```
Galat caption → kembalikan ke `penulis-caption` bersama daftar galatnya (maks 2 putaran). Masih gagal → artikel **tetap masuk antrian tanpa caption** (hapus field `social` dari `payload.json`) dan dilaporkan; caption bukan alasan membuang artikel yang fakta dan tulisannya lulus. Langkah ini berurutan sebelum gambar, bukan paralel, karena `gabung-caption.py` dan ilustrator sama-sama menulis `payload.json`.

### 5. Gambar (hanya artikel yang lulus langkah 3)
Gambar dibuat setelah lulus supaya kredit AI Figma tidak terbuang untuk artikel yang dibuang. Jalankan `ilustrator-sampul`, lalu jalankan `articles:check` sekali lagi (sekarang termasuk file gambar dan rasio 16:9). Tambahkan `--social` bila artikel itu punya caption.

### 6. Tulis ke produksi
Per artikel, berurutan:
1. `prod.sh urls <folder>/payload.json`: status HTTP semua URL dari VPS. 200 = lulus. 404/410/5xx atau mati = ganti sumber atau hapus klaimnya (lewat penulis), jangan dimasukkan. **403 atau tanpa respons** (mis. kemensos.go.id, indonesia.go.id menolak cek otomatis) boleh dipakai hanya bila riset (`status_url: diblokir`) dan pemeriksa fakta (`hasil: diblokir`) sama-sama berhasil membaca isinya; tulis di `agent_note` "URL berikut menolak cek otomatis tetapi isinya terbaca saat riset: …" (keputusan pemilik 6 Des 2026).
2. `prod.sh slugs <kategori>/<slug>`: harus bukan 200.
3. `prod.sh upload <folder>/<slug>.webp <kode>/<yyyy>/<mm>/<slug>.webp`: harus mencetak `200 image/webp`.
4. `prod.sh upsert <folder> <RUN_ID>`: menulis dengan `SET ROLE blog_agent` (hak agent ditegakkan database), `external_id` = `<RUN_ID>/<slug>`.
5. Setelah semua: `prod.sh queue <RUN_ID>` untuk memastikan jumlah baris `READY_TO_PUBLISH` sama dengan jumlah artikel lulus.

### 7. Laporan ke pemilik
Satu tabel: judul, kategori, bentuk, jumlah kata, caption Threads (ada / tidak + alasan), status (masuk antrian / dibuang + alasan singkat), catatan penting (pelurusan judul, sumber yang berbeda pendapat). Tutup dengan tautan Antrian terbit: `https://<ADMIN_HOST>/admin/<kode>/queue` (`ADMIN_HOST` dan `<kode>` dari `apps/web/scripts/sites/<kode>/skill.env` dan `DEFAULT`).

## Hal yang mudah salah
- **Menulis dari ingatan.** Semua angka, tanggal, biaya, syarat, nama pejabat, nomor peraturan harus berasal dari halaman yang dibuka saat riset. Pembaca situs ini mengurus bansos, dokumen, dan CPNS; satu angka salah bisa membuat orang tertipu atau datang ke kantor dengan berkas keliru.
- **Judul clickbait dari pemilik** dipertahankan, tetapi faktanya diluruskan di paragraf pembuka dan dicatat di `agent_note`.
- **Gambar tanpa label AI** atau berisi orang nyata, logo instansi, lambang negara, atau teks: ditolak (lihat `references/role-gambar.md`).
- **Tag**: pakai ejaan persis tag yang sudah ada (`konteks.txt`); jangan pakai "Urusan populer" (sarankan di `agent_note`).
- Jaringan lokal punya proxy TLS yang memblokir domain site; semua cek ke `SITE_HOST` (lihat `skill.env` site) lewat `prod.sh` (dari VPS).
