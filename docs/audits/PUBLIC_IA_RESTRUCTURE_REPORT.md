ARCHIVED. This is a point-in-time route restructuring report. Current route and UI ownership live in `docs/ROUTING.md`, `docs/PUBLIC_UI_SYSTEM_AUDIT.md`, and `docs/FRONTEND_STRUCTURE.md`.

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

## Phase 1 — Route manifest and SEO generation

### Changes
- Added `src/shared/config/publicRoutes.ts` as the single public route manifest:
  `id`, `path`, `template`, `shell`, `navGroup`, `navLabel`, indexability, SEO, sitemap
  hints, and category. Tool docs (`/docs/tools/:slug`) and tool landings (`/tools/:slug`)
  are generated from a single 15-tool slug list.
- Added `scripts/generate-public-route-manifest.mjs`, which transpiles the manifest and
  writes `src/shared/config/indexableRoutes.json`.
- `src/shared/config/indexableRoutes.ts` now derives `ROUTES`, `PATHS`, and
  `NON_INDEXABLE_PUBLIC_ROUTES` from the manifest instead of hand-maintained arrays.
- `src/shared/config/routes.ts`: `toolRoute()` now returns `/docs/tools/<slug>`; added
  `toolLandingRoute()`; moved public path constants to the target IA.
- `package.json`: `generate:seo` now runs `generate:manifest` first, so
  `indexableRoutes.json`, `public/sitemap.xml`, and `public/llms.txt` are always
  regenerated from the same source during `prebuild`.
- `src/prerender.tsx` and `src/features/marketing/content/sitemapData.ts` consume the
  new paths; tool body content is generated for every registry tool at both `/tools/:slug`
  and `/docs/tools/:slug`.

### Verification
- Manifest = 73 indexable routes (tool docs and tool landings included).
- `public/sitemap.xml` and `public/llms.txt` regenerated from the manifest.

## Phase 2 — Route moves and redirects

### Changes
- `src/app/router.tsx` mounts the new IA: learning under `/learn`, docs hub `/docs` in
  `PublicShell`, per-tool docs `/docs/tools/:slug` in `DocsShell`, tool landings at
  `/tools/:slug`, blog `/blog`, market `/market`, AI `/ai`, team `/about/team`.
- Added `src/shared/config/publicRedirects.ts` with client-side fallbacks for legacy paths.
- `public/_redirects` now carries 301s for all moved routes, all 15 tool docs, and
  dormant apex `301!` rules for the `chain.`, `status.`, `ai.`, and `docs.` hosts.
- `/qose/payment/callback` remains a live alias because the backend still generates it;
  the canonical QOSE return is `/learn/qose/payment/callback`.
- Fixed a bulk-replacement regression in the simulation catalogue: `sim.slug` is
  `/learn/simulations/<slug>` and `getSimulationBySlug()` now matches that form.

## Phase 3 — Shared catalog templates

### Changes
- Added `src/shared/components/catalog/CatalogCard.tsx` (reuses the Card/design-system
  treatment: surface, border, logo/media area, tag, description, CTA, focus ring).
- Migrated `ToolsIndexPage.tsx` and `DocsIndexPage.tsx` to `PublicHeroBand` +
  `CatalogCard` + `FinalCtaCard`.
- Removed the old DocsIndex lint warnings; docs cards now read `doc.summary` safely.

## Phase 4 — New and upgraded pages

### Changes
- Added `src/features/marketing/pages/public/ToolLandingPage.tsx`: generated-style landing
  for all 15 tools (hero mark, capabilities, related tools, docs CTA).
- `/learn` hub (`LearnPage.tsx`) links to the moved HPB/QOSE/simulations/CyberPoints routes.
- `/about/team` merges the team directory and leadership framing; `/team` and `/leadership`
  redirect there. Added a `FinalCtaCard`.
- `/chain` uses the real `qyvora-chain-logo.webp` mark and adds a final CTA plus `/status`.
- `/ai` is the canonical QYVORA AI page; `/beta` and `/beta/qyvora-ai` redirect to it.
- `/docs` is a public hub; individual tool docs remain in the docs shell.

## Phase 5 — Navigation, SEO, and documentation

### Changes
- `publicNav.ts` / `PublicNavigation.tsx`: AI entry now uses the QYVORA AI logo and the
  label `QYVORA AI` (no “Beta”), blog nav label is `Blog`.
- `src/shared/seo/schema.ts`: breadcrumb labels updated for `/learn/*`, `/blog`,
  `/market`, `/about/team`, and `/docs/tools/*`; blog `@id` now `/blog/<slug>`.
- `src/shared/seo/toolSeoForPrerender.ts` resolves `/docs/tools/<slug>` and
  `/tools/<slug>` (previously assumed a bare `/<slug>` path).
- `docs/ROUTING.md` documents the new route table and legacy aliases.
- Added dated notes to
  `knowledge/qyvora-docs/00-company-records/SUBDOMAINS.md` and
  `DOMAIN-AND-URL-RECORD.md` recording the 2026-12-05 public IA change.

## Phase 6 — Verification

### Automated
- `npm run lint`: PASS (0 errors, 0 warnings).
- `npm run test`: PASS (201 test files; 1033 passed, 1 skipped).
- `npm run build`: PASS (Vite build + prerender; 73 prerendered pages).

### Manual checklist (for a human in a browser)
- [ ] `/` nav shows Learn, Services, Tools, Docs, Platform, Company, Blog; group labels
      link to their hubs and open dropdowns; `Qyvora AI` is Title Case and lives under
      Platform.
