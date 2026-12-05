-- =====================================================================
-- 0007_sumber_n8n.sql  -  Asal hasil AI dari pipeline otomasi n8n
-- (docs/otomasi-n8n/arsitektur-dan-desain.md).
--
--   generated_articles.source : N8N = ditulis workflow n8n lewat API internal
--                                     /api/internal/agent/* (role aplikasi,
--                                     bukan role agent)
--
-- Nilai lama (AGENT, CHAT, CLAUDE_CODE) tetap diterima: data historis dan
-- rollback aplikasi ke versi sebelumnya tetap aman (ADR-012).
-- =====================================================================

ALTER TABLE generated_articles
  DROP CONSTRAINT generated_articles_source_valid,
  ADD CONSTRAINT generated_articles_source_valid
    CHECK (source IN ('AGENT', 'CHAT', 'CLAUDE_CODE', 'N8N'));
