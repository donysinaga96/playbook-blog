# BeritaKonoha.id — Multi-Agent Redesign Playbook (Claude Code)

Dokumen ini memecah [master-prompt.md](master-prompt.md) menjadi arsitektur **7 peran (1 Orkestrator + 6 Subagent Spesialis)** yang siap dieksekusi oleh **Claude Code** di branch `feat/new-ui-ux-redesign`.

---

## Visi Pemilik Proyek (North Star)

1. **Interaktif, Memorable, dan Iconic** — Bukan sekadar *facelift* datar dan bukan pula template generik buatan AI. BeritaKonoha harus dikenali bahkan sebelum pengunjung melihat logonya, sambil tetap menjaga kredibilitas informasi layanan publik Indonesia (Bansos, PNS/CPNS, dokumen kependudukan, berita).
2. **Maskot = Ikon Web & Wajah Lintas Sosial Media** — Maskot resmi (karakter perempuan arketipe *Hokage*, terinspirasi kepribadian pemimpin kuat/cerdas/dewasa/peduli/jenaka seperti Tsunade — **100% orisinal, nol kemiripan visual berhak cipta**) menjadi:
   - **Ikon resmi website** (favicon 16/32px, app icon 192/512px, emblem header, avatar OG/profil).
   - **Wajah lintas platform sosial media** (Instagram, Threads, X, TikTok, YouTube, WhatsApp Channel, ilustrasi artikel, kampanye edukasi).
   - **Evolusi alami** dari 4 pemandu ninja chibi 3D yang sudah ada di Latihan CPNS (`Kak Bima`, `Prof. Sena`, `Mas Tegar`, `Mbak Rani` di `templates/base/src/components/practice/guides/`).
3. **Hard Gate Sebelum Implementasi** — **TIDAK BOLEH ADA SATU BARIS KODE PRODUKSI PUN YANG DIUBAH** sebelum fase desain, saling review antar-agent Opus, dan persetujuan **Final Design** selesai.
4. **Disiplin Model & Effort (Wajib)**
   - **Fase Desain, Riset, Maskot, & Cross-Review**: **Opus (`high`)** — agar desain, maskot, dan kritik saling menantang pada kualitas studio desain.
   - **Fase Implementasi & Verifikasi Teknis**: **Hanya Sonnet (`medium`)** — hemat token, disiplin mengikuti spesifikasi final yang sudah terkunci.

---

## Mengapa 7 Peran (1 Orkestrator + 6 Subagent)?

`master-prompt.md` menyebut 9 peran (A–I). Untuk eksekusi Claude Code yang tajam tanpa *handoff bloat* atau kontradiksi antar-dokumen, 9 peran itu dikonsolidasikan menjadi **1 Orkestrator + 6 Subagent** tanpa menghilangkan satu tanggung jawab pun:

| # | Subagent (`.claude/agents/`) | Cakupan dari Master Prompt | Model / Effort | Fase Aktif | Izin Edit Kode |
|---|---|---|---|---|---|
| 0 | **Orkestrator** (Sesi utama Claude / skill `redesign-ui-ux`) | Agent A — Lead Product Designer / Orchestrator | **Opus** (`high`) | Tahap 1–8 | Tidak menulis kode UI sendiri; mengorkestrasi & mengunci keputusan |
| 1 | `redesign-ux-architect` | Agent B (UI/UX Researcher) + IA + Agent G (A11y & Mobile-First spec) | **Opus** (`high`) | Tahap 1–4, 7 | Read-only pada kode; hanya menulis dokumen di `docs/New-UI-UX/deliverables/` |
| 2 | `redesign-creative-director` | Agent C (Creative Director / Visual) + Agent E (Interaction & Motion) | **Opus** (`high`) | Tahap 2–4, 7 | Read-only pada kode; hanya menulis dokumen di `docs/New-UI-UX/deliverables/` |
| 3 | `redesign-mascot-brand` | Agent D (Brand & Mascot Designer — Web Icon & Social Media Kit) | **Opus** (`high`) | Tahap 1–4, 7 | Read-only pada kode; hanya menulis dokumen di `docs/New-UI-UX/deliverables/` |
| 4 | `redesign-design-critic` | Agent H (Independent Adversarial Design Critic — pemegang hak VETO) | **Opus** (`high`) | Tahap 4, 7 | Read-only pada kode; hanya menulis laporan kritik |
| 5 | `redesign-frontend-engineer` | Agent F (Frontend Architect & Implementation Engineer) | **Sonnet** (`medium`) | Tahap 5 (cek teknis read-only), **Tahap 6 & 8** | **Satu-satunya** agent yang menulis kode implementasi setelah Gate lulus |
| 6 | `redesign-qa-verifier` | Agent I (QA & Visual Verification) + Agent G (verifikasi A11y/Responsive runtime) | **Sonnet** (`medium`) | Tahap 1 (baseline screenshot), **Tahap 7 & 8** | Read-only pada kode produksi; menjalankan dev server, test, browser check & screenshot |

> **Alasan konsolidasi:**
> - **UX Research + IA + A11y/Mobile-First** disatukan di `redesign-ux-architect` karena 80%+ pembaca BeritaKonoha memakai HP Android kelas menengah; hierarki konten, navigasi, SEO, dan aksesibilitas tidak boleh dirancang terpisah.
> - **Visual Design + Interaction/Motion** disatukan di `redesign-creative-director` agar animasi menyatu sejak awal sebagai bagian dari *art direction* (bukan tempelan setelah layout selesai).
> - **Brand & Mascot** tetap **100% terpisah** di `redesign-mascot-brand` karena maskot adalah inti identitas, ikon web, dan aset sosial media jangka panjang.
> - **Design Critic** tetap **100% independen** di `redesign-design-critic` dengan konteks bersih dan hak VETO agar tidak terjadi bias konfirmasi (*groupthink*).

