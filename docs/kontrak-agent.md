# Kontrak AI agent

Dokumen ini untuk pembuat AI agent konten (di luar repo ini). Isinya: apa yang boleh dibaca dan ditulis agent di database, bentuk data yang ditulis, dan apa yang terjadi setelahnya. Latar keputusannya ada di [ADR-010](adr/010-alur-konten-ai.md).

Sumber kebenaran bentuk payload adalah skema Zod `generatedPayloadSchema` di [packages/core/src/generated/payload.ts](../packages/core/src/generated/payload.ts). Contoh payload di dokumen ini diuji otomatis terhadap skema itu (`payload.test.ts`). Kalau test itu gagal, dokumen ini sudah tidak sesuai dengan kode.

> Tabel dibuat oleh [migration 0002](../packages/db/migrations/0002_konten_ai.sql); hak role diatur oleh [agent_role.sql](../packages/db/scripts/agent_role.sql) dan diuji di `packages/db/run_all.sh` (bagian 7).

## Alur

1. Agent menyimpan gambar ke object storage dengan key yang diawali kode site, misalnya `dapur-nusantara/2026/11/saksang.webp`.
2. Agent menulis satu baris per artikel ke `generated_articles`. Statusnya otomatis `READY_TO_PUBLISH`.
3. Hasil AI **tidak pernah tampil di web** selama masih di tabel ini.
4. Pemilik proyek membuka **Antrian terbit** di admin. Layar itu menampilkan pratinjau dengan template site, hasil pemeriksaan, dan daftar referensi. Lalu pemilik proyek memilih satu aksi:
   - **Terbitkan sekarang** atau **Jadwalkan**. Isi payload dipindah ke tabel konten, status hasil AI menjadi `APPROVED`, dan `article_id` terisi.
   - **Pindahkan sebagai draft**. Isi dipindah sebagai artikel `DRAFT` untuk diedit dulu. Status hasil AI menjadi `APPROVED`.
   - **Tolak**. Status hasil AI menjadi `ARCHIVED`, dan alasannya tersimpan di `review_note`.
5. Setelah diputuskan, baris itu tidak bisa diubah agent lagi. Agent bisa membaca `status` dan `review_note` untuk belajar dari penolakan.

## Koneksi

Agent login ke PostgreSQL sebagai role `blog_agent`. Username dan password diatur lewat env `AGENT_DB_USER` dan `AGENT_DB_PASSWORD` saat role dibuat (`packages/db/scripts/agent_role.sh`, dijalankan otomatis oleh `pnpm db:migrate`). Bila `AGENT_DB_PASSWORD` kosong, role dibuat `NOLOGIN`: haknya terpasang, tetapi agent belum bisa login.

| Tabel | Hak `blog_agent` |
|---|---|
| `sites` | SELECT: `id`, `code`, `name`, `status` |
| `categories` | SELECT: kategori yang bisa dipakai (`slug`, `name`, `status`, `parent_id`) |
| `authors` | SELECT: penulis (`slug`, `name`, `status`) |
| `tags` | SELECT: tag yang sudah ada (`slug`, `name`) |
| `generated_articles` | SELECT semua kolom; INSERT hanya `site_id`, `external_id`, `payload`, `agent_note`, `generated_at`; UPDATE hanya `payload`, `agent_note`, `generated_at`. Tanpa DELETE |
| Tabel lain (termasuk `articles`, `media`, `users`) | Tidak ada akses |

Karena kolom `status` dan kolom keputusan tidak bisa diisi agent, setiap baris yang ditulis agent pasti `READY_TO_PUBLISH`. Kolom yang dipilih dengan `SELECT` harus kolom yang diizinkan: `SELECT * FROM sites` ditolak, `SELECT id, code FROM sites` diterima.

Hanya kategori dan penulis dengan `status = 'ACTIVE'` yang lolos pemeriksaan approval.

## Tabel `generated_articles`

