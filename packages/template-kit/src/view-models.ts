// View model: data siap tampil yang dibangun core dan diterima template.
//
// Ini KONTRAK PUBLIK (ADR-005). Menambah field aman; menghapus atau mengganti
// nama field = versi mayor template-kit.
//
// Aturan bentuk:
//  - Semua URL sudah jadi (href). Template tidak pernah menyusun URL sendiri,
//    jadi pola permalink cukup diketahui core.
//  - Tanggal sudah diformat sesuai locale dan timezone site (DateView).
//  - Teks selalu polos, bukan HTML.
//  - Hanya tipe data JSON (string, number, boolean, null, array, object),
//    supaya bisa dikirim dari server ke browser apa adanya.

/** Gambar siap pakai untuk SmartImage. */
export interface ImageView {
  src: string
  /**
   * Varian WebP + asli dengan lebar (w), mis. "/media/a.w320.webp 320w, ...";
   * null = hanya `src`. Komponen menambahkan `sizes` sesuai lebar tampilnya.
   */
  srcset: string | null
  alt: string
  /** Ukuran asli; null bila tidak diketahui (mis. SVG tanpa dimensi). */
  width: number | null
  height: number | null
  /** Titik fokus 0..1 dari kiri dan dari atas; dipakai saat gambar dipotong. */
  focalX: number
  focalY: number
  caption: string | null
  credit: string | null
  /** Halaman asal gambar bila diambil dari sumber lain (ADR-010). */
  sourceUrl: string | null
}

/** Satu sumber yang dipakai artikel (ADR-010), tampil sesuai urutan. */
export interface ReferenceView {
  title: string
  url: string
  publisher: string | null
  kind: 'ARTICLE' | 'VIDEO' | 'IMAGE' | 'OTHER'
}

export interface DateView {
  /** ISO 8601, untuk atribut datetime. */
  iso: string
  /** Sudah diformat sesuai locale dan timezone site, mis. "17 November 2026". */
  label: string
}

export interface LinkView {
  label: string
  href: string
}

export interface MenuItemView {
  label: string
  href: string
  /** Tujuan di luar site; template boleh menambah rel/ikon. */
  external: boolean
  openInNewTab: boolean
  children: MenuItemView[]
}

export interface SiteView {
  name: string
  tagline: string | null
  /** Bahasa dokumen, mis. "id". */
  locale: string
  logo: ImageView | null
  /** Ikon persegi site (favicon), mis. untuk footer; null = belum diatur. */
  icon: ImageView | null
  homeHref: string
  /** Halaman cari (form GET dengan parameter q), untuk header dan kotak cari beranda. */
  searchHref: string
  /** Kosakata kotak cari site (settings.labels), mis. "Cari artikel". */
  searchLabel: string
  /** Contoh di dalam kotak cari; null = tanpa placeholder. */
  searchPlaceholder: string | null
  /**
   * Judul artikel yang bergantian menjadi contoh kotak cari setelah hidrasi
   * (settings.search.hintTag). Kosong = hanya searchPlaceholder.
   */
  searchHints: string[]
}

/** Bagian halaman yang sama untuk semua view: identitas site, menu, tanggal. */
export interface ChromeView {
  site: SiteView
  /** Menu per lokasi (header, footer, ...). Lokasi tanpa menu = array kosong. */
  menus: Record<string, MenuItemView[]>
  today: DateView
  /**
   * Tautan halaman yang sedang dibuka: path halaman ini dulu, lalu induknya
   * dari breadcrumb (rubrik dan induk rubrik). Untuk menandai menu aktif.
   */
  activeHrefs: string[]
  /** Iklan site; null = tanpa iklan (tidak ada slot maupun skrip iklan). */
  ads: AdsView | null
  /** Pelacakan site; null = tanpa Google Tag Manager. */
  analytics: { googleTagManagerId: string } | null
  /**
   * Maskot site (ADR-016), diisi server dari data brand site. Tidak ada atau
   * null = tanpa maskot: template tidak merender gambar dan tidak ada request.
   */
  mascot?: MascotView | null
  /** Ikon dan warna merek dari data brand site; tidak ada atau null = tanpa. */
  brand?: BrandView | null
}

/** State maskot yang dipakai halaman web. */
export type MascotWebState = 'welcoming' | 'teaching' | 'serious' | 'confused' | 'surprised' | 'celebrating' | 'idle'

