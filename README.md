# 文字数カウンター

Japanese-only character counter website. The master specification is
[PRD.md](./PRD.md) — read it before making changes.

Current state: main counter topic complete for review — Phase 0–2
baseline plus competitor/forum audit gaps (see
docs/competitor-audit-2026-12-16.md). SEO/content pages and the
other tool pages are intentionally deferred, one topic at a time;
see PRD section 19 for the phased roadmap.

## Local setup

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000 in a browser.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run build` produces a static export in `out/`
(`out/index.html` is the homepage).

## Cloudflare Pages settings (from PRD section 14)

- Framework preset: Next.js (Static HTML Export)
- Build command: `npx next build`
- Build output directory: `out`
- Production branch: `main`

The site is deployed to Cloudflare Pages (project
`japanese-character-counter`, direct upload) at
https://japanese-character-counter-bfp.pages.dev. To deploy a new
build after owner approval:

```bash
npm run deploy
```

Do not attach a custom domain without the owner's approval. Final
domain, brand name and contact email are still pending owner
confirmation (PRD section 20); no placeholder values are shipped.
