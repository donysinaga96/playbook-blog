# Usulan: jalur cadangan pembuat konten tanpa Claude API

Ditulis 28 Nov 2026 atas permintaan pemilik proyek. Status: **Mode A disetujui dan selesai (28 Nov 2026)**; Mode B menunggu keputusan bersama ADR-013.

## Masalah

Agent konten (`examples/agent-minimal`, dihapus 5 Des 2026 dan diganti otomasi n8n, nanti menu Agent AI / ADR-013) memakai **Claude API**. API ditagih per token dari saldo Claude Console. Bila saldo habis, produksi konten berhenti.

Langganan claude.ai (Pro/Max) tidak bisa dipakai untuk API. Langganan itu hanya berlaku untuk **Claude Chat** (claude.ai / aplikasi) dan **Claude Code**. Jadi jalur cadangan harus memakai salah satu dari keduanya, dan hasilnya tetap masuk **Antrian terbit** seperti hasil agent (ADR-010: tidak ada yang tayang tanpa approve).

## Ringkasan usulan

Dua mode, satu inti yang sama:

| | Mode A: Salin-tempel (Claude Chat atau Claude Code) | Mode B: Claude Code otomatis |
|---|---|---|
| Dipicu dari dashboard | Ya: dashboard membuat prompt, admin menempel jawaban | Ya: tombol "Jalankan", runner mengerjakan |
| Butuh apa | Hanya browser | `claude` yang login dengan langganan, di PC atau VPS |
| Riset web | Ya, bila fitur web search di Chat aktif | Ya, `WebSearch` + `WebFetch` Claude Code |
| Kerja manual | Salin prompt, tempel jawaban | Tidak ada |
| Risiko gagal | Paling kecil | Runner mati, kuota langganan habis |

**Rekomendasi:** kerjakan Mode A dulu. Mode ini pasti berfungsi, tidak bergantung pada komponen lain, dan bisa dipakai hari ini juga saat kredit API habis. Mode B menyusul dan berbagi tabel run dengan menu Agent AI (ADR-013), jadi diputuskan bersama tiga pertanyaan task itu.

## Inti bersama

Semua jalur (API, Mode A, Mode B) harus memakai prompt dan validasi yang **sama**. Dengan begitu mutu hasilnya setara dan perbaikan prompt cukup di satu tempat.

1. **Pembuat prompt di `packages/core/src/generated/brief.ts`.** Aturan redaksi (`SYSTEM`), `brief()`, dan skema keluaran dipindah dari `examples/agent-minimal/src/generate.ts`. Fungsinya:
   - `loadBriefContext(siteId)`: kategori dan penulis aktif, tag, judul terbaru, alasan penolakan terakhir. Ini data yang sama dengan yang dibaca agent.
   - `buildBrief(ctx, { topic, category, now })`: teks prompt lengkap.
   - `briefAnswerSchema(categorySlugs)`: skema Zod keluaran (judul, slug, blocks, references, `agentNote`, ...), plus versi JSON Schema-nya untuk Mode A (ditulis di prompt) dan Mode B (`--json-schema`).