/** Tempat ucapan maskot; template hanya mengenal nama penempatan, bukan tokoh. */
export type MascotPlacement = 'home' | 'articleNext' | 'articleSerious' | 'searchEmpty' | 'notFound' | 'about' | 'arenaMenu' | 'arenaPass' | 'arenaBelow'

export interface MascotView {
  name: string
  /** Gelar lore; hanya untuk arena dan halaman Tentang. */
  lore: string | null
  /** Gambar per state (width/height selalu ada). State yang tidak ada tidak diganti state lain. */
  bust: Partial<Record<MascotWebState, ImageView>>
  /** Ucapan per penempatan (paling banyak 120 karakter); kosong = slot dilewati. */
  lines: Partial<Record<MascotPlacement, string>>
  /** Slug rubrik serius: penempatan articleSerious, state serious. */
  seriousCategories: string[]
  /** Slug rubrik tanpa maskot sama sekali. */
  noMascotCategories: string[]
  /** Alamat halaman Tentang yang memuat potret maskot; tidak ada = tanpa potret. */
  aboutHref?: string | null
}

export interface BrandIconView {
  href: string
  width: number
  height: number
  type: string
}

export interface BrandView {
  /** Ikon SVG untuk <link rel="icon">. */
  faviconSvg: string | null
  /** PNG kecil (16, 32) untuk <link rel="icon" sizes>. */
  faviconPng: BrandIconView[]
  /** apple-touch-icon (180). */
  appleTouch: BrandIconView | null
  /** Warna <meta name="theme-color">. */
  themeColor: string | null
  /** Ada manifest: tautan <link rel="manifest">. */
  manifestHref: string | null
  /**
   * Wordmark nama site sebagai gambar berwarna tetap (bukan currentColor):
   * `ink` untuk kop putih, `light` untuk latar gelap. Tidak ada = pakai teks nama site.
   */
  wordmark?: { ink: BrandImageView; light: BrandImageView } | null
}

export interface BrandImageView {
  src: string
  width: number
  height: number
}

/** Posisi slot iklan yang dikenal template base. */
export type AdPositionView = 'in-article' | 'home-feed' | 'listing'

export interface AdsView {
  provider: 'adsense'
  /** ID penerbit, mis. ca-pub-1234567890123456. */
  client: string
  /** ID unit iklan per posisi; posisi tanpa ID tidak dirender. */
  slots: Partial<Record<AdPositionView, string>>
}

export interface ArticleCardView {
  href: string
  title: string
  excerpt: string | null
  category: LinkView
  author: LinkView | null
  publishedAt: DateView
  image: ImageView | null
  isFeatured: boolean
  /** Format artikel (standard, review, ...); template boleh memberi gaya berbeda. */
  format: string
  /**
   * Baris lembar Intinya pertama yang diberi stabilo (mis. Biaya: Rp30.000),
   * untuk label di daftar panduan; null bila artikel tanpa baris itu.
   */
  keyFact: { label: string; value: string } | null
}

export interface PaginationView {
  page: number
  totalPages: number
  prevHref: string | null
  nextHref: string | null
  /** Nomor halaman yang ditampilkan; null = celah ("…"). */
  pages: ({ number: number; href: string; current: boolean } | null)[]
}

// ---------- Block body (isi artikel dan halaman) ------------------------

export type BlockView =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3 | 4; text: string }
  | { type: 'image'; image: ImageView; caption: string | null }
  | { type: 'quote'; text: string; cite: string | null }
  | { type: 'list'; style: 'bullet' | 'numbered'; items: string[] }
  | {
      type: 'embed'
      provider: 'youtube' | 'vimeo' | 'x'
      /** URL asli, untuk tautan cadangan. */
      url: string
      /** URL iframe yang aman (dibangun core); null = tampilkan tautan saja. */
      embedSrc: string | null
    }
  | {
      type: 'link'
      /** http(s) atau mailto, sudah divalidasi core. */
      url: string
      label: string
      description: string | null
      /** email = mailto; web = situs lain (dibuka di tab baru). */
      kind: 'web' | 'email'
    }
  | {
      /** Lembar "Intinya" panduan (body v3). */
      type: 'facts'
      /** Sudah diisi core: kosong di body = "Intinya". */
      title: string
      items: { label: string; value: string; note: string | null; highlight: boolean }[]
      /** Situs resmi rujukan (http(s), dibuka di tab baru); null = tidak ada. */
      source: { label: string; url: string } | null
    }