| Kolom | Diisi oleh | Keterangan |
|---|---|---|
| `id` | database | UUIDv7 |
| `site_id` | agent | ID site tujuan (cari lewat `sites.code`) |
| `external_id` | agent | ID buatan agent, unik per site, maks 200 karakter. Menulis ulang dengan `external_id` yang sama memperbarui baris yang masih `READY_TO_PUBLISH`, tidak membuat baris baru |
| `payload` | agent | JSON hasil AI (lihat di bawah) |
| `agent_note` | agent | Opsional. Ringkasan tinjauan AI (sumber yang dicek, keraguan), tampil di layar approval |
| `generated_at` | agent | Waktu hasil dibuat; bawaan `now()` |
| `status` | aplikasi | `READY_TO_PUBLISH` → `APPROVED` / `ARCHIVED` |
| `source` | aplikasi | `AGENT` (bawaan, semua tulisan agent), `CHAT` / `CLAUDE_CODE` (jawaban yang ditempel admin lewat jalur cadangan). Agent tidak bisa mengisinya |
| `review_note`, `reviewed_by`, `reviewed_at` | aplikasi | Keputusan pemilik proyek; `review_note` wajib bila ditolak |
| `article_id` | aplikasi | Artikel hasil approve |

### Menulis satu hasil

```sql
INSERT INTO generated_articles (site_id, external_id, payload, agent_note)
VALUES (
  (SELECT id FROM sites WHERE code = 'dapur-nusantara'),
  'run-2026-11-23-subuh/saksang',
  $payload$ { ...payload JSON... } $payload$::jsonb,
  'Tiga sumber dicek; takaran bumbu dari sumber 1.'
)
ON CONFLICT (site_id, external_id) DO UPDATE
  SET payload = EXCLUDED.payload,
      agent_note = EXCLUDED.agent_note,
      generated_at = now()
  WHERE generated_articles.status = 'READY_TO_PUBLISH';
```

Kalau baris dengan `external_id` itu sudah diputuskan, `UPDATE` tidak mengubah apa pun (0 baris). Tanpa klausa `WHERE` itu, database menolak dengan galat "sudah diputuskan" (trigger `generated_articles_guard`). Pakai `external_id` baru untuk hasil baru.

## Payload v1

| Field | Wajib | Keterangan |
|---|---|---|
| `version` | ya | `1` |
| `title` | ya | 1–300 karakter |
| `slug` | tidak | Huruf kecil, angka, tanda hubung. Tidak diisi = dibuat dari judul saat approve. Slug yang sudah dipakai artikel site itu = galat |
| `excerpt` | tidak | Ringkasan, maks 1.000 karakter |
| `category` | ya | Slug kategori yang **sudah ada** di site. Kategori tidak dibuat otomatis |
| `author` | tidak | Slug penulis di site; tidak diisi = tanpa byline |
| `tags` | tidak | Nama tag, maks 50. Tag yang belum ada dibuat saat approve (dengan peringatan). Dua nama dengan slug yang sama dianggap dobel |
| `format` | tidak | `STANDARD` (bawaan), `LISTICLE`, `GALLERY`, `VIDEO` |
| `cover` | tidak | `key` gambar sampul dari `images` |
| `images` | tidak | Daftar gambar (lihat di bawah), maks 100 |
| `body` | ya | `{ "version": 3, "blocks": [...] }` (versi 1 dan 2 tetap diterima: v1 tanpa tautan, v2 tanpa lembar Intinya), minimal satu block |
| `references` | tidak | Daftar sumber (lihat di bawah), maks 100. Kosong = peringatan di approval |
| `seo` | tidak | `{ "title": maks 200, "description": maks 320 }` |
| `social` | tidak | `{ "threads": "..." }`: caption Threads (teks polos tanpa URL, maks 400 karakter, tanpa frasa klise; aturan di `docs/social-auto-post/gaya-penulisan-caption.md`). Belum dipakai saat approve; antrean posting menyusul di Fase 2 |

Field yang tidak dikenal ditolak, termasuk `status` dan `published_at`. Keduanya keputusan pemilik proyek.

### Block body

Sama dengan block body artikel, kecuali gambar. Block tautan baru ada di versi 2, lembar Intinya di versi 3:

