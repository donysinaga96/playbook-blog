-- =====================================================================
-- 0008_hapus_sumber_n8n.sql  -  Otomasi n8n dibatalkan (6 Des 2026).
--
-- Migration 0007_sumber_n8n.sql (menambah nilai source 'N8N') sudah
-- dihapus dari repo bersama seluruh implementasi n8n, tetapi mungkin sudah
-- dijalankan di sebagian database. File ini mengembalikan constraint ke
-- nilai sebelum 0007, jadi semua database berakhir di schema yang sama:
--   - database yang menjalankan 0007 : nilai 'N8N' dicabut;
--   - database baru (tanpa 0007)     : constraint ditulis ulang, isinya sama.
--
-- Gagal bila masih ada baris source = 'N8N' (pipeline n8n tidak pernah
-- dijalankan sungguhan, jadi seharusnya tidak ada).
-- =====================================================================

ALTER TABLE generated_articles
  DROP CONSTRAINT generated_articles_source_valid,
  ADD CONSTRAINT generated_articles_source_valid
    CHECK (source IN ('AGENT', 'CHAT', 'CLAUDE_CODE'));
