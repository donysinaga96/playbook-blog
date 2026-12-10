---
name: redesign-ui-ux
description: Orkestrasi multi-agent untuk redesign total UI/UX dan maskot resmi BeritaKonoha.id di branch feat/new-ui-ux-redesign. Menjalankan Fase 1 (Discovery, Proposal Independen, dan Saling Review antar-agent Opus hingga Final Design + Hard Gate persetujuan pemilik) dan Fase 2 (Implementasi per milestone HANYA lewat Sonnet medium + QA Sonnet medium + Audit Visual Opus). Pakai skill ini saat pemilik meminta menjalankan redesign UI/UX, fase desain/review maskot, atau melanjutkan implementasi redesign BeritaKonoha.
---

# Redesign UI/UX & Maskot BeritaKonoha.id — Multi-Agent Orchestrator

Skill ini mengorkestrasi pemecahan `docs/New-UI-UX/master-prompt.md` menggunakan **6 subagent spesialis** di `.claude/agents/redesign-*.md` dengan panduan lengkap pada `docs/New-UI-UX/00-ORCHESTRATOR.md`.

## Sumber Kebenaran (Baca Sebelum Mulai)

1. `docs/New-UI-UX/00-ORCHESTRATOR.md` — Protokol lengkap Tahap 1–8 dan aturan Hard Gate.
2. `docs/New-UI-UX/master-prompt.md` — Persyaratan menyeluruh produk, brand, maskot, UX, desain, SEO, dan DoD.
3. `docs/New-UI-UX/agents/01-*.md` s.d. `06-*.md` — Spesifikasi detail tiap subagent.

## Roster Subagent (JANGAN timpa `model` atau `effort`!)

| Subagent | Model / Effort | Peran | Boleh Edit Kode? |
|---|---|---|---|
| `redesign-ux-architect` | **Opus / high** | Discovery codebase, UX/IA, SEO, A11y & Mobile-First spec | Tidak |
| `redesign-creative-director` | **Opus / high** | Art direction anti-AI-slop, Design System, Layout & Motion | Tidak |
| `redesign-mascot-brand` | **Opus / high** | Maskot Hokage 100% orisinal = Ikon Web (16px–512px) + Social Media Kit + 10 ekspresi | Tidak |
| `redesign-design-critic` | **Opus / high** | Kritik adversarial independen, 12-point scorecard, hak VETO | Tidak |
| `redesign-frontend-engineer` | **Sonnet / medium** | Feasibility check (Tahap 5 read-only) & **satu-satunya** pelaksana kode (Tahap 6 & 8) | **Hanya setelah Hard Gate lulus** |
| `redesign-qa-verifier` | **Sonnet / medium** | Baseline screenshot (Tahap 1) & verifikasi nyata browser/test/a11y (Tahap 7 & 8) | Tidak |

## Aturan Besi

1. **Branch Kerja:** Pastikan aktif di branch `feat/new-ui-ux-redesign` (bukan `main`).
2. **HARD GATE Desain:**
   - **DILARANG** masuk Tahap 6 atau memodifikasi file di `apps/`, `packages/`, `templates/`, atau `design-system/` sebelum:
     1. Semua proposal (UX/IA, Visual/Motion, Maskot & Web Icon) telah melalui saling review antar-agent Opus (`Tahap 4`).
     2. `redesign-design-critic` (Opus) memberi status **`APPROVED`** di `docs/New-UI-UX/deliverables/04-critic-signoff.md`.
     3. `docs/New-UI-UX/deliverables/FINAL-DESIGN-SPEC.md` dan `IMPLEMENTATION-ROADMAP.md` (hasil cek kelayakan read-only Sonnet) sudah selesai.
     4. **Pemilik proyek memberi persetujuan eksplisit** atas Final Design dan konsep maskot yang dipilih.
3. **Disiplin Model:**
   - Saling review & desain final = **Opus** (`redesign-ux-architect`, `redesign-creative-director`, `redesign-mascot-brand`, `redesign-design-critic`, plus sesi orkestrator ini).
   - Implementasi kode = **Hanya Sonnet (`medium`)** lewat `redesign-frontend-engineer`. Jangan menulis kode produksi langsung dari sesi Opus orkestrator!
4. **Fokus Maskot:** Pastikan maskot yang dirancang dalam Tahap 1–5 secara eksplisit menjawab permintaan pemilik: **interaktif, memorable, iconic, menjadi ikon resmi website (16px–512px), dan siap dipakai sebagai wajah di sosial media apa saja**.

## Ringkasan Alur Singkat

- **Fase 1 (Tahap 1–5 — Opus):**
  1. Cek alat/browser tersedia → `deliverables/00-capabilities.md`.
  2. Tahap 1 paralel: `redesign-ux-architect` (`DISCOVERY`) + `redesign-mascot-brand` (`AUDIT`) + `redesign-qa-verifier` (`BASELINE`).
  3. Tahap 2–3 paralel (independen): `redesign-ux-architect` (`PROPOSAL`) + `redesign-creative-director` (`PROPOSAL`) + `redesign-mascot-brand` (`PROPOSAL`).
  4. Tahap 4 (Opus saling review): `redesign-design-critic` Ronde 1 → saling review & revisi paralel 3 desainer → arbitrase Orkestrator → `redesign-design-critic` Ronde 2 (`APPROVED`).
  5. Tahap 5: Orkestrator tulis `FINAL-DESIGN-SPEC.md` → `redesign-frontend-engineer` (`FEASIBILITY_CHECK`, read-only) tulis `IMPLEMENTATION-ROADMAP.md` → **BERHENTI DI HARD GATE & MINTA PERSETUJUAN PEMILIK**.
- **Fase 2 (Tahap 6–8 — HANYA setelah pemilik menyetujui):**
  6. Tahap 6: Eksekusi milestone satu per satu lewat `redesign-frontend-engineer` (Sonnet `medium`), dengan test/typecheck + commit per milestone.
  7. Tahap 7: `redesign-qa-verifier` (Sonnet `medium`, mode `VERIFY`) → `redesign-design-critic` (Opus, mode `LIVE_AUDIT` terhadap screenshot nyata).
  8. Tahap 8: Loop perbaikan lewat `redesign-frontend-engineer` (Sonnet `medium`) → re-verify QA + Critic → tulis `FINAL-REPORT.md` & sinkronkan `design-system/berita-konoha/MASTER.md`.
