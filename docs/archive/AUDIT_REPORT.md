ARCHIVED. See docs/APP-UI-SYSTEM.md, docs/audits/PHASE_2_REMEDIATION_REPORT.md, CHANGELOG.md.

# AUDIT_REPORT

Phase 1 audit.
Read-only pass.
No source files were changed.
The current work was committed in 27 logical commits before this audit.
`continue_AI.sh` remains untracked and excluded.

`docs/APP-UI-SYSTEM.md` and current code are the source of truth for conflicts.

## 1. SOURCE MAPS

### Current `build.sourcemap`

- `vite.config.ts:90` sets `sourcemap: 'hidden'`.
- `vite.config.ts:89` says maps should be generated only for CI and staging, but the config is unconditional.
- `rollupOptions.output` in `vite.config.ts:57-83` only defines `manualChunks`.
- No `sourcemapExcludeSources`, `sourcemapFile`, or `inlineSources` override exists.

### Plugins and scripts

- `package.json` has `build: vite build`, `prebuild: npm run generate:seo`, and `clean: rm -rf dist`.
- No `postbuild`, deploy, source-map upload, Sentry, Datadog, or Bugsnag script exists.
- `vite-plugin-sw-precache.ts` writes only `dist/sw.js`. It collects entry chunks and CSS. It does not handle `.map` files.
- `vite-plugin-webp-conversion.ts` handles image conversion only. It does not handle `.map` files.
- `scripts/` contains `check-dependabot-dirs.mjs`, `generate-favicon.mjs`, `generate-og-image.mjs`, `generate-pwa-icons.mjs`, and `generate-seo-assets.mjs`. None uploads, copies, or publishes `.map` files.
- `.github/workflows/frontend-ci.yml:80-90` deploys with `netlify-cli ... deploy --prod --dir=dist`. There is no explicit `.map` upload step, but the whole `dist` directory is published.

### Netlify and redirects

- `netlify.toml:2` runs `npm run build`.
- `netlify.toml:3` publishes `dist`.
- `netlify.toml:41-44` adds cache headers for `/assets/*`; this also applies to `.map` files under `/assets/`.
- `netlify.toml:25-28` has a catch-all rewrite with no `.map` exclusion.
- `public/_redirects` has only two redirects: `/favicon.ico -> /favicon.png` and `/apple-touch-icon.png -> /icons/apple-touch-icon.png`. It has no `.map` rule.

### Current build output

- `dist/assets` currently contains `219` `.map` files.
- `219` built JS files contain `sourceMappingURL` comments.
- Examples: `dist/assets/oauth-DJ0Rxkni.js.map`, `dist/assets/index-Cf_W5k4c.js.map`.

## 2. DUPLICATE DOCUMENTS

### Design group

| File | Topics | Duplicate or conflicting content |
|---|---|---|
| `docs/DESIGN_SYSTEM.md` | Short design-system summary: accent, typography, radius, buttons, inputs, badges, cards, learning card, z-index, colors, animation. | Stale examples: `rounded-xl`, `font-black`, `uppercase`, `tracking-widest`, `aspect-square` learning cards, old layered surfaces. Duplicates `TOKENS.md`, `APP-UI-SYSTEM.md`, `COMPONENT_CATALOG.md`, and `COMPONENT_IMPLEMENTATION_GUIDE.md`. |
| `docs/COMPLETE_UI_DESIGN_SYSTEM.md` | Historical full design spec: color, typography, spacing, layout, radius, shadows, motion, icons, components, z-index, responsive rules, audit summary. | Header says historical only. Still claims to be the single source of truth. Conflicts: Space Grotesk/JetBrains body, tiny 10/9/8/7px type, 16/12/8 radius scale, shadows and 3D buttons, “0 inconsistencies” claim. |
| `docs/UI-PRINCIPLES.md` | Supporting rules summary: identity, tokens, typography, components, layout, width constraints, motion, accessibility, architecture, admin rules. | Correctly defers to `APP-UI-SYSTEM.md`, but has stale terminal/dot-grid language and a stale “Navbar scroll-hide/invert behavior” line. |
| `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md` | 2024 audit report for `COMPLETE_UI_DESIGN_SYSTEM.md`. | Historical statistics and “0 inconsistencies” / “100% coverage” claims. The delivered document is now historical only. |
| `docs/TOKENS.md` | Token reference: surfaces, accent, text, border, semantic colors, difficulty, typography, spacing, radius, elevation, motion, breakpoints, z-index, icons, sizing. | Says public marketing follows this page, which conflicts with whole-site `APP-UI-SYSTEM.md`. Stale Space Grotesk/JetBrains body, 10/9/8/7px type, 16/12/8 radius, shadows. |

