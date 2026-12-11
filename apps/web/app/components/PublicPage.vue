<!--
  Renderer halaman publik (ADR-007), dipakai pages/[...slug].vue (semua path
  selain /admin) dan pages/admin/preview/[...path].vue (pratinjau tema): wrapper kelas root template
  (.tpl .tpl-<key>), token sebagai CSS variable di <head>, layout template,
  lalu view untuk jenis halaman ini. Semua data datang dari state yang diisi
  di server; tautan berupa <a href> biasa, tanpa navigasi sisi klien.
-->
<script setup lang="ts">
import { fontPreloads, type BaseOptions } from '@framework/template-base'
import { fontPreloadPolicy, getTemplateLayout, getTemplateView, templateRegistry } from '../templates'

const theme = useSiteTheme()
const page = usePageState()

const template = computed(() => templateRegistry.get(theme.value?.templateKey ?? templateRegistry.fallback.key))
const Layout = computed(() => getTemplateLayout(template.value.key))
const View = computed(() => (page.value ? getTemplateView(template.value.key, page.value.vm.view) : null))
const options = computed(() => (theme.value?.options ?? template.value.options.defaults) as BaseOptions)

// Metadata <head> dibangun core (page.seo); di sini hanya dipasang.
const seo = computed(() => page.value?.seo ?? null)
useSeoMeta({
  title: () => seo.value?.title ?? 'Tidak ditemukan',
  description: () => seo.value?.description ?? undefined,
  robots: () => seo.value?.robots ?? undefined,
  ogType: () => seo.value?.og.type,
  ogTitle: () => seo.value?.og.title,
  ogDescription: () => seo.value?.og.description ?? undefined,
  ogUrl: () => seo.value?.og.url ?? undefined,
  ogSiteName: () => seo.value?.og.siteName,
  ogLocale: () => seo.value?.og.locale,
  ogImage: () => seo.value?.og.image
    ? { url: seo.value.og.image.url, alt: seo.value.og.image.alt, width: seo.value.og.image.width ?? undefined, height: seo.value.og.image.height ?? undefined }
    : undefined,
  twitterCard: () => (seo.value?.og.image ? 'summary_large_image' : 'summary'),
  articlePublishedTime: () => seo.value?.article?.publishedTime,
  articleModifiedTime: () => seo.value?.article?.modifiedTime,
  articleSection: () => seo.value?.article?.section,
  articleTag: () => seo.value?.article?.tags,
})

const links = computed(() => {
  const out: (
    | { rel: 'canonical'; href: string }
    | { rel: 'alternate'; type: 'application/rss+xml'; title: string; href: string }
    | { rel: 'icon'; href: string; type?: string; sizes?: string; key?: string }
    | { rel: 'apple-touch-icon'; href: string; sizes: string; key: string }
    | { rel: 'manifest'; href: string; key: string }
    | { rel: 'preload'; as: 'font'; type: 'font/woff2'; href: string; crossorigin: 'anonymous'; key: string }
  )[] = []
  // Font judul dan isi tema aktif (subset latin): teks tampil dengan huruf
  // yang benar sejak awal, tanpa berganti huruf saat font selesai diunduh.
  const tokens = theme.value?.tokens as { font?: { heading?: string; body?: string }; weight?: { heading?: string } } | undefined
  // key dari nama file: di klien URL aset berbentuk absolut, di server relatif;
  // dengan key yang sama tag dari server diganti, bukan ditambah, saat hidrasi.
  const preloadPolicy = fontPreloadPolicy[template.value.key]
  for (const href of fontPreloads(tokens?.font, tokens?.weight?.heading, preloadPolicy?.body, preloadPolicy?.heading)) {
    out.push({ rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: 'anonymous', key: `font-${href.split('/').pop()}` })
  }
  const meta = seo.value
  if (!meta) return out
  if (meta.canonical) out.push({ rel: 'canonical', href: meta.canonical })
  out.push({ rel: 'alternate', type: 'application/rss+xml', title: meta.og.siteName, href: meta.feedUrl })
  // Ikon merek hanya untuk site ber-brand.json (chrome.brand); site lain tidak berubah.
  const brand = page.value?.chrome.brand
  const hasBrandIcon = Boolean(brand && (brand.faviconSvg || brand.faviconPng.length > 0))
  if (brand) {
    if (brand.faviconSvg) out.push({ rel: 'icon', href: brand.faviconSvg, type: 'image/svg+xml', key: 'brand-icon-svg' })
    for (const icon of brand.faviconPng) out.push({ rel: 'icon', href: icon.href, type: icon.type, sizes: `${icon.width}x${icon.height}`, key: `brand-icon-${icon.width}` })
    if (brand.appleTouch) out.push({ rel: 'apple-touch-icon', href: brand.appleTouch.href, sizes: `${brand.appleTouch.width}x${brand.appleTouch.height}`, key: 'brand-apple-touch' })
    if (brand.manifestHref) out.push({ rel: 'manifest', href: brand.manifestHref, key: 'brand-manifest' })
  }
  if (!hasBrandIcon && meta.favicon) out.push({ rel: 'icon', href: meta.favicon })
  return out
})

