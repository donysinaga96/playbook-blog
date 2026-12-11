-- M5 redesign: susunan beranda BeritaKonoha untuk template civic, disiapkan
-- sebagai berkas. TIDAK dijalankan dari laptop dan tidak otomatis: pemilik atau
-- Orkestrator menjalankannya di VPS pada M10 langkah (5), sebelum baris civic
-- diaktifkan. Isi layout sama dengan beranda-civic.layout.json (dijaga test).
--
-- Efek: membuat atau memperbarui baris site_themes `civic` yang TIDAK aktif
-- (is_active tidak disentuh; baris `news` yang aktif tidak diubah). Token
-- dibiarkan kosong (civic memakai token bawaannya); opsi copy.* berisi dek dan
-- penafian. Layout halaman lain pada baris civic dipertahankan.
--
-- Bawaan = uji coba: transaksi dibatalkan (ROLLBACK) dan hasilnya dicetak.
-- Terapkan sungguhan dengan -v apply=1:
--   /srv/blog/bin/tools psql -v ON_ERROR_STOP=1 -v apply=1 -f - < beranda-civic.sql
-- Cadangan sebelum menerapkan (rollback = aktifkan lagi baris news, atau hapus baris civic):
--   SELECT layouts FROM site_themes t JOIN sites s ON s.id = t.site_id
--   WHERE s.code = 'beritakonoha' AND t.template_key = 'civic';
\pset pager off
\if :{?site}
\else
  \set site beritakonoha
\endif
\if :{?apply}
\else
  \set apply 0
\endif

BEGIN;

INSERT INTO site_themes (site_id, template_key, template_version, tokens, options, layouts, is_active)
SELECT s.id, 'civic', '1.0.0', '{}'::jsonb,
       '{"copy": {"disclaimer": "BeritaKonoha bukan situs pemerintah.", "homeDek": "Urusan warga, dijelaskan sampai tuntas.", "editorialHref": "/p/pedoman-media-siber"}}'::jsonb,
       jsonb_build_object('home', $layout$[{"type": "search-box", "props": {"title": "Mau mengurus apa hari ini?"}}, {"type": "hero", "props": {"source": "featured", "limit": 1}}, {"type": "guide-list", "props": {"title": "Panduan pilihan redaksi", "tagSlug": "urusan-populer", "limit": 5}}, {"type": "practice-callout", "props": {"title": "Latihan soal CPNS", "categorySlug": "cpns"}}, {"type": "latest-grid", "props": {"title": "Terbaru", "limit": 6}}, {"type": "category-strip", "props": {"title": "Bantuan sosial", "categorySlug": "bantuan-sosial", "limit": 4}}, {"type": "category-strip", "props": {"title": "Berita", "categorySlug": "berita", "limit": 5}}]$layout$::jsonb),
       false
FROM sites s
WHERE s.code = :'site'
ON CONFLICT (site_id, template_key) DO UPDATE
SET layouts = site_themes.layouts || jsonb_build_object('home', EXCLUDED.layouts -> 'home'),
    options = site_themes.options || jsonb_build_object('copy', coalesce(site_themes.options -> 'copy', '{}'::jsonb) || (EXCLUDED.options -> 'copy')),
    updated_at = now();

\echo '== hasil (baris civic dan baris aktif)'
SELECT t.template_key, t.template_version, t.is_active, jsonb_pretty(t.options) AS options, jsonb_pretty(t.layouts -> 'home') AS home
FROM site_themes t JOIN sites s ON s.id = t.site_id
WHERE s.code = :'site'
ORDER BY t.is_active DESC, t.template_key;

\if :apply
  COMMIT;
  \echo 'DITERAPKAN.'
\else
  ROLLBACK;
  \echo 'UJI COBA: dibatalkan. Ulangi dengan -v apply=1 untuk menerapkan.'
\endif