Overlap across two or more files:

- Accent-only green system and `#000000` surfaces.
- Ubuntu versus Space Grotesk typography conflict.
- Radius scale conflict: current v2 uses 6px controls and 8px cards; older docs use 16/12/8.
- Button and card rules repeat in all design and component docs.
- Loader, z-index, and accessibility rules repeat.

Conflicts:

- `COMPLETE_UI_DESIGN_SYSTEM.md` says it is authoritative; `APP-UI-SYSTEM.md` is authoritative.
- `TOKENS.md` scopes v2 to app surfaces; `APP-UI-SYSTEM.md` governs the whole site.
- `UI-PRINCIPLES.md` mentions scroll-invert behavior; APP v2 bans nav invert.
- Old docs allow shadows, glow, `font-black`, uppercase headings, and large radius; APP v2 bans them.

Keeper:

- Main keeper: `docs/APP-UI-SYSTEM.md`.
- Detailed token appendix after correction: `docs/TOKENS.md`.
- Supporting rules summary after correction: `docs/UI-PRINCIPLES.md`.

Archive to `docs/archive/`:

- `docs/DESIGN_SYSTEM.md`
- `docs/COMPLETE_UI_DESIGN_SYSTEM.md`
- `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md`

Links to design files:

- `docs/DESIGN_SYSTEM.md`: `CHANGELOG.md`, `CLAUDE_UI_AUDIT_DOC.md`, `docs/audits/APP-UI-RESTYLE-AUDIT.md`, `docs/BOOTCAMP.md`, `docs/CERTIFICATES.md`, `docs/COMPLETE_UI_DESIGN_SYSTEM.md`, `docs/DOCUMENTATION-UPDATE-SUMMARY.md`, `docs/TOKENS.md`, `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md`.
- `docs/COMPLETE_UI_DESIGN_SYSTEM.md`: `CLAUDE_UI_AUDIT_DOC.md`, `docs/audits/APP-UI-RESTYLE-AUDIT.md`, `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md`.
- `docs/UI-PRINCIPLES.md`: `AGENTS.md`, `CHANGELOG.md`, `FIX_REPORT.md`, `docs/audits/APP-UI-RESTYLE-AUDIT.md`, `docs/COMPLETE_UI_DESIGN_SYSTEM.md`, `docs/audits/DASHBOARD_UI_AUDIT_AND_REDESIGN_PLAN.md`, `docs/DEVELOPER_RULES.md`, `docs/LEARNING_BLOCKS_UI_REFERENCE.md`, `docs/LEARNING_CONTENT_ARCHITECTURE.md`, `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`, `docs/LEARNING_V2_STATUS.md`, `docs/README.md`, `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md`.
- `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md`: self-reference only.
- `docs/TOKENS.md`: `CLAUDE_UI_AUDIT_DOC.md`, `docs/audits/APP-UI-RESTYLE-AUDIT.md`, `docs/COMPLETE_UI_DESIGN_SYSTEM.md`, `docs/audits/DASHBOARD_UI_AUDIT_AND_REDESIGN_PLAN.md`, `docs/DESIGN_SYSTEM.md`, `docs/DEVELOPER_RULES.md`, `docs/RESPONSIVE.md`, `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md`.

### Components group

| File | Topics | Duplicate or conflicting content |
|---|---|---|
| `docs/COMPONENTS.md` | Full component reference: tokens, buttons, inputs, cards, dialogs, dashboard, learning, carousels, overlays, layout, profile, leaderboard, marketing, student components, component matrix, dead components. | Looks authoritative but repeats stale type, button, badge, and card rules. Documents removed learning chrome such as `LearningToolbar`. Conflicts with `COMPONENT_CATALOG.md`. |
| `docs/COMPONENT_CATALOG.md` | Current shared component inventory, intended uses, planned components, do-not-duplicate rule. | Aligned with APP v2 and current code. |
| `docs/COMPONENT_ARCHITECTURE.md` | Shell hierarchy, lazy layouts, route guards, shared components, feature structure. | Stale hierarchy: `StudentTopbar`, desktop rail, old public shell structure. Conflicts with current `SiteTopbar` wrappers and mobile-only sidebar. No repository links found. |
| `docs/COMPONENT_IMPLEMENTATION_GUIDE.md` | Exact implementation rules for cards, loaders, notices, domain components, CTAs, forms, messaging. | Current and canonical. |
| `docs/COMPONENT_STATES.md` | Interactive state matrix for buttons, inputs, cards, dialogs, rows, accordions, loading, accessibility. | Duplicates the implementation guide with stale `active:scale-95`, glow, shadow, and `rounded-xl` rules. |