---

## Alur Tahap & Hard Gate

```text
FASE 1 — DISCOVERY, DESAIN & SALING REVIEW (OPUS)
  Tahap 1: Project Discovery & Baseline Audit
           (ux-architect + mascot-brand + qa-verifier baseline screenshot)
  Tahap 2: Independent Analysis (paralel, tanpa saling menyontek)
           (ux-architect || creative-director || mascot-brand)
  Tahap 3: Design Proposals (paralel)
           (ux-architect || creative-director || mascot-brand)
  Tahap 4: Cross-Agent Review & Adversarial Criticism (Opus saling review — maks 2–3 ronde)
           (design-critic membedah semua proposal -> antar-agent saling sanggah ->
            revisi -> design-critic sign-off)
  Tahap 5: Final Design Lock & Implementation Roadmap
           (Orkestrator menyusun FINAL-DESIGN-SPEC.md + frontend-engineer Sonnet
            melakukan read-only feasibility check -> IMPLEMENTATION-ROADMAP.md)

  ==================== [ HARD GATE: APPROVAL PEMILIK PROYEK ] ====================
  TIDAK BOLEH MASUK TAHAP 6 SEBELUM:
  1. design-critic (Opus) memberi status APPROVED pada Final Design.
  2. Pemilik proyek menyetujui konsep maskot final (dari 3 konsep), arah visual,
     dan FINAL-DESIGN-SPEC.md secara eksplisit.
  ================================================================================

FASE 2 — IMPLEMENTASI & VERIFIKASI (SONNET MEDIUM + REVIEW OPUS)
  Tahap 6: Milestone Implementation (HANYA redesign-frontend-engineer — Sonnet medium)
  Tahap 7: Independent Verification
           - redesign-qa-verifier (Sonnet medium): browser, 320/360/768/1280px,
             test, a11y, console/network, screenshot before vs after.
           - redesign-design-critic (Opus): audit visual hasil render nyata (12-point checklist).
           - Spot-check konsistensi oleh ux-architect / creative-director / mascot-brand bila perlu.
  Tahap 8: Refinement Loop (Sonnet medium memperbaiki temuan -> QA + Critic verifikasi ulang)
           -> Laporan Final (FINAL-REPORT.md).
```

---

## Struktur File Playbook

- [master-prompt.md](master-prompt.md) — Sumber aturan lengkap (tidak diubah).
- [00-ORCHESTRATOR.md](00-ORCHESTRATOR.md) — Prompt orkestrator untuk sesi utama Claude (Opus).
- [agents/01-ux-architect.md](agents/01-ux-architect.md) — Prompt detail `redesign-ux-architect`.
- [agents/02-creative-director.md](agents/02-creative-director.md) — Prompt detail `redesign-creative-director`.
- [agents/03-mascot-brand.md](agents/03-mascot-brand.md) — Prompt detail `redesign-mascot-brand`.
- [agents/04-design-critic.md](agents/04-design-critic.md) — Prompt detail `redesign-design-critic`.
- [agents/05-frontend-engineer.md](agents/05-frontend-engineer.md) — Prompt detail `redesign-frontend-engineer`.
- [agents/06-qa-verifier.md](agents/06-qa-verifier.md) — Prompt detail `redesign-qa-verifier`.
- `.claude/agents/redesign-*.md` — Definisi subagent native Claude Code (model & effort sudah dikunci di frontmatter).
- `.claude/skills/redesign-ui-ux/SKILL.md` — Skill orkestrator native Claude Code (`/redesign-ui-ux`).
- `docs/New-UI-UX/deliverables/` — Folder keluaran terstruktur yang akan diisi oleh para agent saat berjalan.

---

## Cara Menjalankan di Claude Code

1. Pastikan berada di branch `feat/new-ui-ux-redesign` dan sesi utama Claude Code menggunakan **Opus**.
2. Jalankan **Fase 1 (Desain & Saling Review saja — berhenti di Hard Gate)**:
   ```text
   /redesign-ui-ux Jalankan Fase 1 (Tahap 1 sampai Tahap 5) sesuai docs/New-UI-UX/00-ORCHESTRATOR.md.
   Gunakan subagent Opus untuk discovery, proposal, dan saling review hingga menghasilkan Final Design Package + 3 konsep maskot (yang sekaligus menjadi ikon web & aset sosial media).
   BERHENTI di Hard Gate setelah FINAL-DESIGN-SPEC.md dan IMPLEMENTATION-ROADMAP.md selesai — JANGAN mulai implementasi kode sebelum saya menyetujui desain final dan memilih maskot.
   ```
3. Setelah Anda meninjau `docs/New-UI-UX/deliverables/FINAL-DESIGN-SPEC.md`, memilih/menyetujui maskot final, dan memberi lampu hijau, jalankan **Fase 2 (Implementasi oleh Sonnet Medium)**:
   ```text
   /redesign-ui-ux Final design dan maskot disetujui (catatan: ...).
   Lanjutkan ke Fase 2 (Tahap 6 sampai Tahap 8): jalankan implementasi HANYA lewat subagent redesign-frontend-engineer (Sonnet medium) per milestone, lalu verifikasi oleh redesign-qa-verifier (Sonnet medium) dan audit visual oleh redesign-design-critic (Opus).
   ```
