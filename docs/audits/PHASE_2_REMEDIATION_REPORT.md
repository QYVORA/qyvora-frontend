# Phase 2 Remediation Report

## Scope

This report covers every finding in [`AUDIT_REPORT.md`](../archive/AUDIT_REPORT.md) and the latest landing hero CTA request.

The work used these rules:

- Keep the existing commit history.
- Preserve `continue_AI.sh`.
- Do not edit `.gitignore` or `dist/` directly.
- Do not change OTP, 2FA, payment, Paystack, or QOSE payment logic.
- Do not change behavior to hide a bug. Report the bug instead.
- Use ASD-STE-100 Simplified Technical English for user-facing text.

No approval stops were needed between Phase 2 tasks.

## Change summary

| Area | Result | Commit |
|---|---|---|
| Phase 1 audit | `AUDIT_REPORT.md` created (now `docs/archive/AUDIT_REPORT.md`) | `aae249ceb` |
| Shared `Button` contract | Violations fixed | `507142124` |
| Landing hero CTA | Refactor completed | `b69eb0e40` |
| Source maps | Production output now has no maps | `ed032c42d` |
| Duplicate documents | Duplicates archived and indexes updated | `7d184781c` |
| Duplicate tool data | Legacy data and pages retired | `008119d35` |
| Admin test gaps | Test coverage added | `9056d5d48` |
| Duplicate or unused images | Dead artifacts removed | `95371875d` |

## 1. Source maps

### Findings

- `vite.config.ts` set `sourcemap: 'hidden'` for every build.
- The configuration comment said maps should only exist in CI and staging, but the code did not enforce this.
- No map upload or private map storage step existed.
- Netlify deployed the whole `dist` directory. Catch-all redirects did not exclude `.map` files.
- `dist/assets` contained `219` map files.
- `219` built JavaScript files contained `sourceMappingURL` comments.
- `vite-plugin-sw-precache.ts` did not include map files.
- `vite-plugin-webp-conversion.ts` did not handle map files.
- No script in `scripts/` uploaded or published map files.

### Actions

- `vite.config.ts` now reads `VITE_ENABLE_SOURCEMAPS`.
- `build.sourcemap` is `'hidden'` only when the flag is exactly `'true'`. Otherwise it is `false`.
- `package.json` adds `build:debug` with `VITE_ENABLE_SOURCEMAPS=true`.
- `.github/workflows/frontend-ci.yml` sets the flag to `'true'` for CI Build and `'false'` for deploy.
- `netlify.toml` sets the flag to `false` for production and `true` for deploy previews and branch deploys.
- `docs/BUILD_PIPELINE.md` documents the private debugging workflow.

### Verification

- Production build: `0` `.map` files in `dist/assets`.
- Production build: `0` `sourceMappingURL` comments.
- Debug build: `219` `.map` files.
- Debug build: `sourceMappingURL` comments present.
- Service worker precache list contains no map files.
- Final production build passed.

### Status

Resolved. No map upload step was added because production must not publish maps.

## 2. Duplicate documents

### Findings

The audit identified duplicate and overlapping documents for the design system, component catalog, component states, learning V2, certificates, tool docs, and UI summaries.

### Actions

Moved 11 duplicate or superseded documents into `docs/archive/`. Each archived file starts with `ARCHIVED. See ...`.

Archived documents:

- `docs/DESIGN_SYSTEM.md`
- `docs/COMPLETE_UI_DESIGN_SYSTEM.md`
- `docs/UI_DESIGN_SYSTEM_AUDIT_SUMMARY.md`
- `docs/COMPONENTS.md`
- `docs/COMPONENT_ARCHITECTURE.md`
- `docs/COMPONENT_STATES.md`
- `docs/LEARNING_V2_SESSION_SUMMARY.md`
- `docs/LEARNING_OVERHAUL_SPEC.md`
- `docs/CERTIFICATE-REDESIGN-SUMMARY.md`
- `docs/DOCUMENTATION-UPDATE-SUMMARY.md`
- `docs/TOOL-DOCS-UPDATE-COMPLETE.md`

Updated active indexes and references:

- `AGENTS.md`
- `docs/README.md`
- `APP-UI-RESTYLE-AUDIT.md`
- `docs/BOOTCAMP.md`
- `docs/CERTIFICATES.md`
- `docs/COMPONENT_IMPLEMENTATION_GUIDE.md`
- `docs/DEVELOPER_RULES.md`
- `docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md`
- `docs/PAGE_PATTERNS.md`
- `docs/TOKENS.md`
- `docs/UI-PRINCIPLES.md`

Added `## Interaction states` to `docs/COMPONENT_IMPLEMENTATION_GUIDE.md`. This preserves the unique state matrix from the archived state documents.

