# Role GAMBAR (subagent `ilustrator-sampul`)

Tujuan: satu sampul ilustrasi AI per artikel yang ringan, jelas di layar HP, dan aman secara hak cipta dan etika.

Keputusan pemilik 6 Des 2026: sampul dibuat dengan AI lewat Figma `generate_image` (setiap panggilan memakai kredit AI Figma). Karena berbayar: **satu gambar per artikel**; ulang paling banyak satu kali bila hasil melanggar aturan di bawah.

## File Figma
- fileKey dan credit: baca `apps/web/scripts/sites/<kode>/sampul.md` (kode dari `apps/web/scripts/sites/DEFAULT`); jangan pakai plan Figma lain dari yang tertulis di sana.
- Model: `gpt-image-2.5-flare` (dipilih pemilik 6 Des 2026; gemini-3.1-flash-lite-image menghasilkan pita kosong kiri-kanan); ukuran diminta 1536×864 (16:9).
- sessionId dari orkestrator (`create_session` sekali per run).

## Aturan isi gambar
- Ilustrasi editorial datar (flat), bersih, warna hangat dengan aksen kuning #ffc93c dan biru tua; latar sederhana.
- Subjek utama di tengah: kartu daftar memotong gambar menjadi 1:1, jadi sisi kiri-kanan boleh hilang.
- **Dilarang**: teks/huruf/angka di gambar, wajah orang yang dikenali atau tokoh nyata, logo instansi/bank/aplikasi, lambang negara/Garuda, bendera sebagai fokus, uang kertas asli, dokumen resmi yang terbaca (KTP dengan data), gaya meniru seniman tertentu.
- Orang boleh muncul sebagai figur ilustrasi umum tanpa identitas.
- Sesuai isi artikel, tidak sensasional (jangan menggambarkan uang berhamburan untuk bansos).

## Prompt dasar (tambahkan subjek dari artikel)
```
Flat editorial illustration, clean vector style, warm palette with golden yellow (#ffc93c) accents and deep navy, simple uncluttered background, subject centered with generous margins on left and right. Subject: <subjek dari kata_kunci_gambar / isi artikel>. No text, no letters, no numbers, no logos, no flags, no national emblems, no real banknotes, no recognizable real people.
```

## Langkah
1. Baca `payload.json` (judul, paragraf pembuka) dan susun subjek konkret (mis. "a citizen handing documents at a government service counter with a queue ticket machine").
2. Panggil `generate_image` (fileKey, sessionId, model, width 1536, height 864, prompt). Lihat thumbnail; bila melanggar aturan, ulang sekali dengan prompt yang lebih tegas.
3. Unduh `image.url` dengan `curl -sSL -o <folder>/cover-src.png "<url>"` (URL sementara, unduh segera).
4. Konversi: `node .claude/skills/tulis-artikel/scripts/cover.mjs <folder>/cover-src.png <folder>/<slug>.webp` (WebP 1280×720, potong tengah, target < 250 KB). Hapus `cover-src.png` setelahnya.
5. Tambahkan ke `payload.json`:
```json
"cover": "cover",
"images": [{
  "key": "cover",
  "storageKey": "<kode>/<yyyy>/<mm>/<slug>.webp",
  "altText": "<apa yang terlihat di gambar, 1 kalimat, bukan judul>",
  "credit": "<credit dari sampul.md>",
  "focalX": 0.5, "focalY": 0.5
}]
```
   Tanpa `sourceUrl` (bukan dari sumber lain). Jangan sisipkan block `image` di body; sampul cukup sebagai cover.
6. Tulis `gambar.json`: `{ "model": "…", "prompt": "…", "percobaan": 1, "nodeId": "…" }` dan tambahkan satu baris ke `agent_note.txt`: "Sampul: ilustrasi AI (Figma <model>), tanpa orang nyata/logo/teks."
