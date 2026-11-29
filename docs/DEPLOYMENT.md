# Deploying to Vercel

The site is a Next.js 16 app with fully static pages (61 pre-rendered routes) plus a small
`proxy.ts` that redirects unprefixed URLs (`/`, old `/projects/…` links) to a language. It needs
**no API keys, database or secrets**.

## 1. Before the first deployment (checklist)

- [ ] Review the site locally: `npm run build && npm start`, then open http://localhost:3000.
- [ ] `npm run typecheck`, `npm run lint`, `npx playwright test` all pass.
- [ ] The CV on Google Drive is shared as **Anyone with the link → Viewer** (otherwise visitors see
      “Request access”).
- [ ] Decide the public domain (Vercel subdomain or a custom domain).

## 2. Connect the repository

1. Push the repository to `github.com/ErenzaL/Portofolio`.
2. In Vercel: **Add New → Project → Import** `ErenzaL/Portofolio`.
3. Framework preset: **Next.js** (detected). Root directory: the repository root.
   Build command `npm run build` (default — it runs the translation check first), output handled by
   Vercel, install command `npm install`.
4. Node.js version: 20.x or newer (the project declares `>=20.9.0`).

To avoid publishing an unfinished version, you can first deploy from a non-`main` branch: every
branch gets a **Preview** URL; only `main` updates the production domain.

## 3. Environment variables

| Name | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Recommended once the domain is final | Base URL for canonical links, hreflang alternates, Open Graph and `sitemap.xml`, e.g. `https://erenza.dev`. Without it, Vercel's production domain is used automatically. |
| `NEXT_PUBLIC_CV_URL` | No | Overrides the CV link in `content/profile.ts`. |

Both are public (`NEXT_PUBLIC_`) by design — never put secrets in them. After changing either,
redeploy so the static pages are regenerated.

## 4. After deploying — smoke test

Open each and check:

- `/` redirects to `/en`; `/id` and `/ko` load; the language switcher keeps the current section.
- The character fades in and follows the cursor; on a phone it follows a finger.
  With *Reduce motion* turned on in the OS, a still image is shown instead.
- Open a project folder → the window opens, scrolls on its own, closes with Esc / ×.
- Open `/en/projects/sch-international-student-hub` directly and refresh → full page renders.
- An old link such as `/projects/ucf-crime` redirects to a language.
- `View CV`, GitHub, LinkedIn, Instagram and email links open the right destination.
- `/sitemap.xml` lists 30 URLs on your domain (not localhost); `/robots.txt` references it.

## 5. Custom domain

Vercel → Project → **Settings → Domains → Add**. Follow the DNS instructions, then set
`NEXT_PUBLIC_SITE_URL` to `https://<your-domain>` and redeploy.

## Notes

- Character frames (`public/character/`, ~10 MB) and images (`public/assets/`) are served with long
  cache headers (`next.config.ts`). They are already optimized WebP; no external storage is needed.
- Missing social links (e.g. an empty Instagram URL) are not rendered, so no dead buttons appear.
- Rebuilding assets from originals (`npm run assets`, `npm run frames`) needs private source files
  that are intentionally not in the repository; the committed outputs are what the site uses.