2. **Impor hasil: `import.ts` (pengurai) + `repos.generated.importAnswer(siteId, { text, source, author, dryRun })`.**
   - Teks jawaban dibersihkan: pagar ```` ```json ```` dibuang dan objek JSON pertama diambil. Teks sebelum atau sesudah JSON diabaikan.
   - Hasilnya divalidasi dengan `briefAnswerSchema`, diubah ke payload v1 (pemetaannya sama dengan `generateArticle()` sekarang), lalu divalidasi lagi dengan `generatedPayloadSchema`.
   - Baris di-upsert ke `generated_articles` dengan `external_id` = `<sumber>-<tanggal>-<slug>`. Statusnya otomatis `READY_TO_PUBLISH`, jadi semua pemeriksaan approval tetap berlaku.
   - Galat dikembalikan per field dalam bahasa Indonesia, untuk ditampilkan dan untuk prompt perbaikan.
3. **Kolom asal hasil (migration baru).** `generated_articles.source`: `AGENT` (bawaan, jalur API) / `CHAT` / `CLAUDE_CODE`. Kolom ini tampil sebagai lencana di Antrian terbit, dan nanti dipakai statistik mutu per jalur. `blog_agent` tidak diberi hak menulis kolom ini, sehingga nilainya tetap `AGENT` untuk hasil agent.
4. **Agent contoh memakai inti yang sama.** Agent di luar repo cukup memanggil `buildBrief` dan skema dari `@framework/core`, atau menyalinnya. Kontrak database tidak berubah.

Hasil Mode A dan B ditulis oleh aplikasi, bukan oleh `blog_agent`. Ini tidak melemahkan ADR-010: yang dijaga ADR-010 adalah hasil AI hanya masuk ke `generated_articles` dan tidak tayang tanpa approve, dan itu tetap berlaku.

## Mode A: salin-tempel dari dashboard

Halaman baru **Antrian terbit → Buat dengan Claude (tanpa API)** di `/admin/<site>/queue/buat`.

1. Admin mengisi topik (opsional) dan kategori (opsional).
2. Admin menekan **Buat prompt**. Server menyusun prompt lengkap: aturan redaksi, konteks site dari database, JSON Schema keluaran, satu contoh, dan perintah "balas hanya dengan satu blok JSON". Prompt ditampilkan dengan tombol **Salin** dan tautan **Buka claude.ai**. Petunjuk singkat: aktifkan web search di Chat, atau tempel ke sesi Claude Code.
3. Admin menempel jawaban Claude ke kolom **Hasil**, lalu menekan **Periksa**.
   - **Lolos:** tampil judul dan peringatan pemeriksaan approval. Tombol **Masukkan ke Antrian terbit** menyimpan hasilnya, lalu tautan **Buka untuk pratinjau dan keputusan** membuka layar antrian yang sudah ada (pratinjau dengan template site, terbitkan/jadwalkan/draft/tolak).
   - **Gagal:** daftar galat dan tombol **Salin prompt perbaikan**, berisi galat dan perintah "kirim ulang JSON lengkap yang sudah diperbaiki". Admin menempelnya ke percakapan yang sama, lalu menempel jawaban barunya.
4. Prompt dan topik disimpan sementara di `sessionStorage` browser, sehingga halaman yang tidak sengaja dimuat ulang tidak menghilangkan pekerjaan.

**API:** `POST /api/admin/sites/:siteId/generated/brief` (buat prompt) dan `POST /api/admin/sites/:siteId/generated/import` (dengan `dryRun: true` untuk Periksa). Hak aksesnya sama dengan Antrian terbit.

**Gambar:** Chat tidak bisa menyimpan file ke storage aplikasi. Untuk tahap ini, hasil Mode A tidak punya gambar, sama seperti mode API sekarang. Bila perlu, sampul bisa dipasang setelah dipindah sebagai draft. Upload sampul langsung dari form ini bisa jadi task lanjutan.

## Mode B: Claude Code otomatis, dipicu dari dashboard

Claude Code bisa berjalan tanpa layar (`claude -p`) dengan login langganan, dan bisa dipaksa mengembalikan JSON sesuai skema (`--json-schema`). Kedua flag sudah dicek ada di `claude` 2.1.332 di mesin ini.

### Alur

1. Di dashboard, admin menekan **Jalankan lewat Claude Code** (topik dan kategori opsional). Server membuat baris run berstatus `QUEUED` yang menyimpan salinan prompt dan JSON Schema-nya.
2. **Runner** (`pnpm agent:cc-runner`, skrip di repo ini) berjalan di mesin yang `claude`-nya sudah login. Tiap 30 detik runner menanyakan pekerjaan ke aplikasi lewat HTTPS:
   - `POST /api/agent-runner/claim` mengambil satu run `QUEUED`, mengubahnya menjadi `RUNNING`, dan memberi lease 20 menit.
   - Runner menjalankan Claude Code di folder kosong sementara, dengan prompt dikirim lewat stdin:
     ```bash
     claude -p --output-format json --json-schema "$SCHEMA" \
       --allowedTools "WebSearch WebFetch" --disallowedTools "Bash Edit Write" \
       --max-turns 30 --model opus
     ```
   - `POST /api/agent-runner/runs/:id/result` mengirim hasil terstruktur atau galatnya. Aplikasi memanggil `importGenerated(..., 'CLAUDE_CODE')`, lalu run menjadi `SUCCEEDED` (dengan tautan ke item antrian) atau `FAILED` (dengan pesan galat).
3. Dashboard menampilkan status run. Untuk run `FAILED` ada tombol **Ulangi** dan **Kerjakan manual (Mode A)**. Tombol kedua membuka Mode A dengan prompt yang sama.

### Keputusan teknis

- **Runner menarik pekerjaan lewat HTTPS, bukan dipanggil oleh server.** PC pemilik proyek tidak bisa dihubungi dari VPS, dan database VPS hanya terbuka di `127.0.0.1`. Runner hanya butuh akses keluar ke `admin.<domain>`, tanpa tunnel SSH.
- **Token runner.** `AGENT_RUNNER_TOKEN` (acak, 32 byte) ada di env aplikasi dan env runner. Endpoint `/api/agent-runner/*` hanya menerima token itu dan hanya bisa mengambil run dan mengirim hasil. Token ini tidak bisa membaca atau menulis tabel lain.
- **Claude Code dibatasi.** Hanya `WebSearch` dan `WebFetch` yang diizinkan, dan Claude Code berjalan di folder kosong. Claude Code tidak menyentuh repo atau file di mesin runner.
- **Hasil divalidasi dua kali.** Pertama oleh `--json-schema` di Claude Code, lalu oleh `importGenerated` di server. JSON yang tetap tidak valid membuat run `FAILED` dengan galatnya, dan tidak masuk antrian.
- **Run yang tertinggal.** Run `RUNNING` yang melewati lease (runner mati di tengah jalan) dikembalikan ke `QUEUED` satu kali. Bila tertinggal lagi, run menjadi `FAILED`.
- **Lokasi runner.**
  - Di **PC** pemilik proyek: cukup `claude` yang sudah login. Run hanya jalan saat PC menyala.
  - Di **VPS**: token dari `claude setup-token` disimpan sebagai `CLAUDE_CODE_OAUTH_TOKEN`, dan runner dijalankan sebagai systemd service. Ini cocok untuk jadwal subuh.
- **Kuota langganan.** Pemakaian runner mengurangi kuota langganan yang sama dengan pemakaian Claude Code dan Chat Anda sendiri, termasuk batas per 5 jam dan mingguan. Bila kuota habis, run `FAILED` dengan pesan dari Claude Code, dan Mode A tetap tersedia. Runner ini dipakai untuk pekerjaan pemilik akun sendiri. Bila nanti dipakai untuk melayani orang lain, cek dulu ketentuan Anthropic soal pemakaian langganan.

### Hubungan dengan menu Agent AI (ADR-013)

Baris run Mode B memakai tabel `agent_runs` yang direncanakan ADR-013, ditambah kolom `provider` (`API` / `CLAUDE_CODE`). Bila Mode B dikerjakan sebelum menu Agent AI, buat tabel itu dengan kolom minimal dulu, lalu ADR-013 melengkapinya. Dengan cara ini tidak ada dua tabel run.

Setelah menu Agent AI ada:

- Setiap agent punya pilihan **Penyedia**: Claude API, Claude Code (langganan), atau keduanya berurutan.
- **Pengalihan otomatis (opsional):** bila run API gagal karena saldo habis (galat billing dari API), worker membuat run `CLAUDE_CODE` baru dengan prompt yang sama. Galat lain tidak dialihkan.

## Pengujian

- **Unit (core):** pembersih teks jawaban (pagar kode, teks sebelum dan sesudah JSON, JSON rusak), pemetaan ke payload v1, galat per field, dan upsert idempoten untuk `external_id` yang sama.
- **gate:admin:** endpoint brief dan import (401 tanpa sesi, 404 untuk site lain, `dryRun` tidak menulis), endpoint runner (401 tanpa atau dengan token salah, claim tidak mengambil run yang sama dua kali).
- **Runner tanpa biaya:** env `CLAUDE_BIN` diarahkan ke skrip palsu yang mencetak JSON contoh. Skenario yang diuji: sukses, JSON tidak valid, proses gagal (kuota habis), dan timeout.
- **Uji manual sekali:** satu artikel lewat claude.ai dan satu lewat runner sungguhan, lalu di-approve dan tayang dengan referensi.

## Rincian task

**Tahap A: inti + Mode A (selesai 28 Nov 2026)**
- [x] A1 `packages/core/src/generated/brief.ts`: aturan redaksi, `briefMessage`, `briefAnswerSchema` + `briefAnswerJsonSchema`, `buildChatPrompt`, `answerToPayload`. Agent contoh **belum** memakai versi core (folder itu di luar workspace dan memakai salinan zod sendiri); aturannya disalin dan diberi catatan "ubah keduanya bersamaan"
- [x] A2 `import.ts` (ambil JSON dari jawaban, terima jawaban brief atau payload v1 lengkap, prompt perbaikan) + `repos.generated.briefContext` / `importAnswer` (pemeriksaan approval sebelum simpan, upsert per hari + slug, hasil yang sudah ditolak = baris baru). Unit test 15 + test repository 5
- [x] A3 Migration 0004: `generated_articles.source` (AGENT/CHAT/CLAUDE_CODE), ikut dijaga trigger; `blog_agent` tidak bisa mengisinya (`run_all.sh` 85 pemeriksaan). Label asal di Antrian terbit dan layar detail
- [x] A4 API `GET/POST .../generated/brief`, `POST .../generated/import`; halaman `/admin/<site>/queue/buat` (tombol di Antrian terbit), isian tersimpan di `sessionStorage`
- [x] A5 gate:content +8 pemeriksaan (29); alur diuji di browser (Playwright) terhadap build produksi
- [ ] A6 Uji sungguhan oleh pemilik proyek: satu artikel lewat claude.ai dan satu lewat Claude Code, approve, tayang dengan referensi

**Tahap B: Mode B (diputuskan bersama ADR-013)**
- [ ] B1 Tabel `agent_runs` (minimal) + kolom `provider`, endpoint runner dengan token
- [ ] B2 `pnpm agent:cc-runner`: claim, jalankan `claude -p`, kirim hasil, lease, `CLAUDE_BIN` untuk uji
- [ ] B3 Dashboard: tombol Jalankan, daftar run dan statusnya, Ulangi, Kerjakan manual
- [ ] B4 Runner di VPS (systemd + `setup-token`) bila dipilih; runbook di `docs/operasional.md`
- [ ] B5 Pengalihan otomatis API → Claude Code (setelah menu Agent AI ada)

## Keputusan yang diminta

1. Setuju Mode A dikerjakan lebih dulu, terpisah dari menu Agent AI?
2. Mode B: runner di PC, di VPS, atau belum perlu?
3. Pengalihan otomatis saat saldo API habis: perlu, atau cukup tombol manual?
