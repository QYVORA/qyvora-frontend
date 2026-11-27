# Build Pipeline

> **Status:** ✅ IMPLEMENTED  
> **Build Tool:** Vite 6  
> **Bundler:** esbuild with code splitting

## Overview

QYVORA Frontend uses Vite 6 as its build tool with TypeScript, ESLint, and Tailwind CSS v4.

## Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Vite | 6.2+ | Build tool, dev server, HMR |
| TypeScript | 5.8 | Type checking |
| ESLint | 8.57 | Linting |
| Vitest | 4.1 | Testing |
| Tailwind CSS | 4.1 | Styling (via Vite plugin) |
| esbuild | (bundled) | Minification |

## Scripts

```bash
npm run dev          # Vite dev server on port 5173
npm run generate:seo # Regenerate sitemap.xml and llms.txt from the route manifest
npm run build        # Runs prebuild (generate:seo), then Vite build to dist/
npm run preview      # Preview production build
npm run clean        # Remove dist/
npm run lint         # ESLint check
npm run typecheck    # TypeScript type check
npm run test         # Vitest run
npm run test:watch   # Vitest watch mode
```

## Vite Configuration

**Source:** `vite.config.ts`

### Plugins

1. `@vitejs/plugin-react` — React Fast Refresh
2. `@tailwindcss/vite` — Tailwind CSS v4 integration
3. `vite-plugin-webp-conversion` — Image optimization
4. `vite-plugin-sw-precache` — Hashed service-worker precache
5. `vite-prerender-plugin` — Static prerendering for public routes

### Path Aliases

```typescript
alias: { '@': path.resolve(__dirname, 'src') }
```

All imports use `@/` prefix: `import X from '@/shared/components/X'`

### Dev Server

- Port: 5173
- Host: `127.0.0.1` (configurable via `VITE_DEV_HOST`)
- HMR enabled
- Proxy: `/api` → `http://localhost:3000`

### Build

- Target: ES2020
- Minification: esbuild
- Sourcemaps: `hidden` (generated, not exposed to browsers)
- Chunk size warning: 1800 KB

## Prerendering (Static SEO)

Public routes are prerendered to static `dist/<route>/index.html` files by `vite-prerender-plugin`.

**Sources:**
- `src/shared/config/indexableRoutes.json` — the single source of truth for the 58 indexable routes and their sitemap metadata.
- `src/shared/config/indexableRoutes.ts` — typed `PATHS`, `ROUTES` and explicit `NON_INDEXABLE_PUBLIC_ROUTES`.
- `vite.config.ts` → `vitePrerenderPlugin({ additionalPrerenderRoutes: [...PATHS] })` — no inline route list.
- `src/prerender.tsx` → exports `PRERENDER_ROUTE_PATHS` and `prerender()` — injects per-route `<title>`, description, canonical, OG/Twitter, JSON-LD, and crawler-visible `<main>` content into each route's HTML.
- `scripts/generate-seo-assets.mjs` → deterministic `public/sitemap.xml` and `public/llms.txt` generation from the manifest and `SITE_CONFIG`.

**Rules:**
- Add or remove routes only in the manifest, then run `npm run generate:seo`; `prebuild` does this before every build.
- Only prerender indexable public pages — never auth, admin, student, verification, callback or dynamic routes.
- JSON-LD scripts must use the `children` field, not `props.innerHTML` (the plugin serializes props as literal attributes).
- `index.html` must stay thin — no fallback title/description/OG/Twitter (they duplicate the prerendered head and win as "first" tags). No `<noscript>` shell is injected.

See **[SEO.md](SEO.md)** for the full SEO architecture.

## TypeScript

**Source:** `tsconfig.json`

- Strict mode enabled
- `resolveJsonModule` enabled for the route manifest
- Path alias: `@/*` → `src/*`
- Includes: `src/**/*.ts`, `src/**/*.tsx`
- Excludes: `node_modules`, `dist`

## ESLint

**Source:** `.eslintrc.cjs`

- TypeScript ESLint parser
- React plugin
- Rules tuned for the project's conventions

## Tailwind CSS v4

**No `tailwind.config.*` file** — Tailwind CSS v4 uses the Vite plugin and `@theme` blocks in `src/styles/index.css`.

All design tokens are defined as CSS custom properties in the `@theme` block.

## Pre-commit Checks

Before committing, run:

```bash
npm run typecheck && npm run lint && npm run test && npm run build
```

All four must pass.
