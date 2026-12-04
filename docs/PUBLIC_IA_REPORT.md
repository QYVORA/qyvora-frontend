# Public IA Restructure Report

Branch: `public-ia-restructure` (from `master`)

## Phase 0 — Discovery baseline (no source changes)

### Baseline checks
- `npm run lint`: PASS (0 errors, 4 warnings) in `src/features/marketing/pages/public/DocsIndexPage.tsx` (`@typescript-eslint/no-unnecessary-condition` lines 96,99).
- `npm run test`: PASS (`201` test files passed, `1035` tests passed, `1` skipped).
- `npm run build`: PASS (Vite build + prerender). `60` prerendered `index.html` pages under `dist/`; `67` top-level `dist/` entries.

### a) Lab card (catalog reference)
- Component: `src/features/student/pages/labs/LabsPage/LabCard.tsx` (`LabCardProps`, `LabCard` default export). It wraps `LearningCard` (`src/shared/components/learning/LearningCard.tsx`) and maps lab completion state.
- Usage: `src/features/student/pages/labs/LabsPage/index.tsx` renders `<LabCard ... />` per lab.
- Tests: `src/features/student/pages/labs/__tests__/LabCard.test.tsx`, `LabsPage.test.tsx`.
- Visual/style source of truth to reuse for catalog cards: `LearningCard` (Card-based `group/card`, border/subtle surface, image/hero-art support, meta row, action pill with `IconArrowRight`, hover border accent, focus ring, responsive min-height).

### b) Current Tools / Docs cards
- `src/features/marketing/pages/public/ToolsIndexPage.tsx`: custom `Card` (`p-0`) with 16:9 logo area (`ToolMark`-like image), readiness badge, title + registry name, description (`line-clamp-3`), footer "Read documentation" + arrow. Data from `TOOL_REGISTRY`; category chips + search. Links to `tool.path` (`/${slug}` currently).
- `src/features/marketing/pages/public/DocsIndexPage.tsx`: docs-shell page (no PublicHeroBand/FinalCtaCard). Custom `Card` (`p-5`) with `ToolMark`, displayName, domain label, `doc.summary ?? tool.summary`, footer showing section count + "Read docs" link to `tool.path`. Grouped by domain; search input. 4 lint warnings (unnecessary optional chaining/nullish coalescing around `doc`).

### c) Public route path definitions / hardcoded paths
- Router: `src/app/router.tsx` (lazy imports + explicit `<Route>` entries; tool docs hand-written `/anansi`..`/qyvora-common` under `DocsShell`; public pages under `PublicShell`; legacy redirects).
- Path constants: `src/shared/config/routes.ts` (`PUBLIC_ROUTES` object, `toolRoute` builds `/${slug}`; includes `/hpb`, `/qose`, `/simulations`, `/blogs`, `/team`, `/leadership`, `/zero-day-market`, `/beta/qyvora-ai`).
- Indexable manifest: `src/shared/config/indexableRoutes.json` + `src/shared/config/indexableRoutes.ts` (`ROUTES`, `PATHS`, `NON_INDEXABLE_PUBLIC_ROUTES`).
- Sitemap: `public/sitemap.xml` static file (apex URLs; includes old paths).
- Redirects: `public/_redirects` (asset legacy + 4 subdomain root 302! redirects to `/status`, `/chain`, `/docs`, `/beta/qyvora-ai`).
- Netlify: `netlify.toml` (build/publish/headers; no route redirects).
- Nav/footer data: `src/shared/components/layout/publicNav.ts` (primary links + footer columns); rendered by `PublicNavigation.tsx`/`PublicFooter.tsx`; sitemap utility uses `src/shared/utils/sitemapData.ts`.
- Prerender/SEO: `src/prerender.tsx` (`PRERENDER_ROUTE_PATHS = PATHS`, route content map keyed by old paths), `vite.config.ts` (`additionalPrerenderRoutes: [...PATHS]`), `src/shared/seo/*` (`metadata.ts` canonicalizes to `https://qyvora.org`).
- Hardcoded old public-path strings in src (non-exhaustive grep): `src/app/router.tsx`, `src/features/marketing/pages/public/LearnPage.tsx` (`/qose`, `/hpb`), `QosePage.tsx`, `SimulationPage.tsx`, `LeadershipPage.tsx`, `BlogPostPage.tsx` (`/blogs`), blog posts (`/hpb`, `/anansi`), `FeaturedLearningBlock.tsx` (`/simulations`), `ToolDocView.tsx` (`/docs`), student `BootcampCoursePage`/`QoseCoursePage` (`/qose`), tests for cards/buttons.

### d) QOSE payment callback / public URL refs outside frontend (report only; no backend changes)
- `core/qyvora-backend/src/modules/qose/services/qose-public.service.ts:286` builds callback as `${frontend}/qose/payment/callback`.
- `core/qyvora-backend/.env.example:80-81` comments `PAYSTACK_PUBLIC_CALLBACK_URL` default `${FRONTEND_URL}/qose/payment/callback`.
- `core/qyvora-backend/docs/PAYSTACK.md:12,26,39,77` reference `/qose/payment/callback` and example `https://qyvora.org/qose/payment/callback`.
- `core/qyvora-backend/docs/API_REFERENCE.md:240` references QOSE payments.
- Also backend tests/config mention `https://qyvora.org` in CORS/env validation fixtures and `PUBLIC_VERIFY_BASE_URL=https://qyvora.org/verify` (`src/modules/credentials/services/credential.service.ts:241`) — report only.

### e) Existing logos/brand assets
- Brand components: `src/shared/components/brand/QyvoraMark.tsx`, `QyvoraLogotype.tsx`, `Logo.tsx`, `index.ts`, tests.
- QYVORA AI logo: `public/images/qyvora-ai-main-logo.webp` (used by AI beta page/nav).
- Tool logos: imported in `src/features/marketing/data/tools/registry.ts` from `src/assets/images/tool-logos/*` and used by tool cards/docs/sidebar.
- Chain/Docs logos: no dedicated Chain or Docs brand mark component/asset found (Chain/Status pages use icons + shared hero; docs uses text/ToolMark).

### Decisions / risks for next phases
- Keep `/qose/payment/callback` as a live alias route in Phase 2 (backend still generates it).
- Subdomain redirects must move to apex 301s and cover all paths; docs subdomain needs `/` and `/*` rules.
- `DocsIndexPage.tsx` currently has 4 lint warnings; fix when touched.
- `public/sitemap.xml` is static now; Phase 1 must switch to generated sitemap from manifest.