| Block | Bentuk |
|---|---|
| Paragraf | `{ "type": "paragraph", "text": "..." }`. Teks polos, bukan HTML |
| Judul bagian | `{ "type": "heading", "level": 2, "text": "..." }`. Level 2–4 (level 1 = judul artikel) |
| Gambar | `{ "type": "image", "image": "<key>", "caption": "..." }`. `image` menunjuk `images[].key` |
| Kutipan | `{ "type": "quote", "text": "...", "cite": "..." }` |
| Daftar | `{ "type": "list", "style": "bullet" atau "numbered", "items": ["..."] }` |
| Video/embed | `{ "type": "embed", "provider": "youtube" atau "vimeo", "url": "https://..." }`. Lihat bentuk URL di bawah tabel |
| Tautan (v2) | `{ "type": "link", "url": "https://..." atau "mailto:nama@domain.tld", "label": "...", "description": "..." }`. URL absolut (path relatif seperti `/kategori/slug` ditolak); alamat `mailto:` harus punya domain bertitik. Untuk mengarahkan pembaca ke layanan resmi, mis. portal pendaftaran. `description` opsional |
| Intinya (v3) | `{ "type": "facts", "title": "...", "items": [{ "label": "Biaya", "value": "Rp30.000", "note": "...", "highlight": true }], "source": { "label": "...", "url": "https://..." } }`. Lembar ringkas di awal panduan: 1–12 baris (label maks 40 karakter, isi maks 300). `title` (bawaan "Intinya"), `note`, `highlight` (stabilo, untuk biaya atau tenggat), dan `source` (situs resmi, http/https saja) opsional. Isi hanya fakta dari sumber; baris yang tidak ada di sumber dihilangkan, bukan ditebak |

Video tidak disimpan. Block `embed` memutar video dari alamat aslinya dan menampilkan tautan ke sumbernya. URL harus `https` dan berbentuk salah satu dari:

- YouTube: `youtube.com/watch?v=<id>` (juga `www.` dan `m.`), `youtu.be/<id>`, `youtube.com/embed/<id>`, `youtube.com/shorts/<id>`, `youtube.com/live/<id>`, `www.youtube-nocookie.com/embed/<id>`; `<id>` 11 karakter huruf, angka, `_`, atau `-`
- Vimeo: `vimeo.com/<angka>` (juga `www.`), `player.vimeo.com/video/<angka>`

Skema juga menerima provider `x`, tetapi X tidak punya pemutar yang dimuat aplikasi, jadi embed `x` **selalu menjadi galat saat approval**. Tulis post X dan video dari penyedia lain sebagai referensi atau block tautan.

### Gambar

| Field | Wajib | Keterangan |
|---|---|---|
| `key` | ya | Nama lokal di payload ini, misalnya `cover`, `img-2` (huruf kecil, angka, `_`, `-`) |
| `storageKey` | ya | Lokasi file di object storage, diawali kode site. File harus sudah ada saat approval, berupa JPEG/PNG/WebP dengan ekstensi yang sesuai, paling besar 10 MB |
| `altText` | ya | Deskripsi gambar untuk pembaca layar |
| `caption` | tidak | Keterangan di bawah gambar |
| `credit` | tidak | Pemilik hak, misalnya "Foto: Kantor Berita X" |
| `sourceUrl` | tidak | Halaman asal gambar bila diambil dari sumber lain |
| `focalX`, `focalY` | tidak | Titik fokus 0–1 untuk pemotongan; bawaan 0,5 |

Gambar yang diambil dari sumber lain **harus** punya `credit` atau `sourceUrl`. Gambar tanpa keduanya diberi peringatan saat approval.

### Referensi

| Field | Wajib | Keterangan |
|---|---|---|
| `title` | ya | Judul sumber |
| `url` | ya | `http://` atau `https://` (huruf kecil), tanpa spasi |
| `publisher` | tidak | Nama media atau situs |
| `kind` | tidak | `ARTICLE` (bawaan), `VIDEO`, `IMAGE`, `OTHER` |

Semua sumber yang dipakai AI untuk menulis isi dicantumkan di sini. Semuanya tampil di bagian "Sumber dan referensi" di akhir artikel, dengan urutan sesuai daftar.

### Contoh lengkap

