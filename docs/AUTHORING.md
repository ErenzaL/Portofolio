# Adding and updating portfolio content

Everything the site says about me lives in [`content/`](../content) as typed TypeScript.
Components only render it. If something is wrong or missing, the fix is almost always a
content edit, not a design change.

```
content/
  profile.ts          name, hero copy, links, CV link
  education.ts        school, GPA, Dean's List, languages, scholarships, training
  experience.ts       work and leadership experience
  achievements.ts     honors and awards
  skills.ts           toolkit groups
  projects/
    index.ts          the list and order of projects on the homepage
    <slug>.ts         one file per project (case study)
  types.ts            the content model; img() helper
  asset-manifest.json generated: real width/height of every image in public/assets
```

Run `npm run lint` (type check) after editing. A typo in an image path, a missing field or an
unknown block type is a type error, not a broken page.

## Ground rules

- Only publish what is verified — against the CV, the project's code and its documentation.
- Never mention in public text where content came from (no page numbers, “from my CV”, “from the
  README”, “captured from the live site”). Captions explain the visual, not its source. Legitimate
  credits (datasets, papers, design inspiration, licences) stay.
- Never use images that contain illustrative numbers; every number on the site must be real.
- Every metric needs a correct name, units and the context it was measured in.
- Links must be real. Never use `href="#"`; leave a link out until it exists.
- Say what kind of thing a project is with `status`: `live`, `in-development`, `academic`,
  `competition`, `prototype`, `personal` or `proposed-design`.

## Add a project

1. Put its images in `public/assets/projects/<slug>/` (WebP, ≤ 1600 px wide).
   The easiest way is to add them to `scripts/build_portfolio_assets.py` and run it — that also
   updates `content/asset-manifest.json`. If you add a file by hand, add its entry to the manifest
   with its real `width` and `height`.
2. Copy an existing project file, e.g. `content/projects/reposture.ts`, to `content/projects/<slug>.ts`.
3. Fill in the metadata (`slug`, `index`, `title`, `subtitle`, `summary`, `categories`, `status`,
   `role`, `type`, `stack`, `links`, `cover`). `period` and `team` are optional.
4. Write the `sections`. Each section has an `id` from the fixed list below and a list of `blocks`.
   Leave out sections that do not apply — the table of contents adapts.
5. Import it in `content/projects/index.ts` and add it to the `projects` array where it should appear.

The project automatically gets a folder on the homepage, a window when the folder is opened, and a
standalone page at `/projects/<slug>`.

### Section ids

`overview`, `problem`, `role`, `system-design`, `implementation`, `features`, `experiments`,
`results`, `challenges`, `future-work`, `reflection`. Set `title` on a section to rename it.

### Blocks

| Block | Use it for |
|---|---|
| `prose` | Paragraphs. `lead: true` for the opening paragraph. |
| `list` | Short points, optionally with a `title`. |
| `metrics` | Verified numbers: `label`, `value`, `context`, optional `note`; `source` under the strip. |
| `callout` | A note, status or privacy remark (`tone`: `note`, `status`, `privacy`). |
| `browser` | A web-app screenshot in a browser frame. Only pass `url` if it is the real address. |
| `device` | Phone screenshots at their real aspect ratio. |
| `annotated` | A screenshot with numbered hotspots. Each annotation is a box in **percent** of the image (`x`, `y`, `w`, `h`) plus `title` and `body`. |
| `zoom` | A screenshot with regions that are magnified from the same image. |
| `gallery` | Several screenshots with captions, thumbnails and a full-screen view. |
| `figure` / `figures` | One image, or a grid of 2–3 images. |
| `architecture` | A system diagram laid out automatically (ELK, on the server): `layers` (columns, or rows with `direction: "down"` for long chains), `nodes` (each in a layer, with a `kind` — user, frontend, backend, database, ai, automation, external, device, process — that sets its colour) and `edges` in their real data-flow direction (`from` → `to`, short `label`, `dashed` for polling/scheduled calls). Give every node a `description`; inputs and outputs are derived from the edges. Keep edge labels short (≈ 20 characters) — they get their own lane. |
| `pipeline` | Clickable stages from input to output. |
| `comparison` | A model table and bar chart from verified summary values only. Values are fractions (`0.8573` = 85.73% with `format: "pct"`). |
| `code` | A short, authentic excerpt with `filename`, `language` and `source`. Never secrets. |
| `features` | Screenshot + explanation pairs. |
| `decision` | Problem → constraints → alternatives → decision → result → what I'd improve. Only list alternatives that were actually considered. |
| `reflection` | What I learned, and optionally what it led to. |

Paragraph text supports `**bold**`, `*italic*`, `` `code` `` and `[links](https://…)`.

### Finding annotation coordinates

Open the screenshot in any image viewer, note the pixel box of the feature, and divide by the image
size: `x = left / width * 100`, `y = top / height * 100`, and so on. Annotations must point at real
features in the real screenshot.

## Update the hero, links or CV

Edit `content/profile.ts`. When the Google Drive link to the CV is ready, set `cv.url`; the button
appears automatically. Set `links.instagram` to show the Instagram button.

## Check your change