Overlap across two or more files:

- Button variants, sizes, disabled states, and loading states.
- Card radius, surfaces, and hover behavior.
- Dialog and input rules.
- Loader and card-state rules.
- Do-not-duplicate component guidance.

Conflicts:

- `COMPONENTS.md` and `COMPONENT_STATES.md` allow legacy scale transforms and shadows.
- `COMPONENT_ARCHITECTURE.md` describes navigation chrome that APP v2 forbids.
- `COMPONENTS.md` lists removed components as live.

Keeper:

- Main keeper: `docs/COMPONENT_CATALOG.md`.
- Supporting implementation keeper: `docs/COMPONENT_IMPLEMENTATION_GUIDE.md`.

Archive to `docs/archive/`:

- `docs/COMPONENTS.md`
- `docs/COMPONENT_ARCHITECTURE.md`
- `docs/COMPONENT_STATES.md` after merging any unique state matrix content into `COMPONENT_IMPLEMENTATION_GUIDE.md`.

Links to component files:

- `docs/COMPONENTS.md`: `CHANGELOG.md`, `docs/audits/APP-UI-RESTYLE-AUDIT.md`, `docs/CERTIFICATES.md`, `docs/DOCUMENTATION-UPDATE-SUMMARY.md`, `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`.
- `docs/COMPONENT_CATALOG.md`: `AGENTS.md`, `FIX_REPORT.md`, `FIX_REPORT_2.md`, `FIX_REPORT_3.md`, `docs/APP-UI-SYSTEM.md`, `docs/NEW_FEATURE_RULE.md`, `docs/README.md`.
- `docs/COMPONENT_ARCHITECTURE.md`: no links found.
- `docs/COMPONENT_IMPLEMENTATION_GUIDE.md`: `AGENTS.md`, `FIX_REPORT_2.md`, `FIX_REPORT_3.md`, `docs/APP-UI-SYSTEM.md`, `docs/PRODUCT_PAGE_PATTERN.md`, `docs/README.md`.
- `docs/COMPONENT_STATES.md`: `CLAUDE_UI_AUDIT_DOC.md`, `docs/audits/APP-UI-RESTYLE-AUDIT.md`, `docs/DEVELOPER_RULES.md`, `docs/PAGE_PATTERNS.md`.

### Learning group

| File | Topics | Duplicate or conflicting content |
|---|---|---|
| `docs/LEARNING_V2_STATUS.md` | V2 status, phases, architecture, metrics, risks, next actions, resources. | Best current status source. Needs refresh because code has advanced past some phase claims. |
| `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md` | Developer guide for later phases, content patterns, migration, testing, troubleshooting. | Correctly points to status first. Some planned examples now exist in code. |
| `docs/LEARNING_V2_PHASE4_PILOT_PLAN.md` | Phase 4 pilot plan, migration steps, tests, success criteria, file checklist. | Still a plan. Named files such as `src/features/student/data/bootcamp-v2/phase1-room1.ts` and `src/features/student/pages/BootcampRoomPageV2.tsx` do not exist. |
| `docs/LEARNING_V2_SESSION_SUMMARY.md` | Session retrospective, deliverables, validation, handoff, quick links. | Conflicts with status: claims all 9 phases complete and production ready, but also says “Time to build” and next action is Phase 4. |
| `docs/LEARNING_OVERHAUL_SPEC.md` | Working notes for breakdown, diagram engine, diagram library, beginner-first content. | Header says “working notes — do not commit.” Current code already implements much of it. |
| `docs/LEARNING_SYSTEM.md` | High-level learning system overview, V2 architecture, block types, labs, courses, CP, progress, simulator, design principles. | Duplicates status and architecture docs. Has a duplicate heading and stale “phases 4-9 planned” text. |
| `docs/LEARNING_PATHS.md` | Planned Learning Paths feature: goals, tracks, data model, page design, files, phases. | Clearly planned. No route or components exist. Not current status. |

Overlap across two or more files:

- V2 phase status and completion claims.
- Block types and content architecture.
- Migration and testing guidance.
- CP, labs, courses, progress, and simulator overviews.
- Links to `LEARNING_V2_STATUS.md` and `LEARNING_V2_IMPLEMENTATION_GUIDE.md`.

