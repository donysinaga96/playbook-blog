// Kata kunci dari judul artikel untuk mencari "Panduan serupa" lewat
// search_vector (konfigurasi 'simple'). Kata umum di judul panduan
// ("cara", "syarat", "lengkap") dan angka (tahun) dibuang, karena hampir
// semua panduan memakainya sehingga tidak membedakan topik.

/** Kata umum bahasa Indonesia + kata khas judul panduan dan berita. */
const STOPWORDS = new Set([
  // kata fungsi
  'yang', 'dan', 'atau', 'di', 'ke', 'dari', 'untuk', 'dengan', 'pada', 'dalam', 'oleh', 'akan', 'ada',
  'ini', 'itu', 'juga', 'agar', 'supaya', 'saat', 'bagi', 'para', 'serta', 'sudah', 'belum', 'bisa',
  'dapat', 'tidak', 'bukan', 'jadi', 'lagi', 'masih', 'hanya', 'antara', 'tentang', 'seperti', 'karena',
  'lewat', 'melalui', 'secara', 'kini', 'kapan', 'siapa', 'apa', 'mana', 'berapa', 'bagaimana', 'mengapa',
  'kenapa', 'begini', 'begitu', 'inilah', 'berikut', 'simak', 'yuk', 'nya', 'pun', 'per',
  // kata khas judul panduan/berita yang tidak membedakan topik
  'cara', 'syarat', 'langkah', 'panduan', 'lengkap', 'terbaru', 'terbaik', 'resmi', 'mudah', 'cepat',
  'tips', 'daftar', 'online', 'daring', 'gratis', 'biaya', 'hari', 'bulan', 'tahun', 'baru', 'perlu',
  'diketahui', 'wajib', 'harus', 'segera', 'kata', 'soal', 'jadwal',
  // kata kerja umum di judul panduan ("cek ...", "membuat ...", "mengurus ...")
  'cek', 'mengecek', 'membuat', 'buat', 'bikin', 'mengurus', 'urus', 'mendaftar', 'mengajukan', 'ajukan',
  'menggunakan', 'pakai', 'memakai', 'mengisi',
])

/** Paling banyak kata kunci yang dipakai, agar query tetap ringan. */
export const MAX_RELATED_TERMS = 8

/**
 * Kata kunci unik dari judul (huruf kecil, urutan kemunculan). Hanya huruf
 * dan angka Unicode yang tersisa, jadi aman dirangkai menjadi tsquery
 * ('a | b | c') tanpa karakter operator.
 */
export function relatedTerms(title: string): string[] {
  const words = title.toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u)
  const out: string[] = []
  for (const word of words) {
    if (word.length < 3 || /^\p{N}+$/u.test(word) || STOPWORDS.has(word) || out.includes(word)) continue
    out.push(word)
    if (out.length === MAX_RELATED_TERMS) break
  }
  return out
}

/** tsquery OR dari kata kunci; null bila tidak ada kata kunci. */
export function relatedTsQuery(title: string): string | null {
  const terms = relatedTerms(title)
  return terms.length > 0 ? terms.join(' | ') : null
}
