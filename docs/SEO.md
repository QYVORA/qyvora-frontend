# SEO

> **Status:** ✅ IMPLEMENTED  
> **Last Updated:** 2026-11-27
> **Production:** https://qyvora.org (canonical origin)
> **Approach:** Static prerendering + client-side `react-helmet-async`
> **Route source:** `src/shared/config/indexableRoutes.json`

## Overview

QYVORA is a client-side React SPA, so it uses a **two-layer SEO strategy**:

1. **Static head (per route, baked at build time)** — `src/prerender.tsx` (driven by `vite-prerender-plugin`) injects `<title>`, description, canonical, Open Graph, Twitter, the QYVORA name-meaning meta tag, and JSON-LD directly into each prerendered `dist/<route>/index.html`. This is what crawlers and social scrapers see without executing JavaScript.
2. **Dynamic head (client-side)** — `src/shared/components/SEO.tsx` manages the same tags at runtime via `react-helmet-async`, covering non-prerendered routes (auth, dashboard) and SPA navigations.

`index.html` is kept intentionally thin: it contains no fallback title/description/OG/Twitter tags (they used to duplicate and override the prerendered per-page tags). It only holds charset, viewport, `theme-color`, favicon, and `og:locale`.

## Static head pipeline

```
src/shared/config/indexableRoutes.json  ← single source of truth (58 routes)
  ├─ src/shared/config/indexableRoutes.ts → PATHS, ROUTES, NON_INDEXABLE_PUBLIC_ROUTES
  ├─ vite.config.ts → vitePrerenderPlugin({ additionalPrerenderRoutes: [...PATHS] })
  ├─ src/prerender.tsx → PRERENDER_ROUTE_PATHS + prerender() (routeContent + head)
  └─ npm run generate:seo → public/sitemap.xml + public/llms.txt
                                      ↓
                          dist/<route>/index.html  ← crawler-ready static HTML
```

- The prerender plugin runs `prerender()` from `src/prerender.tsx` for every path in `PATHS` (exported as `PRERENDER_ROUTE_PATHS`), so the build never carries its own route list.
- `prerender.tsx` looks up `routeContent[url]` for crawler-visible `<h1>`, lead, sections and links, plus per-route `title`/`description`; unknown routes fall back to the homepage defaults. Tool routes read their head metadata from the tool registry and doc data through `loadToolSeoByPath`.
- Crawler-visible text is emitted as real `<main>` markup in `data-prerender="true"`. There is no `<noscript>` shell in `index.html` or in the prerender output.
- **JSON-LD must be passed as `children` on the script element, never `props.innerHTML`** — the plugin serializes props literally, so `innerHTML` becomes a bogus attribute (`<script type="application/ld+json" innerHTML="…">`), which Google cannot parse. Use `children: JSON.stringify({…})`.

### Adding a new public page

To give a new public page a correct static head (title, description, canonical, OG/Twitter, JSON-LD):

1. Add the route entry (path, label, category, `lastmod`, `changefreq`, `priority`) to `src/shared/config/indexableRoutes.json`.
2. Add matching crawler-visible content to `routeContent` in `src/prerender.tsx` (tool routes are covered by the registry).
3. Render `<SEO title description … />` in the page component so the client head matches the static head.
4. Run `npm run generate:seo` to regenerate `public/sitemap.xml` and `public/llms.txt`. `prebuild` runs it automatically before `vite build`; never hand-edit the generated files.

Do **not** add non-indexable/private routes to the manifest. `src/shared/config/indexableRoutes.ts` lists them explicitly in `NON_INDEXABLE_PUBLIC_ROUTES`: `/verify`, `/verify/:credentialId`, `/qose/payment/callback`, legacy `/courses/*` redirects, dynamic blog/simulation/course routes, `/:handle` profiles, and auth, admin and student surfaces. Public releases such as `/beta` and `/beta/qyvora-ai` are indexable and must also be linked from public navigation and the human sitemap.

## SEO component (`src/shared/components/SEO.tsx`)

| Prop | Type | Notes |
|------|------|-------|
| `title` | `string?` | Appended with ` | QYVORA` |
| `description` | `string?` | Falls back to `SITE_CONFIG.brand.description` |
| `image` | `string?` | Absolute or root-relative; defaults to `/og-image.png` |
| `article` | `boolean?` | Sets `og:type: article` |
| `canonical` | `string?` | Defaults to `siteUrl + pathname` |
| `type` | `'website' | 'article' | 'software'` | Reserved for `og:type` (currently only `article` used) |
| `schemaData` | `object?` | Extra JSON-LD; falls back to the default Organization schema |
| `breadcrumbs` | `Array<{ name, item }>?` | Renders `BreadcrumbList` JSON-LD |
| `noindex` | `boolean?` | Sets `noindex,nofollow` robots |

The component always emits: canonical, robots, the QYVORA name-meaning meta tag, OG/Twitter (title/description/image/card/site), `og:image:type: image/png`, `og:image:width/height` (1200×630), `theme-color`, and JSON-LD (WebPage + Organization/BreadcrumbList).

### Name meaning metadata

The canonical expansion of QYVORA is emitted as `<meta name="qyvora:name-meaning" content="QYVORA means Question Your Vulnerabilities, Own Risk, Adapt.">` in both static and client-side heads. The same value is used as `Organization.slogan` in JSON-LD. Both read `SITE_CONFIG.brand.nameMeaning`; do not hard-code the phrase in additional head tags.