- [ ] Legacy paths 301/redirect: `/hpb`, `/qose`, `/simulations`, `/blogs`, `/team`,
      `/leadership`, `/zero-day-market`, `/beta`, and `/<tool>` (15 tools).
- [ ] `/tools` and `/tools/:slug` render catalog landings; `/docs` renders the public hub.
- [ ] `/docs/tools/:slug` renders inside the docs shell with correct title/canonical.
- [ ] `/learn/simulations` and `/learn/simulations/terminal|network-visualizer` render.
- [ ] `/blog` and `/blog/:slug` render; `/market`, `/ai`, `/chain`, `/status`, `/about/team`
      render with hero + final CTA.
- [ ] `/chain` hero uses the QYVORA Chain logo as its hero art and lockup mark.
- [ ] 360px mobile: nav menu, catalog grids, and CTAs do not overflow.

## Phase 7 — Nav/footer taxonomy and Chain hero

### Changes
- Top navigation is now Learn · Services · Tools · Docs · Platform · Company · Blog.
  Learn/Services/Tools/Docs/Company labels are real links to their hubs with a separate
  chevron for the dropdown; Platform remains a menu-only group because there is no
  standalone Platform hub page.
- `Tools` contains only the 15 tool docs (grouped by domain) and `All tools`; docs, AI,
  Chain, CyberPoints, Zero-Day Market, and Leaderboard moved to their own groups.
- `QYVORA AI` labels are now `Qyvora AI`; tool labels are Title Case (`Anansi`,
  `QYVORA Common`), and nav labels match footer labels.
- Removed dead `PUBLIC_PRIMARY_LINKS`, duplicate `PUBLIC_BETA_LINK`, and the extra
  top-level AI entry; `PUBLIC_AI_LINK` is the single AI nav source.
- Footer mirrors the nav in five columns (Learn, Docs & Resources, Platform, Company,
  Trust) and moves the six legal policies into a separate Legal row.
- `/chain` hero now uses `qyvora-chain-logo.webp` as the hero art, matching AI and
  CyberPoints pages that style their heroes with their own logo.

### Verification
- `npm run typecheck`: PASS.
- `npm run lint`: PASS.
- `npm run test`: PASS (201 files; 1035 passed, 1 skipped).
- `npm run build`: PASS.

## Phase 8 — Learn Bootcamps group

### Changes
- `Learn` dropdown now has one `Bootcamps` group. The group label links to the combined
  comparison view at `/learn?tab=bootcamp`.
- The group contains `HPB Bootcamp` (`/learn/hpb`) and `QOSE Bootcamp` (`/learn/qose`).
  `All Bootcamps` is generated by the shared submenu.
- `LearnPage` now points the bootcamp comparison CTA at `/learn?tab=bootcamp`. Before this
  change, the label said `Compare bootcamps` but the link opened HPB only.
- Added `/learn/bootcamps` as a redirect alias to `/learn?tab=bootcamp`.

### Verification
- `npm run typecheck`: PASS.
- `npm run lint`: PASS.
- `npm run test`: PASS (201 files; 1037 passed, 1 skipped).
- `npm run build`: PASS.

## Phase 9 — Shared card system

### Changes
- Added `src/shared/components/ui/card/` as the canonical card system:
  `MediaCard`, `ContentCard`, `ProfileCard`, `PlanCard`, `ResourceCard`, `CtaCard`,
  `StatCard`, `StatGroupCard`, plus `CardMedia`, `CardArtwork`, and card slots
  (`CardEyebrow`, `CardTitle`, `CardBody`, `CardActions`).
- Kept `Card.tsx` as the shared shell and compatibility layer. Legacy `CardBase`,
  legacy `CardMedia`, `CardStat`, and `Metric` remain exports only; new UI uses the
  recipes. New `CardMedia` is imported from `ui/card`, not the top-level barrel.
- Media contract: stable `aspect-[16/9]`; photos use `object-cover`, logos/artwork use
  `object-contain` on the slanted layered `CardArtwork` backdrop.
- Migrated public and private card surfaces: blog, products, services, team, leadership,
  resources, AI beta, QOSE plans, catalogue, and learning artwork.
- Added `qyvora-local/no-local-card-shell` to reject feature-local card shells outside
  the shared system. Registered it in `.eslintrc.cjs`; remaining legacy shells use a
  file-specific allowlist so new local cards are still caught.
- Updated AI/developer documentation: `AGENTS.md`, `CONTRIBUTING.md`,
  `docs/APP-UI-SYSTEM.md`, `docs/COMPONENT_IMPLEMENTATION_GUIDE.md`,
  `docs/COMPONENT_CATALOG.md`, `docs/UI-PATTERN-INVENTORY.md`,
  `docs/PUBLIC_PAGE_CONTRACT.md`, and `docs/PRODUCT_PAGE_PATTERN.md`.
- Added shared card examples to `/dashboard/ui-kit`.

### Verification
- `npm run typecheck`: PASS.
- `npm run lint`: PASS.
- `npm run test`: PASS (202 files; 1041 passed, 1 skipped).
- `npm run build`: PASS (Vite build + prerender; 73 pages).

## Backend follow-ups (report only, no backend edits)

- `core/qyvora-backend/src/modules/qose/services/qose-public.service.ts` builds the
  callback as `${frontend}/qose/payment/callback`; the canonical public return is now
  `/learn/qose/payment/callback` (legacy alias still works).
- `core/qyvora-backend/.env.example` and `docs/PAYSTACK.md` / `API_REFERENCE.md` still
  reference the old QOSE callback URL.
