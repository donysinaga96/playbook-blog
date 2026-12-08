# Panduan Gaya Penulisan Caption Manusiawi (X & Threads)

Dokumen ini menjadi **sumber kebenaran** bagi subagent saat membentuk caption X dan Threads pada proses generate artikel. Tujuannya agar setiap post yang keluar terasa seperti ditulis langsung oleh manusia (pemilik akun), bukan template AI atau akun berita kaku.

---

## 1. Profil Gaya Tulismu *(Isi oleh Pemilik)*

Silakan ubah atau lengkapi pilihan di bawah sesuai kebiasaan menulismu:

| Aspek | Pilihan Sementara (Default) | Catatan / Perubahan darimu |
|---|---|---|
| **Sudut pandang / kata ganti** | `aku` / `kamu` atau tanpa kata ganti (netral-santai) | *(isi: mis. "aku/kalian", "gue/lo", atau tanpa subjek)* |
| **Kapitalisasi** | Santai (huruf kecil di awal kalimat boleh, singkatan seperti STNK/PKB/BPJS tetap kapital) | *(isi: kapital normal atau huruf kecil semua?)* |
| **Tanda baca** | Minimalis, hindari tanda seru berlebihan (`!`) | *(isi preferensimu)* |
| **Emoji** | Sangat jarang (0–1 emoji saja bila benar-benar cocok, boleh tanpa emoji) | *(isi: tanpa emoji sama sekali / sesekali)* |
| **Hashtag** | **0 hashtag** di X & Threads (lebih organik di timeline) | *(isi jika ingin 1–2 hashtag tertentu)* |
| **Bahasa Inggris / serapan** | Sesekali wajar seperti obrolan sehari-hari (mis. *online*, *update*, *step-by-step*) | *(isi preferensimu)* |
| **Posisi Link** | Di akhir caption (dipisah 1 baris kosong) | *(isi jika punya gaya lain)* |

---

## 2. Contoh Tulisan Aslimu *(Few-Shot Examples — Isi oleh Pemilik)*

> **Kenapa ini paling penting?** LLM jauh lebih akurat meniru "suara" manusia lewat 5–10 contoh nyata daripada 50 baris instruksi abstrak.

Tempelkan 5–10 contoh cara kamu biasanya menulis atau membagikan informasi/link ke orang lain. Berikut 3 contoh judul dari daftar artikelmu yang bisa langsung kamu pakai sebagai latihan pengisian:

### Contoh 1 (Topik: Bayar pajak motor online lewat aplikasi SIGNAL)
- **X:** `...(isi dengan gaya tulisanmu sendiri)...`
- **Threads:** `...(isi dengan gaya tulisanmu sendiri)...`

### Contoh 2 (Topik: Cara mengurus / perpanjang dokumen kependudukan atau SIM)
- **X:** `...(isi dengan gaya tulisanmu sendiri)...`
- **Threads:** `...(isi dengan gaya tulisanmu sendiri)...`

### Contoh 3 (Topik: Info bansos / meluruskan kabar simpang siur)
- **X:** `...(isi dengan gaya tulisanmu sendiri)...`
- **Threads:** `...(isi dengan gaya tulisanmu sendiri)...`

### Contoh 4–10 (Bebas — dari tweet/post Threads lama atau gaya chat-mu)
- `...`
- `...`
- `...`

---

## 3. Aturan Wajib untuk Subagent Caption

### A. Daftar Terlarang (Ciri Khas "Bau AI")
Subagent **dilarang keras** menggunakan pola berikut:
- Kalimat pembuka klise: *"Yuk, simak..."*, *"Jangan sampai ketinggalan!"*, *"Tahukah kamu?"*, *"Di era digital saat ini..."*, *"Mau tahu caranya?"*, *"Bingung cara...?"*, *"Kabar gembira!"*.
- Kalimat penutup hard-selling: *"Baca selengkapnya di tautan berikut 👇"*, *"Klik link di bawah ini ya!"*, *"Semoga bermanfaat!"*.
- Daftar berpoin pakai emoji di awal baris (`✅ ...`, `📌 ...`, `🔥 ...`).
- Tanda baca berlebihan (`!!`, `?!`, `...` di setiap kalimat).
- Spam hashtag (`#PajakMotor #BeritaTerkini #Viral #Indonesia`).
- Mengulang judul artikel mentah-mentah tanpa diolah.

### B. Prinsip "Manusiawi"
1. **Langsung ke inti yang paling berguna atau paling sering bikin orang bingung** (ambil 1 detail nyata dari lembar `facts` atau isi artikel — mis. biaya, dokumen yang sering lupa, atau fakta pelurusan).
2. **Satu post, satu sudut pandang.** Jangan merangkum seluruh isi artikel; cukup angkat satu hal yang bikin orang mikir *"oh iya ya, berguna nih"* lalu arahkan natural ke artikel.
3. **Variasikan pola pembuka antar artikel** agar timeline tidak seragam:
   - *Observasi sehari-hari:* "sering banget liat orang masih antre lama padahal sekarang..."
   - *Pengingat praktis:* "buat yang bulan ini waktunya bayar pajak motor..."
   - *Pelurusan tenang (untuk judul clickbait):* "ramai soal kabar X, padahal aturan resminya nggak gitu..."
   - *To-the-point:* "catat syaratnya dulu sebelum berangkat biar nggak disuruh balik lagi..."
4. **Akurasi anti-hoaks tetap mutlak:** Semua angka, biaya, nama aplikasi, atau syarat yang disebut di caption **wajib persis** sama dengan `payload.json` yang sudah lulus `pemeriksa-fakta`. Tidak boleh melebih-lebihkan demi klik.

### C. Batas Teknis per Platform

| Platform | Batas Maksimal Platform | Batas Teks Caption (tanpa URL) | Catatan |
|---|---|---|---|
| **X** | 280 karakter | **Maks. 235 karakter** (ideal: 100–200 karakter) | Setiap URL di X dihitung tetap **23 karakter** (`t.co`) + 2 karakter baris baru = 25 karakter. |
| **Threads** | 500 karakter | **Maks. 400 karakter** (ideal: 150–320 karakter) | Boleh sedikit lebih santai/mengalir daripada X; URL disisipkan oleh worker saat publish. |

---

## 4. Contoh Output yang Diharapkan di `payload.json`

Caption tidak mencantumkan URL hardcoded (URL kanonik ditambahkan worker dari domain primary + permalink artikel setelah tayang):

```json
"social": {
  "x": "buat yang pajak motornya mau jatuh tempo, sebenarnya udah nggak perlu antre di samsat lagi kalau datanya aman. aku rangkum alur bayar lewat aplikasi signal sama dokumen apa aja yang perlu disiapin sebelum mulai.",
  "threads": "masih banyak yang ngira bayar pajak motor tahunan harus selalu datang ke samsat. padahal lewat aplikasi signal bisa beres dari hp, tinggal tunggu pengesahan STNK dikirim.\n\nbarangkali ada yang lagi butuh panduan urutannya dari daftar sampai bayar, udah dirangkum lengkap di sini."
}
```

*(Contoh di atas hanya ilustrasi sementara dan akan diganti mengikuti contoh tulisan aslimu di Bagian 2.)*
