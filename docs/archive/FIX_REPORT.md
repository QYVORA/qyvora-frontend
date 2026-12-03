ARCHIVED. See docs/APP-UI-SYSTEM.md, docs/COMPONENT_CATALOG.md, docs/MESSAGING_SYSTEM.md.

# FIX_REPORT

## Summary

This report records the frontend corrections from `CLAUDE_UI_AUDIT_DOC.md`.
The work used `docs/APP-UI-SYSTEM.md` as the main UI source.
The work did not redesign the product.
The work did not change terminal behavior, lab grading, payment logic, auth token logic, or backend services.
The work removed all lint warnings, build warnings, and known dependency advisories.
QYVORA AI stays BETA download only.
The agent made no commit.
The working tree is on `ci/fix-workflow-errors`, not `master`.

## Fixes by Phase

- Phase 1 (foundation): aligned heading rules, style tokens, lint rules, cards, and repeated typography. Key files: `AGENTS.md`, `src/styles/index.css`, `.eslintrc.cjs`, `eslint-plugins/qyvora-local/rules/no-legacy-app-style.cjs`, `src/shared/components/leaderboard/LeaderboardRow.tsx`.
- Phase 2 (shared components): added the component catalog and removed duplicate primitives. Key files: `docs/COMPONENT_CATALOG.md`, `src/shared/components/ui/Button.tsx`, `src/features/student/pages/UiKitPage.tsx`.
- Phase 3 (public pages): corrected headings, SEO metadata, widths, and form layout. Key files: `src/features/auth/components/AuthHero.tsx`, `src/features/marketing/pages/BlogsPage/BlogPostPage.tsx`, `public/404.html`.
- Phase 4 (dashboard polish): used shared primitives and removed stale comments. Key files: `src/features/student/pages/DashboardPage/index.tsx`, `src/features/student/pages/MarketplacePage.tsx`.
- Phase 5 (messaging): corrected admin and contact forms. Key files: `src/features/admin/components/dashboard/InboxTab.tsx`, `src/features/admin/components/dashboard/BroadcastTab.tsx`, `docs/MESSAGING_SYSTEM.md`.
- Phase 6 (API data safety): added response schemas and an AST test for request calls. Key files: `src/core/services/responseSchemas.ts`, `src/core/services/__tests__/apiDataSafety.test.ts`.
- Phase 7 (public consistency): corrected public headings, spacing, icons, widths, and AI beta presentation. Final CTA cards now use `wc-cta` so they do not span the full viewport. Dropdown cards now keep a stable height and position while users scroll. Key files: `src/features/marketing/components/bootcamp/BootcampFacts.tsx`, `src/features/marketing/pages/public/QyvoraAiBetaPage.tsx`, `src/shared/components/layout/AuthFormLayout.tsx`, `src/features/marketing/components/landing/blocks/FinalCtaBlock.tsx`, `src/features/marketing/components/programmes/ProgrammeCtaCard.tsx`, `src/shared/components/ui/Menu.tsx`, `src/shared/hooks/useAnchoredPosition.ts`.
- Phase 8 (accessibility): added focus rings, keyboard guards, labels, and live regions. Key files: `src/shared/components/learning/LearningCard.tsx`, `src/shared/components/ui/Card.tsx`, `src/features/student/components/layout/StudentSidebarRedesigned.tsx`.
- Phase 9 (documentation): aligned docs with the v2 UI contract and added missing guides. Key files: `docs/TYPOGRAPHY.md`, `docs/UI-PRINCIPLES.md`, `docs/PUBLIC_PAGE_CONTRACT.md`.
- Phase 10a (route parity): matched prerender routes and sitemap URLs. Key files: `vite.config.ts`, `src/prerender.tsx`, `public/sitemap.xml`, `src/prerender.test.ts`.
- Phase 10b (runtime bypass rules): replaced the broad bypass allowlist with marker rules and an explicit schema test. Key files: `src/core/services/__tests__/apiDataSafety.test.ts`, `src/core/services/responseSchemas.ts`, `docs/API_INTEGRATION.md`.
- Phase 11 (warning cleanup): replaced explicit `any` types with concrete types or narrowed `unknown` values, upgraded Vite and Tailwind to remove a build deprecation and dependency advisories, and removed Node storage and React `act` warnings from tests. Key files: `package.json`, `package-lock.json`, `src/shared/learning/utils/blockRegistry.ts`, `src/shared/learning/blocks/CommandChallengeBlock.tsx`, `src/test/setup.ts`, `src/core/contexts/__tests__/ToastContext.test.tsx`, `src/shared/components/walkthrough/WalkthroughStep.test.tsx`.

## Files Changed

- `git diff --stat` records 184 changed tracked paths, 6 new docs, and 2 deleted duplicate components.
- New docs: `docs/COMPONENT_CATALOG.md`, `docs/DASHBOARD_TREE.md`, `docs/MARKETING_MAP.md`, `docs/MESSAGING_SYSTEM.md`, `docs/NEW_FEATURE_RULE.md`, `docs/PUBLIC_PAGE_CONTRACT.md`.
- Deleted files: `src/shared/components/docs/InlineCode.tsx`, `src/shared/components/icons/StreakIcon.tsx`.
- Main style, lint, and dependency files: `src/styles/index.css`, `.eslintrc.cjs`, `package.json`, `package-lock.json`, `eslint-plugins/qyvora-local/rules/no-legacy-app-style.cjs`.
- Main API files: `src/core/services/responseSchemas.ts`, `src/core/services/__tests__/apiDataSafety.test.ts`, `docs/API_INTEGRATION.md`.
- Main route files: `vite.config.ts`, `src/prerender.tsx`, `src/prerender.test.ts`, `public/sitemap.xml`.
- Public, student, admin, and shared component files are listed in the phase notes above.

## Validation

- Final command: `git diff --check && npm run typecheck && npm run lint && npm test -- --reporter=dot && npm run build`.
- Final evidence: `/home/wsuits6/.local/share/opencode/tool-output/qyvora-final-validation.log`.
- `git diff --check`, typecheck, and lint passed with no diagnostic output. Evidence: `qyvora-final-validation.log:1-9`.
- Lint passed with 0 errors and 0 warnings. Evidence: `qyvora-final-validation.log:6-9`.
- Tests passed with 130 files, 709 tests passed, and 1 skipped. Evidence: `qyvora-final-validation.log:108-112`.
- Build passed with Vite `6.4.6`, no deprecation warnings, and 56 prerendered pages. Evidence: `qyvora-final-validation.log:117`, `:452-453`.
- `npm audit` passed with 0 vulnerabilities after the Vite upgrade.
- Route parity test confirms 56 prerender routes and 56 sitemap URLs. Evidence: `src/prerender.test.ts:71`.

## Remaining Issues

- `src/features/student/pages/UiKitPage.tsx:39` keeps a raw `h1` for the DEV-only UI kit page.
- Orphan tool-doc pages keep legacy display typography by design. Evidence: `src/app/router.tsx:32-34`.
- The test suite prints expected stderr diagnostics from malformed-response fallback tests and markdown parser warning tests. These do not fail validation.
- `npm install` may print an npm `allowScripts` notice for `core-js@3.50.0`. No new install-script approval was added.

## Rollback

- The agent made no commit.
- Restore tracked files with `git restore .`.
- Remove the six new docs only after review.
- Do not use `git clean` until untracked files are reviewed.
- Check out `master` only after the working tree is clean.
