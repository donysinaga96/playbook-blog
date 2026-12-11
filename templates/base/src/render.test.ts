// Render SSR komponen base dengan view model contoh, tanpa Nuxt. Menjamin:
//  - manifest menunjuk ke file view yang benar-benar ada dan bisa dirender,
//  - setiap view menampilkan data utamanya,
//  - teks dari konten selalu di-escape (tidak ada v-html),
//  - SmartImage memakai titik fokus, menu bersarang, pagination dengan celah.
import { VIEW_NAMES, type ComponentLoader } from '@framework/template-kit'
import { describe, expect, it } from 'vitest'
import { createSSRApp, h, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import base from './index'
import { baseOptionDefaults } from './config'
import SmartImage from './components/SmartImage.vue'
import { fontPreloads } from './fonts'
import { chrome, homeWithSections, image, views } from './test-fixtures'

async function load(loader: ComponentLoader): Promise<Component> {
  const mod = await loader()
  return 'default' in mod ? (mod.default as Component) : mod
}

async function render(component: Component, props: Record<string, unknown>, slot?: () => unknown): Promise<string> {
  return renderToString(createSSRApp({ render: () => h(component, props, slot ? { default: slot } : undefined) }))
}

describe('template base: view', () => {
  it.each(VIEW_NAMES)('view %s dirender', async (name) => {
    const html = await render(await load(base.views[name]), { vm: views[name] })
    expect(html).toContain(`view--${name}`)
  })

  it('kategori: urutan judul h1 lalu h2 tersembunyi sebelum kartu h3', async () => {
    const html = await render(await load(base.views.category), { vm: views.category })
    expect(html).toMatch(/<h1[\s\S]*<h2 class="visually-hidden">\s*Terbaru di [\s\S]*<h3/)
  })

  it('404: tanpa path mentah; tautan beranda memakai homeHref site', async () => {
    const view = await load(base.views['not-found'])
    const html = await render(view, { vm: views['not-found'] })
    expect(html).not.toContain('/tidak-ada')
    expect(html).not.toContain('<code>')
    expect(html).toContain('<a href="/">Kembali ke beranda</a>')
    const inLayout = await render(
      await load(base.layout),
      { chrome: { ...chrome, site: { ...chrome.site, homeHref: '/mulai' } }, options: baseOptionDefaults },
      () => h(view, { vm: views['not-found'] }),
    )
    expect(inLayout).toContain('<a href="/mulai">Kembali ke beranda</a>')
  })

  it('home: kartu utama, daftar terbaru, tautan indeks + keterangan dari kosakata site (tanpa pagination)', async () => {
    const html = await render(await load(base.views.home), { vm: views.home })
    expect(html).toContain('article-card--lead')
    expect(html).toContain('Artikel 2')
    expect(html).toMatch(/<a class="home__archive-link" href="\/archive">Indeks artikel<\/a>/)
    expect(html).toContain('<span class="home__archive-hint">Semua artikel, terbaru dulu, per hari</span>')
    expect(html).toContain('aria-label="Indeks artikel"')
    expect(html).not.toContain('class="pagination')
  })

  it('indeks: kelompok per hari dengan jam, judul di-escape, rubrik; pagination dengan celah; tanpa gambar', async () => {
    const html = await render(await load(base.views.archive), { vm: views.archive })
    expect(html).toMatch(/<h1 class="listing__title">\s*Indeks artikel\s*<\/h1>/)
    expect(html).toMatch(/<h2 id="hari-2026-11-29" class="archive__date"><time datetime="2026-11-29">Minggu, 29 November 2026<\/time><\/h2>/)
    expect(html).toContain('<time class="archive__time" datetime="2026-11-29T01:10:00.000Z">08.10 WIB</time>')
    expect(html).toContain('Judul &lt;b&gt;indeks&lt;/b&gt;')
    expect(html.indexOf('Minggu, 29 November 2026')).toBeLessThan(html.indexOf('Sabtu, 28 November 2026'))
    expect(html.indexOf('Artikel 11')).toBeLessThan(html.indexOf('Sabtu, 28 November 2026'))
    expect(html).toContain('pagination__gap')
    expect(html).toContain('rel="next"')
    expect(html).not.toContain('<img')
    const empty = await render(await load(base.views.archive), { vm: { ...views.archive, days: [] } })
    expect(empty).toContain('Belum ada artikel.')
  })

  it('home dengan section: setiap tipe dirender dari base, urutan sesuai layout, tautan indeks', async () => {
    const html = await render(await load(base.views.home), { vm: homeWithSections })
    const order = ['section--hero', 'section--latest-grid', 'section--headline-list', 'section--category-strip'].map((c) => html.indexOf(c))
    expect(order.every((i) => i >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(html).toContain('article-card--lead')
    expect(html).toContain('Kabar &lt;b&gt;cepat&lt;/b&gt;')
    expect(html).toContain('<a href="/category/gadget">Gadget</a>')
    expect(html).toContain('Lihat semua')
    expect(html).toContain('aria-labelledby="section-3-title"')
    expect(html).toContain('id="section-3-title"')
    expect(html).toContain('href="/archive"')
    // Tipe tanpa komponen dan section kosong tidak merender apa-apa.
    expect(html).not.toContain('Artikel 6')
    expect(html).not.toContain('Kosong')
    // Mode section tidak merender daftar lama.
    expect(html).not.toContain('judul-terbaru')
  })

  it('kotak cari: form GET ke halaman cari dengan label terlihat; keterangan di-escape; kata bawaan netral', async () => {
    const html = await render(await load(base.views.home), { vm: homeWithSections })
    expect(html).toMatch(/<h2 id="section-\d+-title" class="search-box__title">\s*Cari artikel\s*<\/h2>/)
    expect(html).toMatch(/<form class="search-box__form" role="search" method="get" action="\/search">/)
    expect(html).toMatch(/<label class="search-box__label" for="section-\d+-q">Cari artikel<\/label>/)
    expect(html).toContain('name="q"')
    expect(html).not.toContain('placeholder=')
    expect(html).toContain('Biaya resmi &lt;selalu&gt; disebut.')
  })

  it('kotak cari dan cari di header: label dan contoh dari kosakata site (settings.labels)', async () => {
    const own = { ...chrome, site: { ...chrome.site, searchLabel: 'Cari resep', searchPlaceholder: 'Contoh: rendang, soto' } }
    const Home = await load(base.views.home)
    // Kotak cari di header hanya ada pada gaya compact.
    const html = await render(await load(base.layout), { chrome: own, options: { ...baseOptionDefaults, header: { style: 'compact', showDate: true } } }, () => h(Home, { vm: homeWithSections }))
    expect(html).toMatch(/<label for="cari-header">Cari resep<\/label>/)
    expect(html).toMatch(/<label class="search-box__label" for="section-\d+-q">Cari resep<\/label>/)
    expect(html.match(/placeholder="Contoh: rendang, soto"/g)).toHaveLength(2)
    expect(html).not.toContain('Cari panduan')
    expect(html).not.toContain('paspor')
  })

  it('daftar panduan: judul, rubrik, dan label fakta kunci (stabilo) bila ada; tanpa gambar', async () => {
    const html = await render(await load(base.views.home), { vm: homeWithSections })
    const start = html.indexOf('section--guide-list')
    expect(start).toBeGreaterThan(0)
    const section = html.slice(start)
    expect(section).toContain('Paling dicari')
    expect(section).toMatch(/Membuat SKCK online<\/span><span class="guide-list__category">Gadget<\/span><span class="guide-list__fact"><span class="visually-hidden">Biaya: <\/span>Rp30\.000<\/span>/)
    expect(section).not.toMatch(/Artikel 8<\/span><span class="guide-list__category">Gadget<\/span><span class="guide-list__fact"/)
    expect(section).not.toContain('<img')
  })

  it('artikel: semua tipe block, teks di-escape', async () => {
    const html = await render(await load(base.views.article), { vm: views.article })
    expect(html).toContain('Ponsel &lt;script&gt;alert(1)&lt;/script&gt; lipat')
    expect(html).not.toContain('<script>')
    expect(html).toContain('Paragraf &lt;b&gt;polos&lt;/b&gt;.')
    expect(html).toMatch(/<h3[^>]*>\s*Subjudul\s*<\/h3>/)
    expect(html).toContain('<ol>')
    expect(html).toContain('<cite>Narasumber</cite>')
    expect(html).toContain('src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"')
    expect(html).toContain('sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"')
    expect(html).toContain('title="Video YouTube"')
    expect(html).toContain('Lihat di X')
    expect(html).toContain('rel="tag"')
    expect(html).toContain('article--review')
  })

  it('artikel: referensi berurutan, sumber gambar, dan tautan sumber video (ADR-010)', async () => {
    const withSource = { ...views.article, image: views.article.image && { ...views.article.image, sourceUrl: 'https://contoh.test/foto' } }
    const html = await render(await load(base.views.article), { vm: withSource })
    expect(html).toContain('Sumber dan referensi')
    expect(html).toMatch(/<a href="https:\/\/contoh\.test\/sumber" target="_blank" rel="noopener noreferrer nofollow">Sumber uji<\/a>/)
    expect(html.indexOf('Sumber uji')).toBeLessThan(html.indexOf('Video uji'))
    expect(html).toContain('Contoh')
    expect(html).toMatch(/href="https:\/\/contoh\.test\/foto"[^>]*>Redaksi<\/a>/)
    expect(html).toContain('Tonton di sumber asli (YouTube)')

    const none = await render(await load(base.views.article), { vm: { ...views.article, references: [] } })
    expect(none).not.toContain('Sumber dan referensi')
  })

  it('lembar Intinya: label/isi berpasangan, stabilo hanya untuk highlight, sumber resmi di tab baru, teks di-escape', async () => {
    const html = await render(await load(base.views.article), { vm: views.article })
    expect(html).toMatch(/<section class="facts" aria-labelledby="intinya-0"><h2 id="intinya-0" class="facts__title">\s*Intinya\s*<\/h2>/)
    expect(html).toMatch(/<dt>Biaya<\/dt><dd><mark>Rp30\.000<\/mark>/)
    expect(html).toContain('dibayar di &lt;b&gt;loket&lt;/b&gt;')
    expect(html).not.toMatch(/<mark>\s*Satu hari/)
    expect(html).toMatch(/Sumber resmi: <a href="https:\/\/skck\.polri\.go\.id" target="_blank" rel="noopener noreferrer">skck\.polri\.go\.id<\/a>/)
    expect(html.indexOf('Intinya')).toBeLessThan(html.indexOf('Paragraf &lt;b&gt;polos'))
  })

  it('bagikan: WhatsApp berisi judul + URL (ter-encode), Salin tautan berupa tombol; tanpa ikon; setelah Intinya, sebelum gambar', async () => {
    const html = await render(await load(base.views.article), { vm: views.article })
    const text = encodeURIComponent(`${views.article.title} https://tekno.test/gadget/artikel-1`)
    expect(html).toContain(`href="https://wa.me/?text=${text.replace(/&/g, '&amp;')}"`)
    expect(html).toMatch(/<button type="button" class="share__button share__button--copy">\s*Salin tautan\s*<\/button>/)
    const share = html.indexOf('class="share"')
    expect(share).toBeGreaterThan(html.indexOf('Intinya'))
    expect(share).toBeLessThan(html.indexOf('article__image'))
    expect(html.slice(share, html.indexOf('article__image'))).not.toMatch(/<svg|<img/)
    expect(html).toContain('17 November 2026, 10.00 WIB')
  })

  it('tanpa lembar Intinya: bagikan langsung di bawah judul; id Intinya di tengah isi tetap unik', async () => {
    const [facts, ...rest] = views.article.blocks
    const html = await render(await load(base.views.article), { vm: { ...views.article, blocks: [...rest, facts!] } })
    expect(html.indexOf('class="share"')).toBeLessThan(html.indexOf('Paragraf &lt;b&gt;polos'))
    expect(html).toContain(`id="intinya-${rest.length}"`)
  })

  it('panduan serupa: 2 saran setelah paragraf pembuka, sisanya "Baca juga"; judul di-escape', async () => {
    const html = await render(await load(base.views.article), { vm: views.article })
    const inline = html.indexOf('Mungkin ini yang Anda cari')
    expect(inline).toBeGreaterThan(html.indexOf('Paragraf &lt;b&gt;polos'))
    expect(inline).toBeLessThan(html.indexOf('Subjudul'))
    expect(html).toContain('Saran &lt;i&gt;pertama&lt;/i&gt;')
    expect(html.indexOf('Artikel 8')).toBeLessThan(html.indexOf('Subjudul'))
    expect(html.indexOf('Baca juga')).toBeGreaterThan(html.indexOf('Lihat di X'))
    expect(html.indexOf('Artikel 9')).toBeGreaterThan(html.indexOf('Baca juga'))
    expect(html).toMatch(/<aside class="related related--inline" aria-labelledby="artikel-terkait">/)
    expect(html).toContain('href="/gadget/artikel-7"')
    // Tanpa ikon: hanya teks judul dan rubrik.
    expect(html.slice(inline, html.indexOf('Subjudul'))).not.toMatch(/<svg|<img/)
  })

  it('panduan serupa: tanpa paragraf yang diikuti block lain -> semua saran di "Baca juga"; tanpa saran -> tidak tampil', async () => {
    const onlyParagraph = { ...views.article, blocks: [{ type: 'paragraph' as const, text: 'Satu-satunya paragraf' }] }
    const html = await render(await load(base.views.article), { vm: onlyParagraph })
    expect(html).not.toContain('Mungkin ini yang Anda cari')
    expect(html).toContain('Baca juga')
    expect(html.indexOf('Artikel 8')).toBeGreaterThan(html.indexOf('Satu-satunya paragraf'))

    const none = await render(await load(base.views.article), { vm: { ...views.article, related: [] } })
    expect(none).not.toContain('Mungkin ini yang Anda cari')
    expect(none).not.toContain('Baca juga')
  })

  it('artikel: waktu baca, inisial penulis, dan daftar isi untuk >= 2 subjudul', async () => {
    const singleHeading = await render(await load(base.views.article), { vm: views.article })
    expect(singleHeading).toContain('menit baca')
    expect(singleHeading).toContain('class="article__avatar"')
    expect(singleHeading).not.toContain('Daftar isi artikel')
    expect(singleHeading).not.toContain('article__rail')

    const multiHeading = await render(await load(base.views.article), {
      vm: {
        ...views.article,
        blocks: [
          { type: 'heading', level: 2, text: 'Syarat dokumen' },
          { type: 'paragraph', text: 'Siapkan KTP dan KK.' },
          { type: 'heading', level: 3, text: 'Biaya resmi' },
          { type: 'paragraph', text: 'Gratis tanpa pungutan.' },
        ],
      },
    })
    expect(multiHeading).toContain('article--with-rail')
    expect(multiHeading).toContain('Daftar isi artikel')
    expect(multiHeading).toContain('href="#bagian-0"')
    expect(multiHeading).toContain('id="bagian-0"')
    expect(multiHeading).toContain('href="#bagian-2"')
    expect(multiHeading).toContain('id="bagian-2"')
    expect(multiHeading).toContain('article__toc-item--sub')
  })

  it('block link: web dibuka di tab baru, mailto tidak; keterangan tampil', async () => {
    const vm = { ...views.article, blocks: [
      { type: 'link' as const, url: 'https://sscasn.bkn.go.id', label: 'Portal SSCASN', description: 'Pendaftaran resmi', kind: 'web' as const },
      { type: 'link' as const, url: 'mailto:redaksi@contoh.id', label: 'Email redaksi', description: null, kind: 'email' as const },
    ] }
    const html = await render(await load(base.views.article), { vm })
    expect(html).toMatch(/<a href="https:\/\/sscasn\.bkn\.go\.id" target="_blank" rel="noopener noreferrer">Portal SSCASN<\/a>/)
    expect(html).toMatch(/<a href="mailto:redaksi@contoh\.id">Email redaksi<\/a>/)
    expect(html).toContain('Pendaftaran resmi')
  })

  it('tipe block tidak dikenal tidak merender apa-apa dan tidak crash', async () => {
    const BlockRenderer = (await import('./components/BlockRenderer.vue')).default
    const html = await render(BlockRenderer, { blocks: [{ type: 'carousel', items: [] }, { type: 'paragraph', text: 'Tetap ada' }] })
    expect(html).toContain('Tetap ada')
    expect(html).not.toContain('carousel')
  })

  it('halaman practice (ADR-014): menu arena + kartu per set dengan pemandunya, teks di-escape; halaman biasa tanpa arena', async () => {
    const guide = { name: 'Pak <Uji>', role: 'Pemandu', character: 'bima' as const, greeting: 'Halo <b>', briefing: ['a'], correct: ['b'], wrong: ['c'], finishPass: 'd', finishFail: 'e' }
    const practice = {
      title: 'Arena <Uji>',
      intro: 'Pengantar',
      facts: [{ label: 'Waktu', value: '100 menit' }],
      source: { label: 'Sumber', url: 'https://example.go.id' },
      sets: [{ key: 'twk', code: 'TWK', title: 'Wawasan', summary: 'Ringkas', scoring: 'right-wrong' as const, durationMinutes: 5, threshold: null, guide, questions: [{ id: 'q', topic: 't', prompt: 'p', options: ['x', 'y'], scores: [5, 0], hint: null, explanation: 'e', source: null }] }],
    }
    const html = await render(await load(base.views.page), { vm: { ...views.page, viewKey: 'practice', practice } })
    expect(html).toContain('page--practice')
    expect(html).toContain('Arena &lt;Uji&gt;')
    expect(html).toContain('Latihan dengan Pak &lt;Uji&gt;')
    expect(html).toContain('1 soal · 5 menit · Benar 5, salah 0')
    expect(html).toContain('gc--bima')
    expect(html).toContain('<a href="https://example.go.id" target="_blank" rel="noopener noreferrer">Sumber</a>')
    expect(html).not.toContain('<b>')
    // Isi halaman tetap dirender di bawah arena.
    expect(html.indexOf('practice__cards')).toBeLessThan(html.indexOf('Isi halaman'))
    expect(await render(await load(base.views.page), { vm: views.page })).not.toContain('class="practice')
  })

  it('pencarian: form memakai URL dari view model', async () => {
    const html = await render(await load(base.views.search), { vm: views.search })
    expect(html).toContain('action="/cari"')
    expect(html).toContain('value="lipat"')
  })

  it('daftar kosong menampilkan teks pengganti', async () => {
    const html = await render(await load(base.views.tag), { vm: views.tag })
    expect(html).toContain('Belum ada artikel dengan tag ini.')
  })
})

describe('template base: layout', () => {
  it('header, menu bersarang, footer, dan isi slot', async () => {
    const html = await render(await load(base.layout), { chrome, options: baseOptionDefaults }, () => h('p', 'ISI'))
    expect(html).toContain('site-header--left')
    expect(html).toContain('Kabar Tekno')
    expect(html).toContain('menu-tree--sub')
    expect(html).toContain('href="/gadget/ponsel"')
    expect(html).toContain('target="_blank" rel="noopener noreferrer"')
    expect(html).toContain('href="/p/tentang"')
    expect(html).toContain('<p>ISI</p>')
    expect(html).not.toContain('19 November 2026')
  })

  it('opsi header: tengah dan tanggal', async () => {
    const html = await render(await load(base.layout), { chrome, options: { header: { style: 'centered', showDate: true } } })
    expect(html).toContain('site-header--centered')
    expect(html).toContain('<time datetime="2026-11-19">Kamis, 19 November 2026</time>')
  })

  it('header compact: satu baris, Cari (form GET) dan Menu sebagai <details> teks tanpa ikon', async () => {
    const html = await render(await load(base.layout), { chrome, options: { header: { style: 'compact', showDate: true } } })
    expect(html).toContain('site-header--compact')
    expect(html).toMatch(/<details class="site-header__panel site-header__panel--search" name="site-header"><summary class="site-header__toggle">\s*Cari\s*<\/summary>/)
    expect(html).toMatch(/<form class="site-header__drawer site-header__search" role="search" method="get" action="\/search">/)
    expect(html).toMatch(/<summary class="site-header__toggle">\s*Menu\s*<\/summary>/)
    expect(html).toContain('aria-label="Rubrik"')
    // Tagline dan tanggal tidak tampil di header compact; tanpa ikon.
    expect(html).not.toContain('site-header__tagline')
    expect(html).not.toContain('Kamis, 19 November 2026')
    expect(html.slice(0, html.indexOf('</header>'))).not.toMatch(/<svg|<img/)
  })

  it('footer: nama + tagline; menu bergrup menjadi kolom berjudul; tahun dari tanggal site', async () => {
    const link = (label: string, href: string) => ({ label, href, external: false, openInNewTab: false, children: [] })
    const grouped = { ...chrome, menus: { ...chrome.menus, footer: [
      { ...link('Kebijakan', '/p/kebijakan'), children: [link('Kebijakan Privasi', '/p/privasi'), link('Disclaimer', '/p/disclaimer')] },
      link('Kontak', '/p/kontak'),
    ] } }
    const html = await render(await load(base.layout), { chrome: grouped, options: baseOptionDefaults })
    expect(html).toMatch(/<h2 class="site-footer__heading">\s*Kebijakan\s*<\/h2>/)
    expect(html).toContain('href="/p/privasi"')
    expect(html).toContain('href="/p/kontak"')
    expect(html).toContain('Teknologi tanpa jargon')
    expect(html).toContain('© 2026 Kabar Tekno')
  })

  it('logo dipakai bila ada, dengan nama site sebagai alt', async () => {
    const html = await render(await load(base.layout), { chrome: { ...chrome, site: { ...chrome.site, logo: image } }, options: baseOptionDefaults })
    expect(html).toContain('alt="Kabar Tekno"')
    expect(html).not.toContain('site-header__name')
  })
})

describe('SmartImage', () => {
  it('rasio dan titik fokus', async () => {
    const html = await render(SmartImage, { image, ratio: '16/9' })
    expect(html).toContain('aspect-ratio:16/9')
    expect(html).toContain('object-position:62% 40%')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('width="1600"')
  })

  it('tanpa rasio: tampil utuh; eager memberi prioritas', async () => {
    const html = await render(SmartImage, { image, loading: 'eager' })
    expect(html).not.toContain('object-fit')
    expect(html).toContain('fetchpriority="high"')
  })

  it('rasio tidak valid diabaikan', async () => {
    const html = await render(SmartImage, { image, ratio: '16/9;color:red' })
    expect(html).not.toContain('aspect-ratio')
  })

  it('varian: srcset + sizes (bawaan selebar layar); tanpa varian tidak ada srcset/sizes', async () => {
    const html = await render(SmartImage, { image, sizes: '(min-width: 45rem) 44rem, 100vw' })
    expect(html).toContain('srcset="/media/kabar-tekno/2026/11/hp.w320.webp 320w, /media/kabar-tekno/2026/11/hp.webp 1600w"')
    expect(html).toContain('sizes="(min-width: 45rem) 44rem, 100vw"')
    expect(await render(SmartImage, { image })).toContain('sizes="100vw"')
    const plain = await render(SmartImage, { image: { ...image, srcset: null } })
    expect(plain).not.toContain('srcset')
    expect(plain).not.toContain('sizes')
  })
})

describe('slot iklan (AdSense)', () => {
  const ads = { provider: 'adsense' as const, client: 'ca-pub-1234567890123456', slots: { 'in-article': '1111111111', 'home-feed': '2222222222' } }
  const inLayout = async (view: 'article' | 'home', withAds: boolean) => {
    const View = await load(base.views[view])
    const vm = view === 'article' ? views.article : homeWithSections
    return render(await load(base.layout), { chrome: { ...chrome, ads: withAds ? ads : null }, options: baseOptionDefaults }, () => h(View, { vm }))
  }

  it('artikel: unit berlabel "Iklan" dengan ID penerbit dan unit, di tengah isi (setelah langkah), sebelum "Baca juga"', async () => {
    const html = await inLayout('article', true)
    expect(html).toMatch(/<aside class="ad-slot ad-slot--in-article" aria-label="Iklan"><span class="ad-slot__label">Iklan<\/span><ins class="adsbygoogle ad-slot__unit" data-ad-client="ca-pub-1234567890123456" data-ad-slot="1111111111"/)
    const ad = html.indexOf('ad-slot--in-article')
    expect(ad).toBeGreaterThan(html.indexOf('Mungkin ini yang Anda cari'))
    expect(ad).toBeLessThan(html.indexOf('Baca juga'))
  })

  it('beranda: satu unit setelah section kedua; posisi tanpa ID unit (listing) tidak dirender', async () => {
    const html = await inLayout('home', true)
    expect(html.match(/ad-slot--home-feed/g)).toHaveLength(1)
    expect(html.indexOf('ad-slot--home-feed')).toBeGreaterThan(html.indexOf('section--latest-grid'))
    expect(html.indexOf('ad-slot--home-feed')).toBeLessThan(html.indexOf('section--headline-list'))
    const Category = await load(base.views.category)
    const category = await render(await load(base.layout), { chrome: { ...chrome, ads }, options: baseOptionDefaults }, () => h(Category, { vm: views.category }))
    expect(category).toContain('Ulasan perangkat')
    expect(category).not.toContain('ad-slot')
    const listed = await render(await load(base.layout), { chrome: { ...chrome, ads: { ...ads, slots: { listing: '3333333333' } } }, options: baseOptionDefaults }, () => h(Category, { vm: views.category }))
    expect(listed).toContain('data-ad-slot="3333333333"')
  })

  it('tanpa AdSense: tidak ada slot maupun kotak kosong', async () => {
    expect(await inLayout('article', false)).not.toContain('ad-slot')
    expect(await inLayout('home', false)).not.toContain('adsbygoogle')
  })
})

describe('template base: hiasan dan font per site', () => {
  it('opsi ornament template turunan menjadi kelas layout; none dan nilai aneh tanpa kelas', async () => {
    const Layout = await load(base.layout)
    const withTicket = await render(Layout, { chrome, options: { ...baseOptionDefaults, ornament: 'ticket' } })
    expect(withTicket).toContain('<div class="layout layout--ornament-ticket">')
    for (const ornament of ['none', 'x" onclick="y', undefined]) {
      const html = await render(Layout, { chrome, options: { ...baseOptionDefaults, ornament } })
      expect(html).toContain('<div class="layout">')
    }
  })

  it('preload font: isi bobot 400, judul sesuai token weight.heading (bawaan 700)', () => {
    const [heading, body] = fontPreloads({ heading: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans' }, '800')
    expect(heading).toMatch(/plus-jakarta-sans-latin-800-normal/)
    expect(body).toMatch(/plus-jakarta-sans-latin-400-normal/)
    expect(fontPreloads({ heading: 'Lexend', body: 'Inter' })).toEqual([expect.stringMatching(/lexend-latin-700-normal/), expect.stringMatching(/inter-latin-400-normal/)])
    expect(fontPreloads({ heading: 'Merriweather', body: 'Merriweather' }, '700')).toHaveLength(2)
    expect(fontPreloads({ heading: 'Tidak Ada' }, '999')).toEqual([])
  })
})

