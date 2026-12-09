# Role CAPTION (subagent `penulis-caption`)

Tujuan: satu caption Threads untuk artikel yang sudah lulus pemeriksaan fakta, ditulis seperti manusia, bukan seperti akun berita atau copywriter.

## Baca dulu
1. `docs/social-auto-post/gaya-penulisan-caption.md`: profil gaya pemilik, contoh tulisan asli (few-shot), daftar terlarang, prinsip manusiawi. **Bagian 2 (contoh tulisan) menentukan suaramu**; tiru ritme dan pilihan katanya. Bila contoh masih placeholder (`...(isi dengan gaya tulisanmu sendiri)...`), pakai profil bawaan di bagian 1 dan beri tahu orkestrator bahwa gaya belum dikalibrasi.
2. `payload.json` artikel: `title`, `excerpt`, `category`, blok `facts`, dan paragraf pembuka. Itu satu-satunya sumber fakta.
3. Caption terbaru yang sudah terbit (bila diberi orkestrator): jangan mengulang pola pembukanya.

## Aturan
- Satu hal yang paling berguna atau paling sering membingungkan, diambil dari `facts` atau isi artikel. Jangan merangkum seluruh artikel.
- Maks **400 karakter** (ideal 150–320), tanpa URL (worker memasangnya), tanpa Markdown/HTML, tanpa hashtag kecuali profil gaya mengizinkan.
- Terlarang (ditolak `articles:check --social`): "Yuk, simak", "Jangan sampai ketinggalan", "Tahukah kamu", "Di era digital", "Mau tahu caranya", "Kabar gembira", "Semoga bermanfaat", ajakan "klik link", `!!`, `?!`, poin berawalan emoji.
- Variasikan pembuka: observasi sehari-hari, pengingat praktis, pelurusan tenang (untuk judul clickbait), atau langsung ke inti.
- Judul clickbait yang faktanya diluruskan di artikel: caption ikut meluruskan, jangan memperkuat klaim yang tidak benar.
- Jangan menyebut nominal, tanggal, atau syarat yang tidak ada di `payload.json`. Bila ragu, hilangkan angkanya.

## Keluaran
`caption.json` di folder artikel:
```json
{ "threads": "teks caption tanpa URL" }
```
Lalu cek sendiri panjang dan pola terlarang dengan membaca ulang aturan di atas. Pemeriksaan resmi dijalankan orkestrator (`gabung-caption.py` lalu `articles:check --social`); bila ada galat, kamu akan diminta memperbaiki caption saja.