Conflicts:

- Session summary says all phases complete; status says phases 4-9 planned.
- Overhaul spec says “do not commit”; code already contains matching features.
- `LEARNING_SYSTEM.md` mixes implemented architecture with stale planned status.
- `LEARNING_V2_PHASE4_PILOT_PLAN.md` describes files that do not exist.

Keeper:

- Main keeper: `docs/LEARNING_V2_STATUS.md`.
- Supporting guide: `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`.
- Planned docs stay labeled planned: `docs/LEARNING_V2_PHASE4_PILOT_PLAN.md`, `docs/LEARNING_PATHS.md`.
- High-level overview after correction: `docs/LEARNING_SYSTEM.md`.

Archive to `docs/archive/`:

- `docs/LEARNING_V2_SESSION_SUMMARY.md`
- `docs/LEARNING_OVERHAUL_SPEC.md`

Links to learning files:

- `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`: `docs/BOOTCAMP.md`, `docs/DOCUMENTATION-UPDATE-SUMMARY.md`, `docs/LEARNING_SYSTEM.md`, `docs/LEARNING_V2_SESSION_SUMMARY.md`.
- `docs/LEARNING_V2_PHASE4_PILOT_PLAN.md`: `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`, `docs/LEARNING_V2_SESSION_SUMMARY.md`, `docs/LEARNING_V2_STATUS.md`.
- `docs/LEARNING_V2_SESSION_SUMMARY.md`: self-reference only.
- `docs/LEARNING_V2_STATUS.md`: `docs/APP-WIREFRAME.md`, `docs/BOOTCAMP.md`, `docs/DOCUMENTATION-UPDATE-SUMMARY.md`, `docs/LEARNING_SYSTEM.md`, `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`, `docs/LEARNING_V2_SESSION_SUMMARY.md`, `src/features/student/pages/LearningBlocksDemoPage.tsx`, self-reference.
- `docs/LEARNING_OVERHAUL_SPEC.md`: no links found.
- `docs/LEARNING_SYSTEM.md`: `docs/BOOTCAMP.md`, `docs/DOCUMENTATION-UPDATE-SUMMARY.md`, `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`.
- `docs/LEARNING_PATHS.md`: `ROADMAP.md`.

### Summary files group

| File | Topics | Duplicate or conflicting content |
|---|---|---|
| `docs/CERTIFICATE-REDESIGN-SUMMARY.md` | Certificate redesign completion report, visual principles, architecture, admin preview, verification, usage examples. | Historical report. Stale Space Grotesk and graphite-gradient claims. No repository links found. |
| `docs/DOCUMENTATION-UPDATE-SUMMARY.md` | 2026-10-07 documentation refresh summary, stack versions, V2/PWA/certificate updates, metrics. | Dated session report. Already has a 2026-11-23 note pointing to current service-boundary docs. |
| `docs/TOOL-DOCS-UPDATE-COMPLETE.md` | 2026-10-07 tool-doc synchronization report for 14 tools. | Historical completion report. Points to an external knowledge base. No repository links found. |

Overlap across two or more files:

- Session dates and completion claims.
- Docs structure and version notes.
- Learning, PWA, certificate, and tool-doc summaries.

Conflicts:

- These files read as current completion reports even though `docs/README.md` and code are current.
- Certificate visual claims conflict with APP v2.

Keeper:

- Main keeper: `docs/README.md`.
- Current subject docs remain authoritative, including `docs/CERTIFICATES.md`, `docs/LEARNING_V2_STATUS.md`, and `docs/TOOL-DOCS-UPDATE-COMPLETE.md` replacement content in active tool docs.

Archive to `docs/archive/`:

- `docs/CERTIFICATE-REDESIGN-SUMMARY.md`
- `docs/DOCUMENTATION-UPDATE-SUMMARY.md`
- `docs/TOOL-DOCS-UPDATE-COMPLETE.md`

Links to summary files:

- `docs/CERTIFICATE-REDESIGN-SUMMARY.md`: no links found.
- `docs/DOCUMENTATION-UPDATE-SUMMARY.md`: self-reference only.
- `docs/TOOL-DOCS-UPDATE-COMPLETE.md`: no links found.

## 3. DUPLICATE TOOL DATA

Key finding: active `/<tool>` routes render `ToolDocView` from `src/features/marketing/data/tools/<tool>.ts`. The legacy `*Page.tsx` files are not used by active routes. The legacy root `*Data.ts` files are imported only by those unrouted pages.

