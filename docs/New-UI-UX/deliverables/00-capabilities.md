# 00 — Inspeksi Kapabilitas Sesi (Tahap 1)

Tanggal: 2026-12-11 · Branch: `feat/new-ui-ux-redesign` · Orkestrator: Opus 5.5

Dokumen ini mencatat alat yang **benar-benar tersedia** di sesi ini. Agent tidak boleh mengklaim memakai alat di luar daftar ini.

## Runtime & build
| Alat | Status | Catatan |
|---|---|---|
| Node.js | v24.20.0 (nvm) | |
| pnpm / npx | tersedia | monorepo `pnpm` |
| Nuxt | 4.6.4 (`apps/web`) | skrip `dev`, `build`, `typecheck`, `smoke`, `gate`, `browser-check` |
| Vitest | tersedia (`node_modules/.bin/vitest`) | |
| sharp | 0.35.5 (dependency `apps/web`) | dapat dipakai Orkestrator/Engineer untuk merender SVG → PNG (favicon/app icon) |
| cairosvg / rsvg / inkscape / ImageMagick | **tidak tersedia** | pakai `sharp` |

## Browser automation
| Alat | Status | Catatan |
|---|---|---|
| Playwright (paket) | tersedia (`node_modules/.bin/playwright`) | Chromium 1148 & 1255 ada di `~/.cache/ms-playwright` |
| `apps/web/scripts/browser-check.mjs` | tersedia | keluaran contoh di `apps/web/.browser-check/` (desktop + ponsel) |
| Playwright MCP | tersedia **hanya untuk sesi Orkestrator** | subagent QA memakai Playwright via Bash |
| Chrome DevTools MCP | tidak tersedia | |

## Desain & aset visual
| Alat | Status | Catatan |
|---|---|---|
| Figma MCP (`generate_image`, `use_figma`, dsb.) | tersedia **hanya untuk sesi Orkestrator** | tidak dipakai di Fase 1 untuk maskot (risiko kemiripan IP dari model gambar; konsep maskot diwujudkan sebagai SVG vektor tulisan tangan agent) |
| Skill `frontend-design`, `impeccable`, `ui-ux-pro-max` | tersedia untuk Orkestrator | |
| WebSearch / WebFetch | tersedia untuk `ux-architect`, `creative-director`, `mascot-brand` | `design-critic` sengaja tanpa web (konteks bersih) |

## Hak alat per subagent (frontmatter `.claude/agents/redesign-*.md`)
| Subagent | Model / effort | Tools |
|---|---|---|
| redesign-ux-architect | opus / high | Read, Write, Edit, Glob, Grep, WebSearch, WebFetch |
| redesign-creative-director | opus / high | Read, Write, Edit, Glob, Grep, WebSearch, WebFetch |
| redesign-mascot-brand | opus / high | Read, Write, Edit, Glob, Grep, WebSearch, WebFetch — **tanpa Bash**: dapat menulis file SVG konsep, tetapi tidak dapat merender PNG |
| redesign-design-critic | opus / high | Read, Write, Edit, Glob, Grep |
| redesign-frontend-engineer | sonnet / medium | Read, Write, Edit, Glob, Grep, Bash |
| redesign-qa-verifier | sonnet / medium | Read, Write, Edit, Glob, Grep, Bash |

## Konsekuensi untuk Fase 1
1. Konsep maskot & ikon diwujudkan sebagai **SVG vektor** di `deliverables/mascot/` (ditulis `mascot-brand`). Orkestrator merender pratinjau PNG 16/32/64/180/512 dengan `sharp` agar uji skala ikon bisa dilihat nyata, bukan hanya diklaim.
2. Baseline screenshot diambil `qa-verifier` via Playwright (Bash). Jika dev server butuh DB/env yang tidak tersedia, laporkan apa adanya.
3. Selama Tahap 1–5 tidak ada perubahan di `apps/`, `packages/`, `templates/`, `design-system/`.
