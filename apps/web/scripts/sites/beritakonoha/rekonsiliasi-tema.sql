-- M0e redesign UI/UX: rekonsiliasi konfigurasi tampilan di database produksi
-- dengan agent-spec.json dan practice.json. BACA-SAJA: seluruh query ada di
-- dalam transaksi READ ONLY (tulis apa pun ditolak PostgreSQL).
--
-- Di VPS (salin file ini dulu), simpan keluarannya:
--   /srv/blog/bin/tools psql -v ON_ERROR_STOP=1 -f - < rekonsiliasi-tema.sql > rekonsiliasi.txt
-- Database lain: psql ... -v site=<kode> -f rekonsiliasi-tema.sql
--
-- Yang dibandingkan dengan agent-spec.json:
--   query 1 : site.template.key (news), options.ornament (ticket), site.homeLayout
--   query 2 : menusAndClickableMap (butir header dan footer, urutan, aktif)
--   query 3 : halaman ber-view_key (practice) dan kategori aktif
\pset pager off
\if :{?site}
\else
  \set site beritakonoha
\endif
BEGIN TRANSACTION READ ONLY;

\echo '== 1a. situs: settings'
SELECT code, name, status, jsonb_pretty(settings) AS settings
FROM sites WHERE code = :'site';

\echo '== 1b. site_themes'
SELECT t.template_key, t.template_version, t.is_active, t.updated_at,
       jsonb_pretty(t.tokens) AS tokens, jsonb_pretty(t.options) AS options, jsonb_pretty(t.layouts) AS layouts
FROM site_themes t JOIN sites s ON s.id = t.site_id
WHERE s.code = :'site'
ORDER BY t.is_active DESC, t.template_key;

\echo '== 2. menu dan butirnya'
SELECT m.location, i.sort_order, p.label AS induk, i.label, i.item_type,
       coalesce(i.url, '/category/' || c.slug, '/p/' || g.slug, '/tag/' || tg.slug) AS tujuan, i.is_active
FROM menus m
JOIN sites s ON s.id = m.site_id
LEFT JOIN menu_items i ON i.menu_id = m.id
LEFT JOIN menu_items p ON p.id = i.parent_id
LEFT JOIN categories c ON c.id = i.category_id
LEFT JOIN pages g ON g.id = i.page_id
LEFT JOIN tags tg ON tg.id = i.tag_id
WHERE s.code = :'site'
ORDER BY m.location, p.sort_order NULLS FIRST, i.parent_id NULLS FIRST, i.sort_order;

\echo '== 3a. halaman'
SELECT g.slug, g.title, g.view_key, g.status
FROM pages g JOIN sites s ON s.id = g.site_id
WHERE s.code = :'site'
ORDER BY g.view_key NULLS LAST, g.slug;

\echo '== 3b. kategori'
SELECT c.slug, p.slug AS induk, c.name, c.status, c.sort_order
FROM categories c
JOIN sites s ON s.id = c.site_id
LEFT JOIN categories p ON p.id = c.parent_id
WHERE s.code = :'site'
ORDER BY p.slug NULLS FIRST, c.sort_order, c.slug;

ROLLBACK;
