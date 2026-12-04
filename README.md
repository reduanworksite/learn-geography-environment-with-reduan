# Learn Geography & Environment with Reduan

**Developer:** Reduan Hossain — National University, Bangladesh · Gurudayal Government College, Kishoreganj · Department of Geography and Environment · Honours 2nd Year · Session 2024–2025 · **Group B only** (Group A excluded)

**Taglines:** EN — *Explore the Earth. Understand the Environment. Achieve Excellence.* · BN — *দেখে শিখি, বুঝে পড়ি, জ্ঞানের পৃথিবী গড়ি।*

## ⚠️ PUBLISH BLOCKED (2026-12-04) — READ FIRST

Reduan approved publishing on 2026-12-04 and the polished prototype builds cleanly,
but the GitHub connector **cannot create the repository**: `create_repository` returned
`403 Resource not accessible by integration`. The Muse GitHub App lacks repository-creation
access for this account, so the repo does NOT exist yet and nothing has been pushed.
**Next step (parent agent): create the repo in the signed-in browser** (account
`reduanworksite`) as `learn-geography-environment-with-reduan` (Public, main), then upload
the files via the browser and enable GitHub Pages (Actions source). Do NOT claim the
site is live until the Pages URL is verified loading.

This is a **Phase 01–07 prototype**, now live as a preview. **Everything labelled PROVISIONAL is provisional.** The full official National University
B.Sc. (Honours) 2nd Year Geography & Environment syllabus PDF has NOT yet been retrieved.
See [SYLLABUS_REPORT.md](./SYLLABUS_REPORT.md) for exactly what is verified vs provisional
and what is still needed (the original official PDF from the user).

## What the prototype contains

- Cinematic Earth intro (~8 s, skippable, Pause/Replay/Reduced-motion, shown once via localStorage)
- Interactive 3D Earth hero (Three.js / React Three Fiber; procedural stylized texture — NOT a satellite image)
- Premium green design system, light + dark mode (system detection, saved locally)
- All 11 subject cards (Bangla + English, verified codes/marks where known, "যাচাই বাকি" otherwise)
- **2 complete sample topics** with Bangla definition/summary/analysis, 2 interactive 2D animations each,
  1 interactive 3D model each, exam questions (5 one-word, 5 MCQ interactive, 3 short, 2 × 10-mark with model-answer structure),
  verified Wikipedia links (or clearly-labelled search links), free reading resources, completion checklist
  - Geomorphology — নদীর ক্ষয়, বহন ও সঞ্চয়
  - Climatology — মৌসুমি বায়ু, আর্দ্রতা, মেঘ ও বৃষ্টিপাত
- Premium dashboard (Bento grid, **real data only** — zeros until study starts, no dummy stats)
- Flexible study planner (7–180 days + custom, editable hours/minutes, rest days, auto phases)
- Circular study timer (Pomodoro, alarm + test alarm + volume, session history in localStorage)
- Rewards demo (XP rules as specified, 9 badges Geo Beginner → Syllabus Champion, confetti + level-up popup)
- Hash routing: Home → Subject → Topic with unique URLs, breadcrumbs, search, prev/next

## What is NOT in the prototype

- The other 110 topics' full lessons, 2D/3D animations, question banks (Phase 08–14)
- Map Laboratory & Drawing Studio (Phase 13)
- Real Google Form / Google Sheet (Phase 17) — the "Submit Study Progress" button is a labelled demo note
- Monthly analytics & certificates (Phase 18)
- GitHub Pages deployment (Phase 23 — after approval)

## Tech

React + TypeScript + Vite + Tailwind CSS v4 + Three.js (@react-three/fiber, drei). Static site, no Firebase, no database — localStorage only for theme/progress/timer/plan.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the production build
```

## Deploy

`base: './'` is set in `vite.config.ts` so the build works under any GitHub Pages sub-path.
`.github/workflows/pages.yml` deploys via GitHub Actions on every push to `main`.

## Attribution & licensing

- Earth visuals: original procedural illustrations drawn in code (no satellite imagery claimed).
- Wikipedia links: CC BY-SA content, linked (not copied) with attribution to the source.
- No pirated books, no invented authors/pages/videos. See SYLLABUS_REPORT.md.