Corrected stale guidance in `docs/TOKENS.md` and `docs/UI-PRINCIPLES.md`. The active rules now match `docs/APP-UI-SYSTEM.md` and the current code.

Cleaned `docs/LEARNING_SYSTEM.md`:

- Removed a duplicate `Learning System V2 Architecture` heading.
- Removed stale emoji status markers.
- Marked `LEARNING_V2_STATUS.md` as the source of truth for migration status.
- Changed the old phase list to a historical plan.

### Verification

- No active document under `docs/` links to a path under `docs/archive/`.
- Root historical reports still reference old paths. They are preserved as history and are not active indexes.
- Typecheck and lint passed after documentation changes.

### Status

Resolved.

## 3. Duplicate tool data

### Findings

- Active `/<tool>` routes render `ToolDocView` from `src/features/marketing/data/tools/<tool>.ts`.
- Thirteen legacy root `*Data.ts` files were imported only by unrouted `*Page.tsx` files.
- No legacy and active data pair was identical.
- Several pairs had stage drift.
- `sekhmet` had CLI flag drift: `--type` / `--executions` versus `--kind` / `--runs`.
- `toha3ee` had module count drift: `70` in the active doc versus `73` in the registry.
- `sundiata` had rule-order drift.
- `src/features/marketing/data/products/registry.ts` derives product data from `tools/registry.ts`. This overlap is intentional.

### Actions

Retired 13 legacy data files under `src/features/marketing/data/`:

`aksumData.ts`, `amanirenasData.ts`, `anansiData.ts`, `imhotepData.ts`, `jabariData.ts`, `kushData.ts`, `mansaData.ts`, `nzingaData.ts`, `sekhmetData.ts`, `shakaData.ts`, `sundiataData.ts`, `timbuktuData.ts`, and `toha3eeData.ts`.

Converted 13 unrouted public page files into `ToolDocView` wrappers that import the active documents:

`AksumPage.tsx`, `AmanirenasPage.tsx`, `AnansiPage.tsx`, `ImhotepPage.tsx`, `JabariPage.tsx`, `KushPage.tsx`, `MansaPage.tsx`, `NzingaPage.tsx`, `SekhmetPage.tsx`, `ShakaPage.tsx`, `SundiataPage.tsx`, `TimbuktuPage.tsx`, and `Toha3eePage.tsx`.

Kept tool identity in `src/features/marketing/data/tools/registry.ts`. Kept product grouping in `src/features/marketing/data/products/registry.ts`.

Reconciled active facts:

- TOHA3EE now uses `70 modules` in both the active document and the registry.
- SEKHMET keeps `--kind` and `--runs`. Legacy flags were removed with the legacy data.
- SUNDIATA keeps sorted rule identifiers and aligned summary text.
- SUNDIATA summary now states the eight-stage pipeline.

Added `src/features/marketing/data/tools/__tests__/toolDataConsistency.test.ts`.

### Verification

- No source file imports the removed legacy `*Data.ts` files.
- No source file imports the affected page files from outside their own definitions.
- The new consistency test passes.
- Full test suite, typecheck, lint, and build passed after this task.

### Status

Resolved.

## 4. Admin test gaps

### Findings

The audit identified untested admin dashboard surfaces, filters, pagination, row actions, token copy, validation, tab routing, notification flows, KPI math, and template isolation.

### Actions

Added a shared test helper:

- `src/features/admin/components/dashboard/__tests__/renderAdminTab.tsx`

Added tests:

- `src/features/admin/components/dashboard/__tests__/UsersTab.test.tsx`
- `src/features/admin/components/dashboard/__tests__/AuditLogTab.test.tsx`
- `src/features/admin/components/dashboard/__tests__/IncidentsTab.test.tsx`
- `src/features/admin/components/dashboard/__tests__/SecurityTab.test.tsx`
- `src/features/admin/layouts/__tests__/AdminLayout.test.tsx`
- `src/features/admin/components/layout/__tests__/AdminSidebar.test.tsx`
- `src/features/admin/components/layout/AdminTopbar/__tests__/AdminTopbar.test.tsx`
- `src/features/admin/pages/__tests__/AdminDashboardPage.test.tsx`
- `src/features/admin/components/cp-analytics/__tests__/CpAnalytics.test.tsx`
- `src/features/admin/components/__tests__/BootcampAccessPanel.test.tsx`
- `src/features/admin/pages/certificates/__tests__/TemplatesPage.test.tsx`

Coverage includes empty and error states, URL filters and pivots, pagination, row actions, copy token, validation, POST and PATCH payloads, tab routing, sidebar persistence, notifications, KPI math, ledger filters, and template isolation.

No production source file was changed for this task.

### Verification

