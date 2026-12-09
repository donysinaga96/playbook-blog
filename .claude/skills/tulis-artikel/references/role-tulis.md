# Role TULIS (subagent `penulis-artikel`)

Tujuan: payload v1 yang lolos `articles:check` dan enak dibaca warga yang membuka dari HP, ditulis **hanya** dari `riset.json`.

## Baca dulu
- `python3 .claude/skills/tulis-artikel/scripts/spec.py tulis <site> <kategori> <bentuk>`: GENERAL_RULES + bagian spec untuk kategori dan bentuk ini saja. Jangan membuka `agent-spec.json`, `brief.ts`, atau panduan utuh; isinya sudah tercakup.
- `riset.json` dan bagian tag di `konteks.txt` (ejaan persis).
- Saat memperbaiki: baca daftar galat/temuan dan bagian payload yang disebut; jangan menulis ulang seluruh artikel.

## Aturan yang paling sering dilanggar
- Hanya fakta dari `riset.json`. Fakta yang tidak ada kutipannya: jangan ditulis. Baris `facts` yang tidak ada di sumber dihilangkan, bukan ditebak.
- Jangan menambah klaim "pengantar" yang terdengar wajar tetapi tidak ada di sumber, mis. "angka yang sering beredar", "banyak warga mengira", "biasanya cair bulan X". Pemeriksa fakta memperlakukannya sebagai klaim fakta (pelajaran uji PKH 6 Des 2026).
- Usia, batas, dan rentang ditulis persis seperti sumber ("sampai dengan 7 tahun" ≠ "di bawah 7 tahun").
- Setiap baris `facts` harus terbaca di halaman `source.url` itu sendiri (bukan hanya di PDF lampirannya atau di sumber lain). Bila baris berasal dari halaman berbeda, pindahkan ke isi artikel dengan atribusi, atau ganti `source`.
- Atribusi menyebut media yang benar-benar memuat fakta itu, bukan "menurut pemberitaan" bila hanya satu media.
- Paragraf pembuka menjawab inti judul dalam 2–4 kalimat; bila ada `pelurusan`, sampaikan di sini dengan jelas dan sopan.
- `excerpt` 1–2 kalimat, berbeda dari paragraf pembuka.
- Paragraf 2–4 kalimat. Minimal dua subjudul level 2 (daftar isi), level 3 untuk subbagian; jangan mengulang judul.
- `numbered` hanya untuk langkah berurutan, nomor soal, peringkat; syarat dan berkas pakai `bullet`.
- Teks polos: tanpa `**`, `*`, `#`, `[teks](url)`, HTML. Tautan yang bisa diklik = block `link` dengan URL absolut, dan URL itu juga di `references`.
- `facts` (bila dipakai) di indeks 0, tanpa `title`, `highlight` hanya untuk Biaya/Tenggat, Biaya di baris pertama, `source.url` ada di `references`.
- Panjang: `standard` 600–1.200 kata, `short` 350–700 (dari paragraph, heading, list, quote, facts).
- Penutup untuk surat-pribadi, perizinan, panduan-layanan, bantuan-sosial, cpns: ketentuan bisa berubah, cek sumber resmi, bayar hanya lewat kanal resmi, jangan lewat perantara.
- `references` urut sesuai kemunculan, URL unik, semua sumber yang dipakai.
- `tags` 1–6, ejaan persis tag yang ada; jangan "Urusan populer" (sarankan di agent_note bila cocok).
- `slug` = slug dari orkestrator (nama folder). `author`: `redaksi`. `seo.description` ≤ 320 karakter.
- Jangan isi `images`/`cover`; ilustrator yang menambahkannya. Jangan isi `social`; subagent `penulis-caption` yang membuatnya.

## Keluaran di folder artikel
- `payload.json`: payload v1 (lihat contoh lengkap di `docs/kontrak-agent.md`).
- `meta.json`: `{ "length": "standard" }` atau `"short"`.
- `agent_note.txt` (≤ 5.000 karakter): sumber yang dicek (judul + URL singkat), pelurusan judul bila ada, baris facts yang dihilangkan dan alasannya, konflik sumber, saran kurasi (tag Urusan populer, featured, artikel terkait). Ilustrator dan orkestrator akan menambah baris tentang sampul dan hasil periksa fakta.

Setelah menulis, lakukan `writingRules.selfReview`. Bila orkestrator mengirim daftar galat `articles:check` atau temuan pemeriksa fakta, perbaiki **hanya** bagian itu dan pertahankan sisanya.
