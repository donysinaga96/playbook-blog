-- =====================================================================
-- 0005_artikel_terkait.sql  -  Pilihan redaksi untuk "Panduan serupa"
-- (design-system/berita-konoha/MASTER.md, komponen 3).
--
-- Halaman artikel menampilkan 1-2 panduan yang mirip tepat setelah
-- paragraf pembuka, sisanya sebagai "Baca juga". Urutan sumbernya:
--   1. Pilihan redaksi di tabel ini (position 1..4, urut tampil).
--   2. Sisanya diisi otomatis oleh aplikasi (tag yang sama, rubrik yang
--      sama, kemiripan judul lewat search_vector), tanpa tabel tambahan.
--
-- Composite FK ke articles (site_id, id) menjamin artikel dan sarannya
-- selalu satu site; artikel yang dihapus ikut terhapus dari daftar ini.
-- Artikel yang belum tampil publik tetap boleh dipilih: aplikasi hanya
-- menampilkan saran yang sudah tampil publik.
-- =====================================================================

CREATE TABLE article_related (
  site_id             uuid     NOT NULL,
  article_id          uuid     NOT NULL,
  related_article_id  uuid     NOT NULL,
  position            smallint NOT NULL,
  PRIMARY KEY (article_id, related_article_id),
  CONSTRAINT article_related_not_self        CHECK (article_id <> related_article_id),
  CONSTRAINT article_related_position_range  CHECK (position BETWEEN 1 AND 4),
  CONSTRAINT uq_article_related_position     UNIQUE (article_id, position),
  CONSTRAINT fk_article_related_article_same_site FOREIGN KEY (site_id, article_id)
             REFERENCES articles (site_id, id) ON DELETE CASCADE,
  CONSTRAINT fk_article_related_target_same_site  FOREIGN KEY (site_id, related_article_id)
             REFERENCES articles (site_id, id) ON DELETE CASCADE
);

-- FK ke artikel tujuan: hapus artikel tanpa memindai seluruh tabel.
CREATE INDEX idx_article_related_target ON article_related (site_id, related_article_id);
