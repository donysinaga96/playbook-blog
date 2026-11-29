-- =====================================================================
-- 0006_varian_gambar.sql  -  Varian ukuran gambar untuk srcset (U3).
--
-- Saat upload, aplikasi membuat salinan WebP selebar 320/640/960/1600 px
-- (tidak pernah lebih lebar dari aslinya) di samping file asli:
--   <kode-site>/2026/11/<uuid>.jpg  ->  <kode-site>/2026/11/<uuid>.w640.webp
-- Kolom ini mencatat lebar yang benar-benar ada, supaya halaman hanya
-- menyebut file yang ada di srcset. Kosong = belum ada varian (media lama
-- atau hasil AI); halaman memakai file asli, dan varian bisa dibuat
-- belakangan dengan `media:variants`.
-- =====================================================================

ALTER TABLE media
  ADD COLUMN variant_widths smallint[] NOT NULL DEFAULT '{}',
  ADD CONSTRAINT media_variant_widths_valid CHECK (
    cardinality(variant_widths) <= 8
    AND array_position(variant_widths, NULL) IS NULL
    AND 0 < ALL (variant_widths)
    AND (width IS NULL OR width >= ALL (variant_widths))
  );