```bash
npm run lint          # types
npm run build         # production build
npx playwright test   # browser tests (Chromium, Firefox, WebKit, two phones)
npm run dev           # then open http://localhost:3000
```

---

# Multilingual content (English · Bahasa Indonesia · 한국어)

The site is available at `/en`, `/id` and `/ko`. English is the default and the **single source of
structure**: numbers, links, image paths, diagram nodes and connections live only in the English
content files. Indonesian and Korean add translated *text* on top.

```
messages/{en,id,ko}.json           UI strings (buttons, labels, headings, aria text)
content/*.ts, content/projects/    English content + all shared data
content/i18n/en/<file>.json        generated snapshot of every English string (do not edit)
content/i18n/{id,ko}/<file>.json   translations: { "path": "translated text" }
src/i18n/                          locales, routing, next-intl request config
src/proxy.ts                       redirects / and old links to the saved language or /en
```

`<file>` is `site` (homepage content) or a project slug. A *path* points at one string, e.g.
`sections/system-design/blocks/0/nodes/api/description` or `sections/overview/blocks/1/items/2/label`.

## Everyday workflow

```bash
npm run i18n:check      # what is missing, stale or inconsistent
npm run i18n:extract    # after updating translations, refresh the English snapshot
```

`i18n:check` runs automatically before `npm run build` and fails on any error:

- a key missing in a locale, an unknown key, or an empty translation;
- English text changed since it was translated ("English changed since translation");
- a number that differs (`91.82%` must appear exactly — keep decimal dots and thousands commas);
- a protected name that disappeared (FastAPI, Next.js, Gemini, TranslateGemma 12B, RE:POSTURE …);
- different `**bold**`, `` `code` `` or `[link](url)` markup.

Warnings ("identical to English", "no Hangul") are fine for genuine names.

## Update an existing explanation

1. Edit the English text in `content/…`.
2. `npm run i18n:check` now lists that key as *English changed* for `id` and `ko`.
3. Update the same key in `content/i18n/id/<file>.json` and `content/i18n/ko/<file>.json`.
4. `npm run i18n:extract`, then `npm run i18n:check` → 0 errors.

## Add a paragraph, list item, annotation or diagram label

Add it in English, run `npm run i18n:check` — every new key is reported as *missing* with its exact
path. Add those keys to both translation files. Paths use ids where possible (sections, diagram
nodes, layers, edges as `from>to`), so reordering blocks *inside* a section is the only change that
renames keys — the checker will show which.

Diagram text: node `label`, `detail` and `description`, edge `label` and layer `label` are translated;
node ids, edges and kinds are shared. Keep edge labels short (about 20 Latin / 12 Hangul characters) —
the layout measures every language and wraps node text, but short labels read best.

## Add a project

1. Write `content/projects/<slug>.ts` in English and register it in `content/projects/index.ts`.
2. `npm run i18n:extract` creates `content/i18n/en/<slug>.json`.
3. Copy it to `content/i18n/id/<slug>.json` and `content/i18n/ko/<slug>.json` and translate the values.
4. `npm run i18n:check` → 0 errors. The project then exists at `/en|id|ko/projects/<slug>`.

## Shared metrics

Metric `value`s, comparison-table numbers, links and image paths are **data** — they are never in a
translation file, so they cannot drift between languages. Change them once in the English file. Put
words in the translatable `label`/`context`, not in `value` (use `"26"` + label "Indexed source
documents", not `"26 docs"`).

Field names such as `from`, `to`, `name`, `kind`, `value`, `language`, `size`, `frame`, `src` are treated
as data (see `DATA_KEYS` in `content/localize.ts`). Don't use them for human-readable text.

## Localised screenshots

Screenshots are shared by default and their captions are translated. If a real screenshot of the app
in Indonesian or Korean exists, add it to `public/assets/…` (same aspect ratio as the English one) and
override the image path in that locale's file:

```json
"sections/features/blocks/0/image/src": "/assets/projects/sch-hub/chat-answer.ko.webp"
```

Never put translated text into an existing screenshot.

## UI strings

Every visible or spoken interface string comes from `messages/<locale>.json` via `useTranslations`
(server and client components). Add a key to all three files; `i18n:check` verifies the key sets match.

## Rules for Part 2 and later

Everything new ships in English, Indonesian and Korean in the same change — no English-only
sections. Use translation keys for every interface string, put language-independent data in the shared
content, and run `npm run i18n:check` before finishing.

## Portfolio guide (Mini Erenza)

The floating guide (`src/components/guide/PortfolioGuide.tsx`) answers a fixed set of questions. It has
no text input, no AI model and makes no network requests: every answer is assembled from the same
localised content the pages use (`src/lib/i18n/guide.ts`) plus sentence templates in
`messages/<locale>.json` → `guide`. So it updates itself when projects, experience, skills or links
change, and it can never say something the site doesn't.

- Which projects appear under "AI projects" / "computer vision" comes from each project's `categories`.
- To add a question: add it to `QUESTIONS`, add `guide.q.<id>`, `guide.a.<id>` (and any `guide.go.*`
  labels) to all three message files, and add a case in `answer()` that uses only `GuideData`.
