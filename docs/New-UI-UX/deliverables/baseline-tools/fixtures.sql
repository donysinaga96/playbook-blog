-- Data tambahan HANYA untuk screenshot baseline di database DEV lokal (M0c):
-- 34 artikel per site (paginasi arsip 30), bertag, dengan tanggal tetap.
-- Jangan dijalankan di produksi. Aman diulang. Test snapshot DB bisa gagal
-- selama data ini terpasang; jalankan test di database yang bersih.
WITH t(site_id, category_id, tag_id, n_off, nama) AS (VALUES
  ('01930000-0000-7000-8000-000000000101'::uuid, '01930000-0000-7000-8000-000000000401'::uuid, '01930000-0000-7000-8000-000000000501'::uuid, 0,   'Catatan gawai'),
  ('01930000-0000-7000-8000-000000000102'::uuid, '01930000-0000-7000-8000-000000000411'::uuid, '01930000-0000-7000-8000-000000000511'::uuid, 100, 'Catatan dapur')
), a AS (
  INSERT INTO articles (id, site_id, category_id, title, slug, excerpt, status, published_at, created_at, updated_at)
  SELECT ('01930000-0000-7000-8000-0000000b' || lpad((n_off + i)::text, 4, '0'))::uuid, site_id, category_id,
         nama || ' nomor ' || i, 'baseline-' || i, 'Ringkasan contoh untuk baseline tampilan.', 'PUBLISHED',
         timestamptz '2026-10-01 00:00:00+00' - make_interval(days => i),
         timestamptz '2026-10-01 00:00:00+00', timestamptz '2026-10-01 00:00:00+00'
  FROM t, generate_series(1, 34) i
  ON CONFLICT DO NOTHING
  RETURNING 1
)
SELECT count(*) AS artikel_baru FROM a;
INSERT INTO article_tags (site_id, article_id, tag_id)
SELECT a.site_id, a.id, CASE a.site_id WHEN '01930000-0000-7000-8000-000000000101' THEN '01930000-0000-7000-8000-000000000501'::uuid ELSE '01930000-0000-7000-8000-000000000511'::uuid END
FROM articles a WHERE a.slug LIKE 'baseline-%'
ON CONFLICT DO NOTHING;