- Targeted admin tests: `48` passed.
- Full suite after this task: `185` files, `959` passed, `1` skipped.
- Typecheck, lint, build, and `git diff --check` passed.

### Bugs found during test work

These bugs are reported and not fixed:

- `src/features/admin/pages/certificates/TemplatesPage.tsx` logs template saves to `console.log` and does not persist them. A save flow needs a product and backend decision.
- `src/features/admin/components/cp-analytics/CpAnalytics.tsx` can lose ledger search keystrokes while loading. A fix needs a behavior decision about input state and refresh timing.

### Status

Resolved for test coverage. Two product bugs remain reported.

## 5. Duplicate images

### Findings

- `vite-plugin-webp-conversion.ts` converts PNG, JPG, and JPEG files under `public` and `src/assets`.
- It writes sibling WebP files and does not rewrite imports.
- The 24 badge PNG files are imported directly by `src/shared/learning/labBadges.ts`.
- 24 badge WebP twins had no code reference.
- Nine original images under `src/assets` had no code reference.
- `streak-icon.webp` and `junior_pentester.webp` had no code reference.
- `public/images/qyvora-ai-main-logo.*` and `public/og-image.*` are paired images outside the audit groups.

### Actions

- Added `src/assets/badges` to the WebP conversion exclusion list in `vite.config.ts`.
- Kept all 24 imported badge PNG files.
- Removed 24 unreferenced badge WebP files.
- Removed unreferenced originals and twins:
  - `src/assets/aksum/aksum-main-logo.png`
  - `src/assets/bootcamp/HPB-logo.png`
  - `src/assets/bootcamp/QOSE-Logo.png`
  - `src/assets/icons/streak-icon.png`
  - `src/assets/icons/streak-icon.webp`
  - `src/assets/sekhmet/sekhmet-main-logo.png`
  - `src/assets/shaka/shaka-main-logo.png`
  - `src/assets/team/junior_pentester.jpeg`
  - `src/assets/team/junior_pentester.webp`
- Removed ignored local originals `src/assets/backgrounds/hero-desktop.png` and `src/assets/backgrounds/hero-mobile.png`. Their tracked WebP twins remain.
- Preserved `public/images/qyvora-ai-main-logo.png`, `public/images/qyvora-ai-main-logo.webp`, `public/og-image.png`, `public/og-image.webp`, PWA icons, and `src/assets/quiteRoot`.

### Verification

- Repo-wide reference checks found no code reference to removed files.
- A full build ran after deletion.
- `BADGE_WEBP_COUNT=0` after the build. The exclusion prevents regeneration.
- Typecheck, lint, full test suite, build, and `git diff --check` passed.

### Status

Resolved.

## Button contract and hero CTA

### Findings

The audit identified two shared `Button` contract violations. The landing hero CTA also needed a final order and action change.

### Actions

- `src/shared/components/ui/Button.tsx` now renders complex children correctly.
- Callers now pass `icon` and `trailingIcon` props instead of ad-hoc nested markup.
- `src/features/marketing/components/landing/blocks/HeroBlock.tsx` now puts `Register for Free` first and left. It uses `to="/register"`.
- The secondary CTA is `Continue with GitHub`. It uses `BrandGithubIcon` and `goToGithubAuth('/dashboard')`.
- The PWA install button was removed from the hero CTA row.
- `src/features/marketing/content/landingContent.ts` now uses the final two CTA labels and no longer defines `installCta`.
- Added `src/features/marketing/components/landing/blocks/__tests__/HeroBlock.test.tsx`.

### Verification

- Button fixes passed the full suite: `172` files, `905` passed, `1` skipped.
- Hero refactor passed the full suite: `173` files, `907` passed, `1` skipped.
- Hero tests passed: `2` passed.
- Typecheck, lint, and build passed after both changes.

### Status

Resolved.

## Final validation

The final tree passed these commands:

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run test` — `185` files, `959` passed, `1` skipped.
- `npm run build` — passed.
- `git diff --check` — passed.

Final production build status:

- Production source maps are disabled.
- `dist/assets` contains no `.map` files.
- Built JavaScript contains no `sourceMappingURL` comments.
- Service worker precache contains no map files.
- Prerender build completed successfully.

## Not modified by design

- `continue_AI.sh` remains untracked and unchanged.
- `.gitignore` was not edited.
- `dist/` was not edited directly.
- Root historical reports were preserved.
- `src/assets/quiteRoot` was not touched.
- OTP, 2FA, payment, Paystack, and QOSE payment logic were not changed.
- No application behavior was changed to hide a reported bug.

## Known limitations

- Real-browser desktop and mobile viewport checks were not run. No `playwright` or `puppeteer` dependency exists in the repository.
- Tool CLI facts were reconciled against active repository documents only. No external CLI execution was performed.
- The two admin bugs listed above remain open by design.
