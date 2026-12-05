# Otomasi konten n8n

Pipeline n8n yang meriset, menulis, memeriksa fakta, mencari gambar, lalu
mengirim artikel ke **Antrian terbit** (`generated_articles`, status
`READY_TO_PUBLISH`, sumber `N8N`). Artikel tidak pernah tayang sendiri:
redaksi tetap menyetujuinya di dashboard admin (ADR-010).

Rancangan dan alasan: [docs/otomasi-n8n/](../docs/otomasi-n8n/README.md).
Progres: [docs/otomasi-n8n/TASKS.md](../docs/otomasi-n8n/TASKS.md).

## Isi folder

| Path | Isi |
|---|---|
| `src/lib.mjs` | Logika murni (prompt, parsing, pemeriksaan, payload). Diuji di `lib.test.ts`. |
| `src/nodes.mjs` | Isi tiap Code node + `DEFAULT_CONFIG`. |
| `src/workflows.mjs` | Susunan node dan sambungan kedua workflow. |
| `build.mjs` | Membangun `workflows/*.json` dari `src/`. |
| `workflows/*.json` | **Hasil build, jangan diedit tangan.** Dicek sinkron oleh `lib.test.ts`. |
| `render.mjs` | Mengisi node Config + credential dari `.env` VPS (dipakai `bin/n8n-import`). |
| `test/e2e.sh`, `test/mock-services.mjs` | Uji ujung-ke-ujung dengan n8n sungguhan, tanpa API key. |

Tidak ada nama site, token, atau kunci di folder ini. Kode site, penulis,
chat Telegram, dan semua credential datang dari `/srv/blog/.env`.

## Alur pipeline

Workflow **Playbook: pipeline konten** (`pbkContentPipe01`), jadwal 06:00 dan
15:00 WIB, bisa juga dijalankan manual atau lewat form (kode site + topik):

1. **Config** memilih site: dari form, atau bergiliran per slot dari `N8N_SITE_CODES`.
2. **Ambil konteks**: `GET /api/internal/agent/sites/<kode>/context`. Berhenti
   bila site belum siap (`specBlocker`). Aturan menulis, arahan redaksi site, dan
   skema jawaban diambil dari sini, sama dengan jalur manual salin-tempel.
3. **Riset** (Gemini + Google Search): satu topik yang belum pernah dibuat, 2–6 URL sumber.
4. **Ambil sumber**: setiap URL dibuka langsung. Hanya HTTP 200 dengan isi
   teks yang cukup yang dipakai; yang lain dicatat sebagai "Sumber ditolak".
5. **Tulis** dari teks sumber terverifikasi saja.
6. **Pemeriksaan format**: cek murah lokal (panjang, excerpt, referensi harus
   dari sumber terverifikasi), lalu validasi penuh Playbook (`dryRun`).
7. **Cek fakta**: klaim di draf dibandingkan dengan teks sumber mentah.
8. Temuan dari langkah 6–7 dikirim ke **editor** (maksimal 2 kali). Masih gagal
   = workflow berhenti dengan galat dan **tidak mengirim apa pun**.
9. **Gambar** (boleh gagal): foto berlisensi bebas dari Wikimedia Commons,
   diunggah ke `POST .../media` (R2/lokal + varian WebP) lalu jadi sampul.
10. **Kirim** ke `POST .../generated`. Slug bentrok dicoba sekali lagi dengan akhiran `-2`.
11. **Telegram**: judul, hasil cek fakta, dan tautan layar review.

Workflow **Playbook: galat** (`pbkErrorHandler0`) mengirim ringkasan ke
Telegram setiap kali pipeline gagal.

Catatan untuk redaksi (`agentNote`) berisi hasil cek fakta, sumber yang
dipakai, sumber yang ditolak, kredit gambar, dan model yang dipakai.

## Mengubah workflow

Ubah `src/`, jangan editor n8n: impor berikutnya menimpa perubahan di editor.

```bash
node n8n/build.mjs              # bangun ulang workflows/*.json
pnpm vitest run n8n/            # unit test + cek sinkron
pnpm build && E2E_SITE=<kode-site-dev> E2E_AUTHOR=<slug-penulis> bash n8n/test/e2e.sh
```