<!-- contoh-payload -->
```json
{
  "version": 1,
  "title": "Saksang, Masakan Pesta dari Tanah Batak",
  "excerpt": "Sejarah singkat saksang dan bumbu andaliman yang membuatnya khas.",
  "category": "resep",
  "tags": ["Masakan Batak", "Andaliman"],
  "cover": "cover",
  "images": [
    {
      "key": "cover",
      "storageKey": "dapur-nusantara/2026/11/saksang-cover.webp",
      "altText": "Saksang dalam mangkuk tanah liat",
      "credit": "Foto: Arsip Contoh",
      "sourceUrl": "https://contoh.test/galeri/saksang"
    }
  ],
  "body": {
    "version": 3,
    "blocks": [
      {
        "type": "facts",
        "items": [
          { "label": "Waktu masak", "value": "Sekitar 2 jam", "highlight": true },
          { "label": "Bumbu khas", "value": "Andaliman", "note": "dijual di pasar tradisional Sumatera Utara" }
        ],
        "source": { "label": "Mengenal andaliman", "url": "https://contoh.test/andaliman" }
      },
      { "type": "paragraph", "text": "Saksang biasa hadir di pesta adat Batak." },
      { "type": "heading", "level": 2, "text": "Bumbu utama" },
      { "type": "list", "style": "bullet", "items": ["Andaliman", "Bawang batak", "Lengkuas"] },
      { "type": "image", "image": "cover", "caption": "Saksang siap disajikan" },
      { "type": "embed", "provider": "youtube", "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
      { "type": "link", "url": "https://contoh.test/andaliman", "label": "Baca: Mengenal andaliman", "description": "Sumber bumbu khas Batak" }
    ]
  },
  "references": [
    { "title": "Mengenal andaliman", "url": "https://contoh.test/andaliman", "publisher": "Contoh Kuliner" },
    { "title": "Video memasak saksang", "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "publisher": "YouTube", "kind": "VIDEO" }
  ],
  "seo": { "description": "Sejarah saksang dan bumbu andaliman khas Batak." }
}
```

## Jalur cadangan tanpa Claude API

Bila kredit Claude API habis, admin bisa membuat konten lewat **Antrian terbit → Buat dengan Claude (tanpa API)**. Dashboard menyusun prompt dari data site (aturan redaksi, kategori, judul terbaru, alasan penolakan, JSON Schema jawaban). Admin menjalankannya di Claude Chat atau Claude Code, lalu menempel jawabannya. Aplikasi memeriksa jawaban itu dan menyimpannya ke `generated_articles` dengan `source` `CHAT` atau `CLAUDE_CODE`. Status, pemeriksaan, dan approval sama dengan hasil agent. Aturan dan skema jawabannya ada di `packages/core/src/generated/brief.ts`; latar belakangnya di [usulan-agent-cadangan.md](usulan-agent-cadangan.md).

**Arahan redaksi per site.** Prompt pembuat konten terdiri dari dua lapis. Lapis pertama adalah aturan umum semua site (`GENERAL_RULES` di `brief.ts`), yang netral terhadap jenis site. Lapis kedua adalah arahan redaksi site dari spec agent site `apps/web/scripts/sites/<kode>/agent-spec.json`: bagian yang terdaftar di `llmSections` dikirim ke LLM. File itu satu sumber untuk agent luar dan prompt jalur cadangan di admin. Bila `validPostingCategorySlugs` di spec tidak sama dengan kategori ACTIVE, keduanya berhenti dan spec perlu diperbarui. Site tanpa spec hanya mendapat aturan umum. Agent contoh membaca spec lewat `AGENT_SPEC_FILE`.

## Pemeriksaan saat approval

Galat memblokir approve. Peringatan hanya ditampilkan, dan pemilik proyek yang memutuskan.

| Pemeriksaan | Jenis |
|---|---|
| Payload lolos skema versi yang dikenal (bentuk, panjang, field tak dikenal, key gambar). Bila tidak lolos, hanya masalah skema yang ditampilkan; pemeriksaan di bawah berjalan setelah payload diperbaiki | Galat |
| Kategori dan penulis ada di site itu dan `ACTIVE` | Galat |
| Tag belum ada di site | Peringatan (dibuat saat approve) |
| `storageKey` diawali kode site, file ada di storage, dan tipenya gambar yang dikenali | Galat |
| URL embed dikenali provider: bentuk URL YouTube/Vimeo di atas. Embed `x` selalu galat | Galat |
| Slug valid dan belum dipakai artikel site itu (redirect lama dengan path yang sama tidak masalah: konten menang atas redirect) | Galat |
| Tidak ada referensi sama sekali | Peringatan |
| Gambar tanpa `credit` dan `sourceUrl` | Peringatan |
| URL embed tidak ada di `references` | Peringatan (video tetap diberi tautan ke sumbernya) |

## Versi payload

Perubahan bentuk payload menaikkan `version`. Aplikasi tetap membaca versi lama selama masih ada hasil AI versi itu di antrian. Agent sebaiknya selalu menulis versi terbaru yang tercantum di dokumen ini.
