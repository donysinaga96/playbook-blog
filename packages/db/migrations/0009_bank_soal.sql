-- =====================================================================
-- 0009_bank_soal.sql  -  Bank soal latihan per site (ADR-014).
--
-- Satu baris satu soal pilihan ganda. Jenis tes (set_key) beserta pemandu,
-- ambang batas, dan jumlah soal per sesi ada di konfigurasi site
-- (apps/web/scripts/sites/<kode>/practice.json), bukan di sini.
--
-- Kunci jawaban, tepat salah satu:
--   answer  huruf pilihan yang benar (A..E)
--   scores  nilai 1-5 per pilihan, sejajar options (mis. tes karakteristik)
--
-- Hanya status PUBLISHED yang tampil di halaman publik. Soal impor masuk
-- sebagai DRAFT sampai kunci dan hak pakainya diperiksa.
-- =====================================================================

CREATE TABLE practice_questions (
  id           uuid        PRIMARY KEY DEFAULT uuidv7(),
  site_id      uuid        NOT NULL REFERENCES sites (id) ON DELETE CASCADE,
  set_key      text        NOT NULL,
  ref          text        NOT NULL,              -- pengenal tetap untuk impor ulang
  topic        text        NOT NULL,
  prompt       text        NOT NULL,
  options      jsonb       NOT NULL,              -- array 2..5 teks, urut A..E
  answer       text,
  scores       smallint[],
  hint         text,
  explanation  text,
  source       text,                              -- dasar jawaban, tampil ke pembaca
  origin       text,                              -- asal soal, hanya untuk redaksi
  status       text        NOT NULL DEFAULT 'DRAFT',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT practice_questions_set_key_format CHECK (set_key ~ '^[a-z0-9-]+$' AND length(set_key) <= 40),
  CONSTRAINT practice_questions_ref_format     CHECK (ref ~ '^[a-z0-9-]+$' AND length(ref) <= 80),
  CONSTRAINT practice_questions_topic_length   CHECK (length(btrim(topic)) BETWEEN 1 AND 120),
  CONSTRAINT practice_questions_prompt_length  CHECK (length(btrim(prompt)) BETWEEN 1 AND 3000),
  CONSTRAINT practice_questions_options_valid
             CHECK (CASE WHEN jsonb_typeof(options) = 'array'
                         THEN jsonb_array_length(options) BETWEEN 2 AND 5 ELSE false END),
  CONSTRAINT practice_questions_one_key        CHECK (num_nonnulls(answer, scores) = 1),
  CONSTRAINT practice_questions_answer_valid
             CHECK (answer IS NULL OR (answer ~ '^[A-E]$' AND ascii(answer) - ascii('A') < jsonb_array_length(options))),
  CONSTRAINT practice_questions_scores_valid
             CHECK (scores IS NULL OR (cardinality(scores) = jsonb_array_length(options)
                    AND 1 <= ALL (scores) AND 5 >= ALL (scores))),
  CONSTRAINT practice_questions_status_valid   CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))
);

CREATE UNIQUE INDEX uq_practice_questions_ref ON practice_questions (site_id, ref);
-- Pengambilan soal acak per jenis tes hanya menyentuh soal yang tampil.
CREATE INDEX idx_practice_questions_published ON practice_questions (site_id, set_key)
  WHERE status = 'PUBLISHED';

CREATE TRIGGER trg_practice_questions_updated_at BEFORE UPDATE ON practice_questions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
