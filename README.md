# ERENZA — interactive engineering portfolio

Personal portfolio of **Erenza**, an AI & Big Data undergraduate at Soonchunhyang University.
It is built around an interactive character that turns to look at your cursor, a workspace of project
folders that open into in-depth case studies, and a small deterministic portfolio guide — in
**English, Bahasa Indonesia and 한국어**.

## Highlights

- **Interactive character** — a 243-frame motion graph rendered on `<canvas>`, driven by the pointer,
  with touch support and a static fallback for reduced motion and low-power devices.
- **Project workspace** — folders open into windows with deep links (`/[locale]/projects/[slug]`),
  scroll locking, focus management and a persistent table of contents.
- **Engineering case studies** — architecture diagrams laid out with ELK (interactive, zoomable),
  annotated and magnified screenshots, pipelines, model comparisons and decision records.
- **Three languages** — locale routes, a language switcher that keeps your place, and a parity check
  that fails the build if a translation is missing or a number differs between languages.
- **Portfolio guide** — "Mini Erenza" answers a fixed set of questions from the site's own content;
  no AI service, no network requests.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · next-intl · ELK.js (server-side
diagram layout) · Shiki · Playwright · Python (Pillow, NumPy, SciPy, PyMuPDF) for asset processing.

## Getting started

```bash
npm install
npm run dev            # http://localhost:3000  → redirects to /en
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Translation parity check, then production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run i18n:check` | Missing / stale / inconsistent translations |
| `npm run i18n:extract` | Refresh the English text snapshot after editing content |
| `npx playwright test` | End-to-end tests (Chromium, Firefox, WebKit, iPhone 13, Pixel 7) |

Environment variables are optional and documented in [`.env.example`](.env.example).
Deployment: see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Project structure

```
content/          typed portfolio content (English) + i18n/{en,id,ko} translation files
messages/         interface strings per language
src/app/[locale]/ pages, project routes and the intercepted project window
src/components/   hero, character, projects, case-study components, guide, sections
src/lib/          character motion graph, diagram layout, i18n helpers
public/character/ optimized character frames;  public/assets/ optimized images
scripts/          frame extraction/matting, asset and translation tooling
tests/            Playwright end-to-end tests
docs/             authoring and deployment guides
```

Editing content, adding projects and translating: [docs/AUTHORING.md](docs/AUTHORING.md).

## How the interactive character works

A cursor-reactive character for the AI-engineering portfolio. It's built from the
243 frames of the original character video (1344×768, 24 fps, 10.125 s). The video
is never autoplayed. Each frame is drawn on a `<canvas>` according to where the
pointer is relative to the character's eyes.

```bash
npm install
npm run dev          # http://localhost:3000  (press D or add ?debug for the debug panel)
npm run build && npm start
npx playwright test  # Chromium, Firefox, WebKit, iPhone 13, Pixel 7
```

### Phase 1: asset pipeline (`scripts/`)

`python3 scripts/process_frames.py --video path/to/character-video.mp4 --out public/character`
(needs `ffmpeg`, `cwebp`, and `pip install -r scripts/requirements.txt`). The source video is only read.

1. **Extract:** FFmpeg decodes all 243 frames losslessly to RGB.
2. **Matte** (`scripts/matte.py`). The background is pure black (0–2), but the hair and blazer are black too:
   * Background = dark pixels **connected to the top/left/right border** (not the bottom edge, which cuts through the blazer).
     Dark areas enclosed by the character stay opaque.
   * A morphological opening stops the key leaking into thin dark gaps between hair strands.
   * Soft edges solve `C = α·F` (known black background). `F` is estimated from nearby opaque pixels, and edge colours
     are un-premultiplied, so there's no dark fringe on light pages and no halo on dark ones.
   * Checked on the output: 0 detached specks, ~0 interior holes, and an alpha band that stays stable between frames
     (≈22 px/frame change in the static body).