// Pratinjau tema di admin: tautan dan form dimatikan agar iframe tidak
// berpindah ke alamat site di host admin; halaman dipilih dari panel pratinjau.
const preview = useThemePreview()
// JSON-LD dari core (artikel: judul, penulis, citation dari referensi), ditambah
// server untuk site ber-brand (utils/site-structured-data.ts). '<' di-escape
// agar teks konten (mis. judul referensi berisi tag penutup script) tidak bisa menutup tag.
const jsonLd = computed(() => (seo.value?.jsonLd ? JSON.stringify(seo.value.jsonLd).replace(/</g, '\\u003c') : null))
// Skrip AdSense sekali per halaman, hanya bila minimal satu slot diisi dan
// bukan pratinjau tema (iklan di iframe admin melanggar kebijakan AdSense).
const adsenseClient = computed(() => {
  const ads = page.value?.chrome.ads
  return ads && Object.values(ads.slots).some(Boolean) && !preview.value ? ads.client : null
})
useHead(() => ({
  htmlAttrs: { lang: page.value?.chrome.site.locale ?? 'id' },
  link: links.value,
  meta: page.value?.chrome.brand?.themeColor ? [{ key: 'theme-color', name: 'theme-color', content: page.value.chrome.brand.themeColor }] : [],
  script: jsonLd.value ? [{ key: 'json-ld', type: 'application/ld+json', textContent: jsonLd.value }] : [],
  style: [
    ...(theme.value ? [{ key: 'theme-tokens', textContent: theme.value.css }] : []),
    ...(preview.value ? [{ key: 'theme-preview', textContent: '.tpl a,.tpl form{pointer-events:none;cursor:default}' }] : []),
  ],
}))
// Google Tag Manager: snippet resmi di <head> dan iframe noscript di awal <body>.
// ID sudah divalidasi skema (GTM-XXXX), jadi aman disisipkan ke kode inline.
// Tidak dimuat di pratinjau tema (iframe admin) agar tidak mengotori data.
const gtmId = computed(() => (!preview.value ? page.value?.chrome.analytics?.googleTagManagerId ?? null : null))
useHead(() => ({
  script: gtmId.value
    ? [{
        key: 'gtm',
        textContent: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId.value}');`,
      }]
    : [],
  noscript: gtmId.value
    ? [{ key: 'gtm-noscript', tagPosition: 'bodyOpen', innerHTML: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId.value}" height="0" width="0" style="display:none;visibility:hidden"></iframe>` }]
    : [],
}))
useHead(() => ({
  script: adsenseClient.value
    ? [{
        key: 'adsense',
        async: true,
        crossorigin: 'anonymous',
        src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient.value)}`,
      }]
    : [],
}))
</script>

<template>
  <div
    v-if="page"
    class="tpl"
    :class="theme?.rootClass"
  >
    <component
      :is="Layout"
      :chrome="page.chrome"
      :options="options"
    >
      <component
        :is="View"
        :vm="page.vm"
      />
    </component>
  </div>
  <p v-else>
    Tidak ditemukan.
  </p>
</template>