export type BlockViewType = BlockView['type']

// ---------- View per jenis halaman --------------------------------------

/**
 * Satu section halaman (ADR-008), dirender komponen section di base
 * berdasarkan `type`.
 */
export interface SectionView {
  /** Tipe section dari manifest base, mis. 'hero', 'latest-grid'. */
  type: string
  /** Props tervalidasi skema section (mis. judul pengganti). */
  props: Record<string, unknown>
  articles: ArticleCardView[]
  /** Kategori atau tag yang ditampilkan section, untuk judul dan tautan "lihat semua"; null untuk sumber latest/featured. */
  link: LinkView | null
}

export interface HomeView {
  view: 'home'
  /**
   * Layout section diisi: featured + latest kosong. Site tanpa section (atau
   * semua section dilewati): sections kosong, featured + latest diisi.
   */
  sections: SectionView[]
  featured: ArticleCardView[]
  latest: ArticleCardView[]
  /**
   * Tautan ke indeks (judul dari kosakata site, mis. "Indeks artikel") dan
   * keterangannya. Beranda tidak memakai pagination: artikel lama dijangkau
   * lewat indeks (semua artikel per hari).
   */
  archive: LinkView & { hint: string }
  /**
   * Ajakan latihan soal untuk section `practice-callout` (ringkasan dari
   * practice.json, tanpa soal). Tidak ada = site tanpa latihan; section dilewati.
   */
  practice?: PracticePromoView
}

/** Ringkasan arena latihan untuk ajakan di halaman lain (beranda). */
export interface PracticePromoView {
  /** Halaman arena (alamat dari data site). */
  href: string
  /** Kalimat ajakan singkat. */
  label: string
  /** Teks tombol. */
  cta: string
  /** Label kecil di atas judul band (mis. nama program); tidak ada = tanpa label. */
  eyebrow?: string
  sets: { key: string; code: string; title: string; guide: { name: string; character: PracticeCharacter } }[]
}

/** Indeks: semua artikel terbit, terbaru dulu, dikelompokkan per hari (zona waktu site). */
export interface ArchiveView {
  view: 'archive'
  title: string
  days: {
    /** iso = YYYY-MM-DD; label lengkap dengan nama hari, mis. "Minggu, 29 November 2026". */
    day: DateView
    entries: { article: ArticleCardView; time: DateView }[]
  }[]
  pagination: PaginationView
}

export interface ArticleView {
  view: 'article'
  breadcrumb: LinkView[]
  title: string
  excerpt: string | null
  category: LinkView
  author: LinkView | null
  /** Tanggal dan jam terbit di zona waktu site, mis. "29 November 2026, 06.10 WIB". */
  publishedAt: DateView
  /**
   * Null bila tidak diubah minimal 30 menit setelah terbit. Label berisi
   * jam saja bila di hari yang sama, selain itu tanggal dan jam.
   */
  updatedAt: DateView | null
  /** URL absolut artikel di domain utama, untuk tombol bagikan. */
  shareUrl: string
  image: ImageView | null
  tags: LinkView[]
  blocks: BlockView[]
  format: string
  /** Sumber dan referensi; kosong = bagian itu tidak ditampilkan. */
  references: ReferenceView[]
  /**
   * "Panduan serupa", paling relevan dulu (maks. 4): pilihan redaksi, lalu
   * otomatis dari tag, rubrik, dan kemiripan judul. Template memilih
   * tempatnya; base menaruh 2 pertama setelah paragraf pembuka dan sisanya
   * sebagai "Baca juga". Kosong = tidak ditampilkan.
   */
  related: ArticleCardView[]
  /**
   * Ajakan latihan soal untuk artikel yang rubrik atau tag-nya didaftarkan di
   * data site (practice.json `promote`); `sets` berisi satu set yang paling
   * cocok. Tidak ada = tanpa ajakan.
   */
  practice?: PracticePromoView
}