Active chain:

- `src/app/router.tsx:34` imports `getToolDoc` from `src/features/marketing/data/tools/index.ts`.
- `src/shared/seo/toolSeo.ts:2`
- `src/shared/seo/toolSeoForPrerender.ts:26`
- `src/shared/components/docs/DocsSidebar.tsx:19`
- `src/features/marketing/data/tools/__tests__/toolDocs.test.ts:2`

| Tool | Legacy `<tool>Data.ts` exports and importer | `data/tools/<tool>.ts` exports and importer | Comparison | Single source of truth |
|---|---|---|---|---|
| aksum | Exports `AksumStage`, `STAGES`, `AksumCheck`, `CHECKS`, `CONFIDENCE_STATES`, `GITHUB_URL`, `BUILD_FROM_SOURCE`, `QUICK_START`, `AUTHORIZED_WARNING`, `SOURCE_EXAMPLES`. Imported by `src/features/marketing/pages/public/AksumPage.tsx:9`. | Default-exports `doc: ToolDoc`. Imported by `src/features/marketing/data/tools/index.ts:11`. | Partly same. Shared identity, repo, confidence states, stages, commands. Root-only checks and source examples. | `src/features/marketing/data/tools/aksum.ts`. |
| amanirenas | Exports `AmanirenasStage`, `STAGES`, `AmanirenasRule`, `RULES`, `RULE_CATEGORIES`, `CONFIDENCE_STATES`, `RISK_THRESHOLDS`, URLs, quick start, warning, examples. Imported by `AmanirenasPage.tsx:7`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:12`. | Partly same. Stage drift: `IDENTIFY` in root, `SECRETS` in doc. Root-only categories, thresholds, examples. | `tools/amanirenas.ts`. |
| anansi | Exports `AnansiPhase`, `PHASES`, `AnansiRelease`, `RELEASES`, `ONE_LINER`, build and usage constants, examples. Imported by `AnansiPage.tsx:9`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:14`. | Partly same. Shared phases and install/usage. Root-only releases, scan output, examples. | `tools/anansi.ts`. |
| imhotep | Exports `ImhotepStage`, `STAGES`, `ImhotepRule`, `RULES`, categories, confidence, thresholds, URLs, examples. Imported by `ImhotepPage.tsx:7`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:15`. | Partly same. Shared stages and rule IDs. Doc expands CLI/reference. | `tools/imhotep.ts`. |
| jabari | Exports `JabariStage`, `STAGES`, `JabariRule`, `RULES`, `PROFILES`, URLs, examples. Imported by `JabariPage.tsx:8`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:16`. | Partly same. Root has 6 stages; doc has a longer pipeline. Shared rule IDs and profiles. | `tools/jabari.ts`. |
| kush | Exports `KushStage`, `STAGES`, `KushRule`, `RULES`, categories, confidence, thresholds, URLs, examples. Imported by `KushPage.tsx:7`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:17`. | Partly same. Root has 8 stages; doc adds a 9th `RISK` stage. | `tools/kush.ts`. |
| mansa | Exports `MansaStage`, `STAGES`, `MansaRule`, `RULES`, categories, confidence, thresholds, URLs, examples. Imported by `MansaPage.tsx:7`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:18`. | Partly same. Shared stages, rules, repo, commands. Root-only thresholds and examples. | `tools/mansa.ts`. |
| nzinga | Exports `NzingaStage`, `STAGES`, `NzingaRule`, `RULES`, URLs, examples. Imported by `NzingaPage.tsx:8`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:19`. | Partly same with divergent stages: root 7 stages, doc 6. Shared OSINT rule IDs. | `tools/nzinga.ts`. |
| sekhmet | Exports `SekhmetStage`, `STAGES`, `SekhmetDetector`, `DETECTORS`, confidence, URLs, examples. Imported by `SekhmetPage.tsx:8`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:21`. | Partly same. CLI drift: root uses `--type` / `--executions`; doc uses `--kind` / `--runs`. This is a data conflict. | `tools/sekhmet.ts`; reconcile CLI facts before retiring root. |
| shaka | Exports `ShakaStage`, `STAGES`, `ShakaRule`, `RULES`, URLs, examples. Imported by `ShakaPage.tsx:8`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:22`. | Partly same with divergent stages. Shared 18 SHK rule IDs. | `tools/shaka.ts`. |
| sundiata | Exports `SundiataStage`, `STAGES`, `SundiataRule`, `RULES`, categories, confidence, thresholds, URLs, examples. Imported by `SundiataPage.tsx:7`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:23`. | Partly same. Shared stages, rule IDs, commands. Minor rule-order drift. | `tools/sundiata.ts`. |
| timbuktu | Exports `TimbuktuStage`, `STAGES`, `TimbuktuRule`, `RULES`, categories, confidence, thresholds, URLs, examples. Imported by `TimbuktuPage.tsx:7`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:24`. | Partly same. Root has 8 stages; doc adds `SOURCE` and `RISK`. | `tools/timbuktu.ts`. |
| toha3ee | Exports `Toha3eeCategory`, `MODULES`, URLs, installers, `InstallOption`, `INSTALLERS`, build, quick start, console session, examples. Imported by `Toha3eePage.tsx:8`. | Default-exports `doc: ToolDoc`. Imported by `tools/index.ts:25`. | Partly same. Module-count drift: doc says 70, registry says 73. CLI drift. This is a data conflict. | `tools/toha3ee.ts`; reconcile module count and CLI facts before retiring root. |

No pair is identical.
No pair is wholly unrelated.
All pairs share tool identity facts but use different schemas and have partial content drift.

### Registry overlap

- `src/features/marketing/data/tools/registry.ts` declares itself the single source of truth for tool identity.
- It exports `ToolDomain`, `TOOL_DOMAIN_LABELS`, `TOOL_DOMAIN_ORDER`, `ToolEntry`, `TOOLS`, `getTool`, `getToolOrThrow`, `getToolByPath`, `getToolsByDomain`, `repoFileUrl`, and `repoDirUrl`.
- It owns `slug`, `name`, `displayName`, `path`, `summary`, `domain`, `github`, `repo`, `defaultBranch`, `module`, `goVersion`, `license`, `binary`, `entrypoint`, `hasInstaller`, `hasSim`, and logos.
- `src/features/marketing/data/products/registry.ts` imports `TOOLS` and derives `frameworkProducts` at lines 74-89.
- The products registry adds readiness, categories, access type, beta products, product groups, and QYVORA AI data.
- Verdict: partial overlap, intentionally derived. Keep tool identity in `tools/registry.ts`. Keep product grouping in `products/registry.ts`. Do not duplicate names, summaries, routes, repos, or logos.

### Bugs and data drift found

- `sekhmet` CLI flags differ between legacy data and active doc data.
- `toha3ee` module count differs: active doc says 70; registry says 73.
- Several tools have stage-list drift between legacy and active doc data.
- No fix was made in Phase 1.

## 4. ADMIN TEST GAPS

### File inventory

| File | Test now? |
|---|---|
| `src/features/admin/components/BootcampAccessPanel.tsx` | No |
| `src/features/admin/components/cp-analytics/BarChart.tsx` | No |
| `src/features/admin/components/cp-analytics/CpAnalytics.tsx` | No |
| `src/features/admin/components/cp-analytics/PointsControl.tsx` | No |
| `src/features/admin/components/cp-analytics/TransactionLedger.tsx` | No |
| `src/features/admin/components/cp-analytics/types.ts` | No |
| `src/features/admin/components/cp-analytics/utils.ts` | No |
| `src/features/admin/components/dashboard/AuditLogTab.tsx` | No |
| `src/features/admin/components/dashboard/BroadcastTab.tsx` | No |
| `src/features/admin/components/dashboard/InboxTab.tsx` | No |
| `src/features/admin/components/dashboard/IncidentsTab.tsx` | No |
| `src/features/admin/components/dashboard/InstructorTab.tsx` | No |
| `src/features/admin/components/dashboard/OverviewTab.tsx` | Yes: `src/features/admin/components/dashboard/__tests__/OverviewTab.test.tsx` |
| `src/features/admin/components/dashboard/QoseTab/index.tsx` | No |
| `src/features/admin/components/dashboard/SecurityTab.tsx` | No |
| `src/features/admin/components/dashboard/UsersTab.tsx` | No |
| `src/features/admin/components/dashboard/useTranslation.ts` | No |
| `src/features/admin/components/dashboard/ZeroDayMarketTab.tsx` | No |
| `src/features/admin/components/layout/AdminSidebar.tsx` | No |
| `src/features/admin/components/layout/AdminTopbar/AdminTopbar.tsx` | No |
| `src/features/admin/components/layout/AdminTopbar/MobileNotificationsSheet.tsx` | No |
| `src/features/admin/components/layout/AdminTopbar/navGroups.ts` | No |
| `src/features/admin/components/layout/AdminTopbar/NotificationsDropdown.tsx` | No |
| `src/features/admin/components/layout/AdminTopbar/types.ts` | No |
| `src/features/admin/constants/bootcampModules.ts` | No |
| `src/features/admin/layouts/AdminLayout.tsx` | No |
| `src/features/admin/pages/AdminDashboardPage.tsx` | No |
| `src/features/admin/pages/certificates/TemplatesPage.tsx` | No |
| `src/features/admin/types/admin.types.ts` | No |
| `src/features/admin/components/dashboard/__tests__/OverviewTab.test.tsx` | Test file |

A service-level test exists at `src/core/services/__tests__/adminDashboardResponse.test.ts`, but it tests response schemas only.

### Risk ranking for untested files

High risk:

1. `src/features/admin/components/dashboard/UsersTab.tsx`: block/unblock, delete, role and bootcamp-access patches, recovery-token display and copy.
2. `src/features/admin/components/dashboard/AuditLogTab.tsx`: direct `request.get('/admin/audit-log')`, filters, pagination, correlation-ID pivot.
3. `src/features/admin/components/dashboard/IncidentsTab.tsx`: direct fetch plus create, status transitions, publish toggle, audit warnings.
4. `src/features/admin/components/dashboard/SecurityTab.tsx`: `requestId` filter, events, summary, error states.
5. `src/features/admin/pages/AdminDashboardPage.tsx`: orchestrates all admin fetches and mutation handlers.

Medium risk:

- `src/features/admin/components/BootcampAccessPanel.tsx`
- `src/features/admin/components/cp-analytics/CpAnalytics.tsx`
- `src/features/admin/components/cp-analytics/PointsControl.tsx`
- `src/features/admin/components/cp-analytics/TransactionLedger.tsx`
- `src/features/admin/components/dashboard/BroadcastTab.tsx`
- `src/features/admin/components/dashboard/InboxTab.tsx`
- `src/features/admin/components/dashboard/InstructorTab.tsx`
- `src/features/admin/components/dashboard/ZeroDayMarketTab.tsx`
- `src/features/admin/components/dashboard/QoseTab/index.tsx`
- `src/features/admin/pages/certificates/TemplatesPage.tsx`
- `src/features/admin/layouts/AdminLayout.tsx`
- `src/features/admin/components/layout/AdminSidebar.tsx`
- `src/features/admin/components/layout/AdminTopbar/AdminTopbar.tsx`
- `src/features/admin/components/layout/AdminTopbar/NotificationsDropdown.tsx`
- `src/features/admin/components/layout/AdminTopbar/MobileNotificationsSheet.tsx`
- `src/features/admin/components/layout/AdminTopbar/navGroups.ts`
- `src/features/admin/types/admin.types.ts`

Low risk:

- `src/features/admin/components/cp-analytics/BarChart.tsx`
- `src/features/admin/components/cp-analytics/utils.ts`
- `src/features/admin/components/cp-analytics/types.ts`
- `src/features/admin/components/dashboard/useTranslation.ts`
- `src/features/admin/components/layout/AdminTopbar/types.ts`
- `src/features/admin/constants/bootcampModules.ts`

### Test pattern to reuse

From `src/features/admin/components/dashboard/__tests__/OverviewTab.test.tsx`:

- Use Vitest `describe`, `it`, `expect`, and `vi`.
- Use Testing Library `render` and `screen`.
- Wrap components in `MemoryRouter`.
- Build safe data offline by parsing schemas from `@/core/services/responseSchemas` with `{}`.
- Pass props explicitly.
- Use `vi.fn()` for `onRetry`, `onNavigateTab`, and other callbacks.
- Use plain `.toBeTruthy()` and `.length` assertions. No jest-dom dependency is required.

From `src/features/student/components/dashboard/__tests__/renderDashboard.tsx`:

- Export a shared `renderAdminTab(ui)` helper that wraps `ui` in `MemoryRouter`.
- Mock `@/core/contexts/ToastContext` with `useToast: () => ({ addToast: vi.fn() })`.
- Mock `@/core/services/api` with `get`, `post`, `put`, `patch`, and `delete` as `vi.fn()`.
- Use `waitFor` for async-mounted components.
- `AuditLogTab` and `IncidentsTab` call `@/core/services/request` directly, so their tests must also mock `@/core/services/request`.

## 5. DUPLICATE IMAGES

### WebP plugin behavior

`vite-plugin-webp-conversion.ts` is configured in `vite.config.ts:28` as:

`webpConversion({ exclude: ['public/icons', 'public/favicon.png'] })`

- Converts `.png`, `.jpg`, and `.jpeg`.
- Uses Sharp WebP quality `80`.
- Recursively scans `public` and `src/assets`.
- Excludes `public/icons` and `public/favicon.png`.
- Skips conversion when a newer `.webp` sibling exists.
- Runs on Vite `buildStart`.
- In dev, watches `add` and `change` events.
- Writes a sibling `.webp` file in the same directory.
- Does not rewrite imports.
- Does not write directly to `dist`.
- Needs the original PNG/JPG/JPEG to generate the WebP.
- `public/assets` does not exist in the current tree.

### (a) Originals that code imports

All 24 are imported by `src/shared/learning/labBadges.ts:15-38`:

- `src/assets/badges/ad-enum.png`
- `src/assets/badges/api-security.png`
- `src/assets/badges/attack-paths.png`
- `src/assets/badges/automation.png`
- `src/assets/badges/burp-suite-101.png`
- `src/assets/badges/git-github-101.png`
- `src/assets/badges/kill-chain.png`
- `src/assets/badges/linux-terminal-101.png`
- `src/assets/badges/methodology.png`
- `src/assets/badges/networking-101.png`
- `src/assets/badges/network-security.png`
- `src/assets/badges/nmap-101.png`
- `src/assets/badges/osint.png`
- `src/assets/badges/passwords.png`
- `src/assets/badges/privesc.png`
- `src/assets/badges/python-for-hackers-101.png`
- `src/assets/badges/sql-injection.png`
- `src/assets/badges/web-access-control.png`
- `src/assets/badges/web-recon-101.png`
- `src/assets/badges/web-technologies-101.png`
- `src/assets/badges/wifi-fundamentals-101.png`
- `src/assets/badges/windows-cmd-101.png`
- `src/assets/badges/wireshark-101.png`
- `src/assets/badges/wlan-security.png`

Do not delete these originals. The WebP plugin needs them.

### (b) Originals with no code reference

- `src/assets/aksum/aksum-main-logo.png`
- `src/assets/backgrounds/hero-desktop.png`
- `src/assets/backgrounds/hero-mobile.png`
- `src/assets/bootcamp/HPB-logo.png`
- `src/assets/bootcamp/QOSE-Logo.png`
- `src/assets/icons/streak-icon.png`
- `src/assets/sekhmet/sekhmet-main-logo.png`
- `src/assets/shaka/shaka-main-logo.png`
- `src/assets/team/junior_pentester.jpeg`

Code references the WebP twin for seven of these: `aksum-main-logo.webp`, `hero-desktop.webp`, `hero-mobile.webp`, `HPB-logo.webp`, `QOSE-Logo.webp`, `sekhmet-main-logo.webp`, and `shaka-main-logo.webp`.

`streak-icon.webp` and `junior_pentester.webp` also have no code reference.

### (c) WebP files with no code reference

- `src/assets/badges/ad-enum.webp`
- `src/assets/badges/api-security.webp`
- `src/assets/badges/attack-paths.webp`
- `src/assets/badges/automation.webp`
- `src/assets/badges/burp-suite-101.webp`
- `src/assets/badges/git-github-101.webp`
- `src/assets/badges/kill-chain.webp`
- `src/assets/badges/linux-terminal-101.webp`
- `src/assets/badges/methodology.webp`
- `src/assets/badges/network-security.webp`
- `src/assets/badges/networking-101.webp`
- `src/assets/badges/nmap-101.webp`
- `src/assets/badges/osint.webp`
- `src/assets/badges/passwords.webp`
- `src/assets/badges/privesc.webp`
- `src/assets/badges/python-for-hackers-101.webp`
- `src/assets/badges/sql-injection.webp`
- `src/assets/badges/web-access-control.webp`
- `src/assets/badges/web-recon-101.webp`
- `src/assets/badges/web-technologies-101.webp`
- `src/assets/badges/wifi-fundamentals-101.webp`
- `src/assets/badges/windows-cmd-101.webp`
- `src/assets/badges/wireshark-101.webp`
- `src/assets/badges/wlan-security.webp`
- `src/assets/icons/streak-icon.webp`
- `src/assets/team/junior_pentester.webp`

### Out-of-scope paired images

The plugin also sees these pairs under `public/`, outside `public/assets`:

- `public/images/qyvora-ai-main-logo.png` and `public/images/qyvora-ai-main-logo.webp`
- `public/og-image.png` and `public/og-image.webp`

They are not included in groups (a), (b), or (c).
