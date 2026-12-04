# PROGRESS — Learn Geography & Environment with Reduan (Prototype, Phases 01–07)

**Updated:** 2026-12-04 · **Status:** ✅ LIVE on GitHub Pages — https://reduanworksite.github.io/learn-geography-environment-with-reduan/ · SaaS motion update (2026-12-04) pushed (commit 5e81e95) and deploy verified — live HTML serves the new motion build (bundle index-Bz2v7lsa.js, 200). **2026-12-04 (local, not pushed yet): all 112 lessons + 112 interactive 3D models complete** — 3D model library (28 kinds) in `src/components/Models3D.tsx`, per-topic mapping in `src/data/topicModels.ts`, 110 new lessons merged into `src/data/lessons.ts`; `npm run build` passes. Phases 08, 09–10, 14 done; 11–13, 15–20 pending.

## Per-subject checklist (11 subjects, 112 provisional topics)

| # | Subject | Topics (prov.) | Lessons done | 2D anims | 3D models | Authors/books verified | Wikipedia verified | Videos verified | Free resources | Question bank |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Geomorphology (8223251) | 11 | 11/11 | 22/22 | 11/11 | Names only (3) | 2 EN articles | 0 | Partial | 11/11 |
| 2 | Climatology (8223253) | 8 | 8/8 | 16/16 | 8/8 | 0 | 4 EN articles | 0 | Partial | 8/8 |
| 3 | Economic Geography (8223255) | 8 | 8/8 | 16/16 | 8/8 | 0 | 0 | 0 | 0 | 8/8 |
| 4 | Practical Geography II (8223256) | 13 | 13/13 | 26/26 | 13/13 | 0 | 0 | 0 | 0 | 13/13 |
| 5 | Sociology of Bangladesh | 10 | 10/10 | 20/20 | 10/10 | 0 | 0 | 0 | 0 | 10/10 |
| 6 | Political Org. & Systems UK/USA | 13 | 13/13 | 26/26 | 13/13 | 0 | 0 | 0 | 0 | 13/13 |
| 7 | Economy of Bangladesh | 11 | 11/11 | 22/22 | 11/11 | 0 | 0 | 0 | 0 | 11/11 |
| 8 | Functional English (8221171) | 16 | 16/16 | 32/32 | 16/16 | 0 | 0 | 0 | 0 | 16/16 |
| 9 | Applied ICT (8226601) | 10 | 10/10 | 20/20 | 10/10 | 0 | 0 | 0 | 0 | 10/10 |
| 10 | ICT Practical (8226602) | 6 | 6/6 | 12/12 | 6/6 | 0 | 0 | 0 | 0 | 6/6 |
| 11 | Viva-voce (8223258) | 6 | 6/6 | 12/12 | 6/6 | 0 | 0 | 0 | 0 | 6/6 |
| **Total** | | **112** | **112/112** | **224/224** | **112/112** | **3 names** | **6** | **0** | **Partial** | **112/112** |

## Prototype features — done ✅

- [x] Cinematic intro (stages, Skip/Pause/Replay/Reduced-motion, once-per-visitor)
- [x] 3D Earth hero + green design system + light/dark mode
- [x] 11 subject cards, search, breadcrumbs, hash routing, prev/next
- [x] 2 complete sample topics (see README)
- [x] Dashboard (real data only), planner, timer, rewards demo
- [x] **3D models 112/112 (2026-12-04, local):** reusable model library of 28 kinds in `src/components/Models3D.tsx` (globe, layers, cycle, steps, pyramid, bars, flow, tree, compare, timeline, rings, hexgrid, terrain, volcano, watercycle, pressure, cyclone, rock, survey, projection, building, book, screen, network, shield, cards + river/monsoon); every topic mapped in `src/data/topicModels.ts`; TopicPage fallback replaced the dead-end box with a real model page.
- [x] **Written lessons 112/112 (2026-12-04, local):** 110 new lessons merged into `src/data/lessons.ts` (`lessons-sub01-sub02.ts`, `lessons-sub03-sub04.ts`, `lessons-sub05-sub06.ts`, `lessons-sub07-sub08.ts`, `lessons-sub09-sub11.ts`); each has objectives, definition, summary, analysis, examples, key terms, misconceptions, 2 × 2D animations, 3D model, full question bank. All references marked যাচাই বাকি; no invented statistics/dates/editions/video links.
- [x] `npm run build` passes (see build note below) — bundle grew to ~3.34 MB JS / 641 KB gzip (content volume); code-splitting is a Phase 19–20 optimization.

## Remaining / blocked

- [ ] **BLOCKER:** Original official NU 2nd-year PDF from the user — needed to verify all 112 topics, Group-B codes/marks, book editions/chapters/pages.
- [ ] Phase 11: video + Wikipedia verification per topic
- [ ] Phase 12: free-resource links per topic
- [ ] Phase 13: Map Laboratory + Drawing Studio
- [ ] Phase 15–16: planner/timer/rewards polish (core done in prototype)
- [ ] Phase 17: real Google Form + Sheet
- [ ] Phase 18: monthly analytics + certificates
- [ ] Phase 19–20: mobile optimization + full testing
- [x] **Header fix (2026-12-04):** sticky header made fully opaque (`.header-solid`) — scrolled content no longer shows through it; verified in live visual check, fix pushed to main.

## Honest limitations of this prototype

- Earth texture/boundaries are stylized procedural art, not survey data.
- Bangla Wikipedia links are labelled search links (exact articles unverified).
- No video links (none verified yet).
- Google Forms tracking is a demo note only — nothing is submitted anywhere.
- Dashboard shows zeros because no study has happened — by design, not a bug.
- All 110 new lessons (2026-12-04): every reference is marked যাচাই বাকি (Wikipedia URLs only, none live-verified in this pass); bar-chart heights in 3D models are illustrative/relative only, never statistics; no invented statistics, dates, book editions, page numbers, or video links.