3. **Crop + export:** x 336–1008 (the character spans 362–984), giving 672×768 transparent WebP (`lg`, 6.5 MB total)
   and 336×384 (`sm`, 3.0 MB).
4. **Pose estimation:** face-skin centroid + lip centroid per frame give yaw and pitch, normalised per quadrant.
   Visual review added a gaze correction: frames 18–27 and 139–145 keep the head still and only glance the eyes.
5. **Motion graph:** consecutive frames are linked, plus 160 "loop-closure" shortcuts between frames far apart
   in time that look like a single ordinary step (the three neutral holds at 0–15, 130–137 and 229–242).

### Refined directional mapping

| Pose | Brief | Refined | Notes |
|---|---|---|---|
| Neutral | 0 | **0** | eye-contact hold 0–15 |
| Left | 48 | **58** | head-only plateau 40–58 |
| Lower left | 81 | **77** | extreme at 72–84 |
| Upper left | 113 | **107** | 113 is already returning |
| Center | 129 | **134** | eye-contact hold 130–137 |
| Right | 145 | **151** | 145 is still an eyes-only glance |
| Lower right | 177 | **180** | |
| Upper right | 210 | **205** | |
| Neutral | 242 | **242** | |

In the source, the eyes partly counter-rotate (the head turns one way and the eyes glance back toward the camera).
The head direction is what follows the cursor.

### Phase 2: runtime (`src/lib/character`, `src/components/character`)

* **Pointer to pose** (`pointer.ts`). Offset from the eye anchor, scaled to the viewport and soft-saturated, then
  smoothed (τ = 70 ms). A cursor close to the eyes gives an eye-contact rest frame.
* **Planner** (`motion.ts`). Picks the frame that minimises `pose error² + 0.002·graph distance`, with hysteresis,
  then walks the **shortest path through the graph**. Going from upper-left to lower-right therefore passes through
  the centre and never cuts straight across. Speed eases in (bounded acceleration) and eases out
  (∝ remaining distance), measured in visual-change units, so near-identical hold frames are crossed quickly.
* **Rendering.** Two adjacent frames are crossfaded with `globalCompositeOperation = "lighter"`, an exact
  premultiplied `(1-t)·A + t·B` blend, so the body never goes semi-transparent mid-blend.
* **Loading/memory** (`frame-store.ts`). The poster `<img>` paints first. Frames stream coarse-to-fine
  (0, last, every 16th, 8th, …), so the character is interactive after one frame and gets smoother as the rest
  arrive. At most 40 large-tier frames are decoded at once (24 on touch devices, ≈2 MB each) in an LRU cache,
  decoded ahead along the planned path; missing frames fall back to the nearest decoded one.
* **Tier choice.** `lg` when the canvas needs more than 420 device px; `sm` on data-saver, slow connections
  (Chromium Network Information API) or ≤2 GB RAM.
* **Leave / touch / reduced motion.**
  * Leaving the window, blurring the tab or hiding it returns the character to the nearest eye-contact frame.
  * Touch follows the finger (passive listeners, so scrolling still works) and returns to neutral 0.9 s after release.
  * `prefers-reduced-motion` disables head travel: the character dissolves (320 ms) between 8 key poses instead.
* **Idle cost.** The rAF loop sleeps when settled and stops while the canvas is off-screen.

## Credits

- UCF-Crime dataset: Sultani, Chen & Shah, *Real-world Anomaly Detection in Surveillance Videos*, CVPR 2018.
- Tableau dashboard design inspired by Melia Putri Handayani.
- Fonts: Instrument Sans, Space Grotesk, IBM Plex Mono and Noto Sans KR (SIL Open Font License),
  served via `next/font`.
- Open-source libraries are listed in `package.json` and keep their own licenses.

## Rights

© Erenza. The portfolio content, character artwork, photographs and project screenshots are personal
work and are not licensed for reuse.
