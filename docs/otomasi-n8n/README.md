# Otomasi Agent Konten dengan n8n

Folder ini menyimpan rancangan arsitektur, kontrak API, konfigurasi infrastruktur, dan daftar task **terpisah** dari [TASKS.md](../../TASKS.md) utama untuk migrasi pembuat konten otomatis:

- **Ditarik:** jalur **Claude API (usage credit)** (`examples/agent-minimal/`, label `Agent (Claude API)`, rencana integrasi API berbayar Anthropic).
- **Pengganti:** pipeline multi-agent berbasis **n8n** yang melakukan **riset → pemilihan topik → penulisan → verifikasi fakta & URL → pembuatan/unggah gambar → publish ke Antrian terbit (`generated_articles`)** untuk ditinjau dan disetujui pemilik proyek di dashboard admin.

## Prinsip Utama (Menjaga ADR-010 & Multi-Site)

1. **Tidak ada artikel AI yang tayang otomatis tanpa persetujuan.** n8n selalu menulis ke **Antrian terbit** (`generated_articles`, status `READY_TO_PUBLISH`), bukan langsung ke tabel `articles`.
2. **Format konten tetap JSON Blocks v3.** Tidak kembali ke Markdown mentah agar lembar *Intinya* (`facts`), daftar isi otomatis (TOC), sticky rail, `link`, `embed`, dan sanitasi XSS bawaan Playbook tetap bekerja utuh.
3. **Nol permukaan publik baru untuk API ingest.** Endpoint agent dipasang di bawah `/api/internal/agent/*` (sudah diblokir 404 oleh Caddy dari internet) **dan** tetap dilindungi Bearer token (`AGENT_API_TOKEN`).
4. **Multi-site sejak hari pertama.** Satu workflow n8n dapat melayani banyak site cukup dengan mengubah `siteCode` dan mengambil konteks + aturan redaksi (`agent-spec.json`) secara dinamis dari Playbook. Kode bersama & file deploy tidak boleh menyebut nama site nyata (dijaga `tests/multisite-names.test.ts`).

## Daftar Dokumen

| Dokumen | Isi |
|---|---|
| [arsitektur-dan-desain.md](arsitektur-dan-desain.md) | Evaluasi bahan acuan `Impl-n8n` vs codebase Playbook, inventaris penarikan Claude API, kontrak API internal, topologi Docker/VPS 4 GB, dan desain workflow multi-agent n8n. |
| [../../n8n/README.md](../../n8n/README.md) | Implementasi: isi folder `n8n/`, alur pipeline, cara mengubah dan menguji workflow, setup VPS, operasional. |
| [TASKS.md](TASKS.md) | Daftar task bertahap (Fase 0–5), kriteria lulus tiap fase, serta daftar keputusan yang perlu dikonfirmasi sebelum eksekusi kode. |
