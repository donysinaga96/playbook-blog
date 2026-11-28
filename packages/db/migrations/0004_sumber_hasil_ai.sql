-- =====================================================================
-- 0004_sumber_hasil_ai.sql  -  Asal hasil AI (jalur cadangan tanpa Claude API,
-- docs/usulan-agent-cadangan.md).
--
--   generated_articles.source : AGENT       = ditulis AI agent (role blog_agent)
--                               CHAT        = jawaban Claude Chat ditempel admin
--                               CLAUDE_CODE = jawaban Claude Code ditempel admin
--                                             (atau dari runner, tahap B)
--
-- Role agent TIDAK diberi hak menulis kolom ini (agent_role.sql hanya
-- memberi INSERT/UPDATE kolom isi), jadi hasil agent selalu AGENT.
-- =====================================================================

ALTER TABLE generated_articles
  ADD COLUMN source text NOT NULL DEFAULT 'AGENT',
  ADD CONSTRAINT generated_articles_source_valid CHECK (source IN ('AGENT', 'CHAT', 'CLAUDE_CODE'));

-- Penjaga hasil yang sudah diputuskan: asal hasil juga tidak boleh berubah.
CREATE OR REPLACE FUNCTION generated_articles_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status <> 'READY_TO_PUBLISH' AND (
       NEW.status       IS DISTINCT FROM OLD.status       OR
       NEW.site_id      IS DISTINCT FROM OLD.site_id      OR
       NEW.external_id  IS DISTINCT FROM OLD.external_id  OR
       NEW.source       IS DISTINCT FROM OLD.source       OR
       NEW.payload      IS DISTINCT FROM OLD.payload      OR
       NEW.agent_note   IS DISTINCT FROM OLD.agent_note   OR
       NEW.generated_at IS DISTINCT FROM OLD.generated_at OR
       NEW.review_note  IS DISTINCT FROM OLD.review_note  OR
       NEW.reviewed_at  IS DISTINCT FROM OLD.reviewed_at  OR
       (NEW.reviewed_by IS NOT NULL AND NEW.reviewed_by IS DISTINCT FROM OLD.reviewed_by) OR
       (NEW.article_id  IS NOT NULL AND NEW.article_id  IS DISTINCT FROM OLD.article_id)
     ) THEN
    RAISE EXCEPTION 'hasil AI % sudah diputuskan (%), tidak bisa diubah', OLD.id, OLD.status
      USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END
$$;