Batasan Code node n8n: tidak bisa `import`, tidak ada `process.env`
(`N8N_BLOCK_ENV_ACCESS_IN_NODE=true`) dan tidak ada `URLSearchParams`.
`build.mjs` menyalin fungsi `lib.mjs` yang dipakai ke dalam tiap node.

### Uji lokal (`test/e2e.sh`)

Butuh database dev (`pnpm db:up`), Docker, dan `pnpm build`. Skrip
menjalankan build Playbook, tiruan Gemini/Wikimedia/Telegram, dan n8n versi
`deploy/env.n8n.example` di jaringan Docker database dev, lalu menguji:

- jalur normal: draf cacat diperbaiki editor, lolos cek fakta, sampul terunggah
  (dengan varian WebP), masuk Antrian terbit dengan sumber `N8N`, Telegram terkirim;
- cek fakta selalu gagal: workflow berhenti, workflow galat mengirim Telegram,
  tidak ada kiriman ke antrian.

Artikel uji diarsipkan di akhir. Tidak ada API key yang dipakai.

## Setup VPS (sekali)

Semua perintah di `/srv/blog` sebagai user deploy. RAM n8n dibatasi 1 GB;
pastikan swap ada lebih dulu.

1. **Swap 2 GB** (lewati bila `swapon --show` sudah menampilkan swap):
   ```bash
   sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
   sudo mkswap /swapfile && sudo swapon /swapfile
   echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
   ```
2. **Isi `.env`**: salin blok dari `deploy/env.n8n.example` ke `/srv/blog/.env`
   lalu isi `N8N_DB_PASSWORD`, `N8N_ENCRYPTION_KEY`, `N8N_SITE_CODES`, dan
   lainnya. Simpan `N8N_ENCRYPTION_KEY` di password manager.
   `AGENT_API_TOKEN` dan `N8N_GEMINI_API_KEY` boleh menyusul (credential
   dibuat dengan nilai `BELUM-DIATUR`).
3. **Deploy** versi yang memuat folder ini (CI), lalu buat database n8n:
   ```bash
   ./bin/tools n8n:db-setup
   docker compose up -d n8n app   # app ikut dibuat ulang agar membaca AGENT_API_TOKEN
   docker compose ps n8n          # tunggu healthy
   ```
4. **Akun owner**: buka editor lewat SSH tunnel **segera** dan buat akun owner:
   ```bash
   ssh -L 5678:127.0.0.1:5678 <user>@<vps>    # lalu buka http://localhost:5678
   ```
5. **Impor workflow + credential**:
   ```bash
   ./bin/n8n-import
   ```
6. **Uji manual** di editor (tombol *Execute workflow*, atau form dengan topik).
   Cek hasilnya di Antrian terbit admin. Bila sudah sesuai, aktifkan jadwal:
   ```bash
   ./bin/n8n-import --publish
   ```

Port 5678 hanya terbuka di `127.0.0.1` VPS; endpoint `/api/internal/*`
diblokir Caddy dari internet dan hanya dipanggil n8n lewat `http://app:3000`.

## Operasional

| Kebutuhan | Langkah |
|---|---|
| Ganti token/kunci/site/model | Ubah `.env`, lalu `./bin/n8n-import --publish` (atau tanpa `--publish` bila jadwal belum aktif). Ganti `AGENT_API_TOKEN` juga butuh `docker compose up -d app`. |
| Matikan jadwal sementara | Editor n8n: *Unpublish* pipeline. |
| Hentikan n8n | `docker compose stop n8n` (situs tidak terpengaruh). |
| Backup | `bin/backup-offsite` ikut menjalankan `bin/tools n8n:backup` (dump database n8n). Tanpa `N8N_ENCRYPTION_KEY` yang sama, credential di dump tidak bisa dibaca. |
| Naikkan versi n8n | Ubah `N8N_VERSION` di `deploy/env.n8n.example` + `.env`, jalankan `test/e2e.sh` lokal, lalu `docker compose up -d n8n`. |
| Riwayat eksekusi | Disimpan 7 hari. Setelah stabil, set `N8N_SAVE_ON_SUCCESS=none`. |