export interface PageView {
  view: 'page'
  title: string
  /** Varian tampilan halaman, mis. 'default', 'contact', 'practice'. */
  viewKey: string
  blocks: BlockView[]
  /**
   * Arena latihan soal (viewKey 'practice', ADR-014): bank soal per site
   * dari file practice.json. Tidak ada = halaman biasa.
   */
  practice?: PracticeView
}

/** Karakter pemandu yang digambar base (SVG beranimasi). */
export type PracticeCharacter = 'bima' | 'sena' | 'tegar' | 'rani'

/**
 * Cara menilai satu set: 'right-wrong' = satu jawaban benar bernilai
 * pointsCorrect, lainnya 0; 'weighted' = setiap pilihan punya nilai 1-5.
 */
export type PracticeScoring = 'right-wrong' | 'weighted'

export interface PracticeGuideView {
  name: string
  /** Peran singkat, mis. "Pemandu TWK". */
  role: string
  character: PracticeCharacter
  /** Kalimat sapaan di kartu menu. */
  greeting: string
  /** Kalimat pembuka sebelum mulai (dibacakan bergantian). */
  briefing: string[]
  /** Pilihan kalimat saat jawaban benar / nilai tertinggi. */
  correct: string[]
  /** Pilihan kalimat saat jawaban salah / bukan nilai tertinggi. */
  wrong: string[]
  /** Kalimat penutup bila lolos / belum lolos ambang batas. */
  finishPass: string
  finishFail: string
}

export interface PracticeQuestionView {
  id: string
  topic: string
  prompt: string
  options: string[]
  /** Nilai tiap pilihan (sejajar dengan options). */
  scores: number[]
  hint: string | null
  explanation: string | null
  /** Dasar jawaban, mis. "UUD 1945 Pasal 1 ayat (3)". */
  source: string | null
}

export interface PracticeSetView {
  key: string
  /** Kode pendek, mis. "TWK". */
  code: string
  title: string
  summary: string
  scoring: PracticeScoring
  /** Batas waktu mode simulasi (menit). */
  durationMinutes: number
  /** Ambang batas resmi untuk ujian penuh; latihan membandingkan secara proporsional. */
  threshold: { score: number, max: number, label: string } | null
  guide: PracticeGuideView
  questions: PracticeQuestionView[]
}

export interface PracticeView {
  title: string
  intro: string
  /** Ketentuan resmi singkat (jumlah soal, waktu, nilai) dan sumbernya. */
  facts: { label: string, value: string }[]
  source: { label: string, url: string } | null
  sets: PracticeSetView[]
  /** Bahan bacaan (alamat internal) dari data site; tidak ada = tanpa blok. */
  reading?: { label: string; href: string }[]
}

export interface CategoryView {
  view: 'category'
  breadcrumb: LinkView[]
  name: string
  description: string | null
  children: LinkView[]
  articles: ArticleCardView[]
  pagination: PaginationView
  /** Ajakan latihan soal bila rubrik (atau induknya) terdaftar di data site; tidak ada = tanpa ajakan. */
  practice?: PracticePromoView
}

export interface TagView {
  view: 'tag'
  name: string
  articles: ArticleCardView[]
  pagination: PaginationView
}

export interface AuthorView {
  view: 'author'
  name: string
  bio: string | null
  avatar: ImageView | null
  articles: ArticleCardView[]
  pagination: PaginationView
}

export interface SearchView {
  view: 'search'
  /** URL tujuan form pencarian (GET, parameter q). */
  action: string
  /** Kata kunci yang sudah dibersihkan; '' bila belum mencari. */
  query: string
  articles: ArticleCardView[]
  pagination: PaginationView
}

export interface NotFoundView {
  view: 'not-found'
  /** Path yang diminta, untuk ditampilkan. */
  path: string
}

export type PageViewModel =
  | HomeView
  | ArchiveView
  | ArticleView
  | PageView
  | CategoryView
  | TagView
  | AuthorView
  | SearchView
  | NotFoundView

export type ViewName = PageViewModel['view']

export const VIEW_NAMES = [
  'home',
  'archive',
  'article',
  'page',
  'category',
  'tag',
  'author',
  'search',
  'not-found',
] as const satisfies readonly ViewName[]

/** View model untuk satu jenis halaman, mis. ViewModelOf<'article'>. */
export type ViewModelOf<V extends ViewName> = Extract<PageViewModel, { view: V }>