## Structured data

| Type | Where | Notes |
|------|-------|-------|
| `WebPage` + `WebSite` (isPartOf) | Every prerendered route (`prerender.tsx`) | Static, crawl-ready |
| `Organization` | Client-side default (`SEO.tsx`); overridden by `schemaData` on the landing page | Single `schemaData || default` — no duplicates |
| `BreadcrumbList` | HPB phase pages, blog posts, service pages (`SEO.tsx` `breadcrumbs` prop) | Client-side |
| `BlogPosting` / `Service` | Not yet implemented | Follow-up — see Known Follow-ups |

## Social sharing

- `og:image` is `/og-image.png` (1200×630, 8-bit PNG) — **SVG and WebP are not supported as social previews** (Facebook, LinkedIn, WhatsApp reject them).
- `og:image:type` is `image/png`; width/height are declared.
- `twitter:card` is `summary_large_image` with `@qyvorasec` as `twitter:site`/`twitter:creator`.
- **Artwork**: the QYVORA **mark alone on the brand black canvas** (`#000000`) — no wordmark, no tagline. One file serves every route, so a shared link to `qyvora.org` or any of its routes renders the same preview.
- Source asset: `public/og-image.svg`. The PNG and WebP are **derived** — never hand-edit them. Regenerate both with `npm run og:image` (`scripts/generate-og-image.mjs`).

## Indexability

**Non-indexable (absent from the prerender/sitemap/llms manifest):** `/verify`, `/verify/:credentialId`, `/qose/payment/callback`, `/courses/*`, `/:handle`, auth flows, admin (`/mr-robot*`) and student (`/dashboard*`) routes. The complete list is `NON_INDEXABLE_PUBLIC_ROUTES` in `src/shared/config/indexableRoutes.ts`.

- `public/robots.txt` blocks auth and dashboard paths and declares the sitemap.
- Private pages render `<SEO noindex />` client-side (auth pages, student dashboard, labs/tools).

## 404 handling

- Client-side: `NotFoundPage` (`src/shared/pages/NotFoundPage.tsx`) renders with `<SEO noindex />` so soft-404 URLs are not indexed.
- Static: `public/404.html` is a self-contained branded 404 page (served at `/404`).
- **Known limitation:** the Netlify catch-all `/* → /index.html 200` returns HTTP 200 for any unmatched URL (soft 404). A true 404 status requires a Netlify function or an explicit route whitelist in `public/_redirects` — not yet implemented.

## sitemap.xml, llms.txt and robots.txt

- `public/sitemap.xml` is generated from the manifest and lists the 58 indexable public routes: home, HPB, QOSE, Learn, public utility and trust pages, Tools index + all 15 tool doc pages, Beta product discovery, QYVORA AI public beta, Services + 3 detail pages, Simulations + 2 labs, Blog + 8 posts, Zero Day Market, Cyber Coin, Team, Leadership, About, Contact, Leaderboard and Terms. **Dashboard routes, auth routes, legacy redirects (`/courses/:courseId`, `/leaderboard/all`, `/bootcamps`, `/marketplace`, …) and user profile handles (`/:handle`) are excluded.**
- `public/llms.txt` is generated from the same manifest plus `SITE_CONFIG` (canonical name meaning, site URL, description and contact details). It contains one absolute URL per manifest route.
- `public/robots.txt` allows crawlers, disallows auth and dashboard paths, and declares `Sitemap: https://qyvora.org/sitemap.xml`.
- `npm run generate:seo` regenerates both assets deterministically. `prebuild` runs it automatically; tests assert manifest, prerender, route-content, sitemap and llms URL parity.
- Tool pages derive their title, description, canonical URL and `SoftwareApplication` JSON-LD in `src/shared/seo/toolSeoCore.ts` from the tool registry plus the tool's own doc file. Both the prerendered head and the client head call the same builder, so they cannot drift. Adding a tool to `data/tools/registry.ts` plus its doc file is all that is required — no per-tool SEO edits.

## Google Search Console verification

**Status: verified.** `qyvora.org` is confirmed in Search Console via the DNS TXT
record managed through Cloudflare. That is the authoritative proof of ownership
and it needs nothing from this repository.

`public/google47823e83d4a4a338.html` is also still committed. It is **redundant,
not required** — DNS verification already covers it. It is kept only as a
fallback: if DNS or Cloudflare access is ever lost (domain transfer, registrar
change), that file lets Search Console re-verify ownership without touching DNS.
It is 61 bytes of static text with no runtime effect. Delete it if you would
rather not carry it; the only consequence is losing that fallback path.

If it is ever replaced, remember the mechanics: put the file GSC provides in
`public/`. Vite copies `public/*` verbatim to the build root, so it lands at
`dist/<token>.html` (= Netlify publish root), and Netlify serves existing files
**before** the `/* → /index.html 200` rewrite, so it stays reachable at
`https://qyvora.org/<token>.html`.

## Known follow-ups

- `BlogPosting` / `Service` / `WebSite`+`SearchAction` structured data (currently only WebPage/Organization/BreadcrumbList).
- Real HTTP 404 status for unmatched routes (Netlify function or `_redirects` whitelist).
- Consolidate security headers: `public/_headers` and `netlify.toml` both define CSP, and their `connect-src` values differ (`'self'` vs `https: http: wss:`).
- Image `width`/`height` + `loading="lazy"` on marketing images to stabilize CLS.
