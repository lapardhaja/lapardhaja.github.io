# lapardhaja.com — personal portfolio of Servet Lapardhaja, Ph.D., P.E.

One-page static portfolio, deployed to GitHub Pages at https://lapardhaja.com (see `CNAME`).
Explain changes in plain language and keep them small.

## Layout of the repo

| File | Role |
|---|---|
| `index.html` | All content and SEO metadata. Semantic HTML, one `<section id>` per nav link. |
| `styles.css` | All styling. One rule per line, grouped by section, mobile overrides at the end. |
| `script.js` | Menu, tabs (experience / education / publications), scroll progress, reveal-on-scroll. Plain JavaScript; the site has no framework and no runtime dependencies. |
| `404.html` | Standalone page, inline CSS, absolute (`/…`) asset paths. |
| `postbuild.mjs` | Copies `404.html`, `CNAME`, `robots.txt`, `sitemap.xml`, `images/` into `dist/`. A new top-level static file must be added here or it will not deploy. |
| `tests/` | `seo-metadata.node.mjs` (content + metadata, reads `index.html` as text), `*.spec.mjs` (Playwright, 10 device profiles). |

## Commands

```sh
npm ci
npm run dev          # http://127.0.0.1:5173
npm run build        # writes dist/ (what Pages publishes)
npm run test:seo     # fast; run after ANY index.html edit
npm run test:mobile  # Playwright, all devices; first run needs: npx playwright install chromium webkit
```

Deploy = push a `vX.Y.Z` tag (see README). Never push or tag unless asked.

## Rules that are easy to break

- **Tests assert exact content.** `tests/seo-metadata.node.mjs` matches titles, job title, sentences, counts (7 roles, 20 publications, 5 projects), and dates. When content changes on purpose, update the test in the same change. Do not revert content to satisfy a stale test.
- **Dates move together.** On any content change update `dateModified` in the `ProfilePage` JSON-LD (`index.html`), `<lastmod>` in `sitemap.xml`, and both assertions in the SEO test.
- **Nav has 7 links; Licenses and Recognitions have none.** Those two sections sit right after Education and carry `data-nav="education"`, which makes the Education link light up for them (`script.js`). Their `id`s stay so old links keep working.
- **About facts repeat numbers stated elsewhere** (class rank, GPA, 95%+, ±0.04 px, publication count of 20). If one changes, change both places. Do not add a figure that is not backed by content on the page.
- **Job title appears in ~8 places**: `<title>`, meta description, `og:`/`twitter:` tags, both JSON-LD blocks, hero role, portrait caption, About lead, first Experience role. Change all of them.
- **Breakpoints are shared between CSS and JS.** `900px` = hamburger menu, `620px` = phone layout where the selected tab panel is moved *inside* the tab list (`script.js`: `compactNavigation`, `inlineDetailLayout`). Changing one side breaks the other and the tests.
- **Header is `position:fixed`** with `body { padding-top:var(--header) }`, and the gold scroll-progress line is a child of `<header>`. Do not make the header `sticky` or move the line out of it: the two then drift apart during the elastic bounce at the top of the page. `html { overscroll-behavior-y:none }` turns that bounce off.
- **Menu open = page behind is `inert`** (`pageBehindMenu` in `script.js`), so keyboard focus cannot leave the overlay.
- **Reveal-on-scroll must use `threshold: 0`.** A ratio threshold is never reached by a section taller than a short landscape phone screen, and that section would stay invisible.
- **Cache-busting:** bump the `?v=` on the `styles.css` link in `index.html` when CSS changes.
- **Images:** give every `<img>` `width`/`height`; `loading="lazy"` for anything below the hero. Keep `src="images/…"` paths as written — tests check them.

## Design system (keep it; do not restyle unless asked)

- Palette lives in `:root` in `styles.css`: navy `#071a2d`/`#04111f`, paper `#f4f1e9`, gold `#e1ae43`, blue `#62a8d3`. Sections alternate `section-paper` / `section-navy` / `section-blue`.
- Type: Source Serif 4 for headings and body copy, IBM Plex Sans for UI labels, buttons, nav and lists (Google Fonts link in `index.html`; Georgia / system-ui are fallbacks).
- Heading scale: the name in the hero is the largest text on the page. Section titles top out at 3.25rem, Contact at 3.5rem, card and role titles below 2.75rem. Letter-spacing never tighter than -0.04em.
- Skills and Recognitions are ruled lists, not card grids. Card grids are reserved for Projects. No decorative glyph watermarks.
- The hero glow is CSS only (`.hero-aurora::before/::after`). Do not reintroduce WebGL or React for decoration.
- Corners: two radii only, `--card-radius` (24px, cards and panels) and `--control-radius` (8px, buttons, tabs, chips, badges). Logos are circles. Do not add other values.
- Body text is capped near 70 characters per line (`.about-copy p { max-width:42rem }`).
- `404.html` has its own inline CSS; keep its fonts, colors and radius in step with the main site.
- Small text must reach 4.5:1 contrast. Verified pairs: gold-brown `#805a15` on paper, `#12324c` on blue, `#7a560f` on the pale-blue selected card. Gold `#e1ae43` is for dark backgrounds only.
- Touch targets are at least 44px tall on phones.
- All motion respects `prefers-reduced-motion`.
- Avoid generic AI-site patterns: no gradient text, no glass cards, no emoji icons, no new accent colors, no fonts beyond the two above.

## How to verify a change

1. `npm run test:seo` and `npm run build`.
2. `npm run test:mobile` (or at least the Chromium projects).
3. Look at it at 320, 375, 768, 920 and 1440 px wide: no horizontal scroll, menu opens and closes, each tab group switches, nothing overlaps the fixed header.

Design skills available in Claude Code for larger work: `impeccable` (critique / polish), `web-design-guidelines` (accessibility and UI rule audit), `frontend-design`.
