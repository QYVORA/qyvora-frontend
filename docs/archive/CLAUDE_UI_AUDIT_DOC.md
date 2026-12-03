ARCHIVED. See docs/APP-UI-SYSTEM.md, docs/COMPONENT_CATALOG.md, docs/UI-PATTERN-INVENTORY.md.

# QYVORA Frontend UI Audit

Audit root: `/home/wsuits6/WORK/QYVORA/core/qyvora-frontend`

Audit mode: read-only UI/code audit. The only file written by this audit is this report. No application code, styles, routes, docs, or configuration were changed.

Environment notes:

- Requested branch: `master`. Actual branch during audit: `ci/fix-workflow-errors`. This is an environment mismatch, not an application finding.
- `git status --short` was clean before the report was written.
- The user-provided AI implementation path is `/home/wsuits6/WORK/QYVORA/products/QYVORA-AI`; it contains its own `AUDIT-*`, `docs`, `frameworks`, `platform`, `shared`, and `scripts` trees. That repository is outside this frontend audit. Inside this frontend, QYVORA AI exists only as `/beta/qyvora-ai`, download assets, and text references. The AI implementation itself was not audited here.

Severity key:

- **Broken** — a rule is violated in a way that affects correctness, accessibility, integrity, or user-visible completion.
- **Inconsistent** — behavior or presentation drifts from the documented system or from sibling pages/components.
- **Polish** — not functionally wrong, but a low-level visual/state/detail defect.

Evidence rule used throughout: every finding and implemented claim includes a repo-relative path, line, and short quote. Anything not directly verified is marked `not verified`.

---

## 1. Documented design system summary

### 1.1 Current authority

The active signed-in/app contract is App UI System v2. It explicitly applies to the whole site, not only app surfaces.

Proof:

- `docs/APP-UI-SYSTEM.md:3-4`: "Source of truth for **the whole site** — public marketing pages and the signed-in app share one rule set, one palette and one set of primitives."
- `docs/APP-UI-SYSTEM.md:8-11`: "The tokens live in `:root` in `src/styles/index.css`; there is no per-surface scope hook."
- `AGENTS.md:7`: "The signed-in app (`AppShell`, `AdminLayout`, `PublicProfilePage`) uses **App UI System v2**"
- `AGENTS.md:9`: "One global rule set in `:root` (`src/styles/index.css`) governs public and app surfaces; there is no per-surface scope hook."
- `AGENTS.md:16`: "Public marketing pages share the same system; do not reintroduce terminal-only chrome."

Documented v2 rules:

| Area | Documented rule | Proof |
|---|---|---|
| Navigation | `SiteTopbar` is the single bar; mobile uses one hamburger drawer; no bottom navigation. | `docs/APP-UI-SYSTEM.md:15-20`: "`SiteTopbar` is the single bar... `MobileMenu` is the one hamburger drawer. There is no bottom navigation." |
| Type | UI text is Ubuntu 400/500/700; code is JetBrains Mono. Headings are 700 sentence case. Never `font-display`, `font-black`, `tracking-widest`. | `docs/APP-UI-SYSTEM.md:24-32`: "UI text \| Ubuntu ... Body, labels, buttons, headings" and "Never use `font-display`, `font-black`, or `tracking-widest`." |
| Color | Accent `#06B66F`, `on-accent #000000`; no raw hex except documented exceptions. | `docs/APP-UI-SYSTEM.md:36-47`: "Accent is unchanged: `#06B66F` with `on-accent` `#000000`." |
| Radius | Cards/panels `rounded-2xl` 8px; controls `rounded-md` 6px; pills/avatars full. No `rounded-xl`/`rounded-3xl`. | `docs/APP-UI-SYSTEM.md:49-57`: "Cards/panels ... 8px", "Inputs/buttons/rows ... 6px", "Never mix in `rounded-xl` (12px) or `rounded-3xl`." |
| Primitives | Use shared `Button`, `Card`, `SectionCard`, `StatStrip`, `Input`, `Textarea`, `Select`, `Field`, `Switch`, `Toggle`, `Badge`, `Avatar`, `Menu`, tabs, `OptionTile`, `Breadcrumb`, `Progress`. | `docs/APP-UI-SYSTEM.md:59-72`: "Use the shared primitives, not bespoke markup:" |
| Layout | Fill viewport; no page-level `max-w-*`; one `TwoColumn`; canonical gutters. | `docs/APP-UI-SYSTEM.md:74-110`: "Content fills the viewport: `px-[var(--app-gutter,12px)]`, no page-level `max-w-*`." |
| Effects | Flat by default; no glow, gradient beams, dot-grid washes, hover scale, heavy shadows, or blur panels. | `docs/APP-UI-SYSTEM.md:162-167`: "Flat by default. No glow, gradient beams, dot-grid washes, hover scale, heavy `shadow-lg`/`shadow-2xl`, or `backdrop-blur` panels." |
| Accessibility | 44px targets, focus-visible accent outline, labelled inputs/errors, dialog labelling, skip link, `role="status"`. | `docs/APP-UI-SYSTEM.md:169-173`: "Unchanged and mandatory: 44px minimum touch targets..." |
| Lint | `no-legacy-app-style` fails migrated files reintroducing legacy classes. | `docs/APP-UI-SYSTEM.md:175-181`: "fails migrated files that reintroduce `font-display`, `font-black`, `tracking-widest`, `shadow-lg`, `shadow-2xl`, or `rounded-3xl`." |

### 1.2 Legacy documented rules still present

These docs are still in the repo and still describe an older terminal-born system. They conflict with v2 in typography, headings, radii, and page scope.

| Legacy doc | Rule | Proof |
|---|---|---|
| `docs/DESIGN_SYSTEM.md` | Legacy surfaces/radii/headings/buttons: cards 16px, buttons/inputs 12px, JetBrains Mono body, Space Grotesk headings, `font-black`, btn classes. | `docs/DESIGN_SYSTEM.md:20`: "JetBrains Mono monospace throughout." `docs/DESIGN_SYSTEM.md:27-32`: "cards/modals/panels `16px` ... buttons/inputs `12px`". `docs/DESIGN_SYSTEM.md:36-46`: "`btn-primary` ... all buttons `!rounded-xl`, `font-black`, `uppercase`, `tracking-[0.08em]`." |
| `docs/TOKENS.md` | Legacy token claim: public legacy surfaces; accent unchanged. | `docs/TOKENS.md:16-29`: mentions legacy surface values and calm family. |
| `docs/TYPOGRAPHY.md` | Legacy heading scale and `font-black`. | `docs/TYPOGRAPHY.md:26-36`: "headings `font-black`, Space Grotesk, never add `font-display`" (conflicts with v2's "never `font-display`, `font-black`"). |
| `docs/COMPONENT_STATES.md` | State contract: hover brightness, active scale, disabled opacity/focus outline, loading spinner. | `docs/COMPONENT_STATES.md:8-38`: states documented for buttons/inputs/cards. |
| `docs/COMPLETE_UI_DESIGN_SYSTEM.md` | Declares legacy "complete" system and public/app split that v2 removes. | `docs/COMPLETE_UI_DESIGN_SYSTEM.md:1-11`: "App surfaces v2 override, public legacy." |

**Inconsistent:** Documentation set contains two competing contracts. The code also contains both layers, so future work will keep drifting unless one doc set is retired or explicitly marked historical.

Proof of code-level coexistence:

- `src/styles/index.css:161`: `@apply bg-canvas text-text-primary font-mono ...` (global body mono).
- `src/styles/index.css:1393-1399`: `.type-display { font-family: var(--font-display); font-weight: 800; }`.
- `src/styles/index.css:1622-1624`: later override: "`--font-display: 'Ubuntu'... --font-sans: 'Ubuntu'...`".
- `src/styles/index.css:1679-1694`: `:root body { font-family: var(--font-sans); }` and headings are forced `font-weight: 700`.

### 1.3 Actual design system summary

Actual CSS has three layers: legacy theme tokens, calm/product tokens, and v2 app overrides.

| Area | Actual behavior | Proof |
|---|---|---|
| Accent | Single green `#06B66F`; multiple aliases present. | `src/styles/index.css:92-97`: "`--color-accent: #06B66F` ... `--color-on-accent: #000000`". |
| Dark surfaces | Legacy dark base is pure black; calm layer keeps canvas/surface/raised all black in dark mode. | `src/styles/index.css:87-91`: bg/canvas/card/elevated/alt all `#000000`. `src/styles/index.css:1216-1218`: "`--color-canvas: #000000; --color-surface: #000000; --color-surface-raised: #000000;`". |
| Motion | Canonical easing/duration tokens exist. | `src/styles/index.css:20-27`: "`--ease-smooth: cubic-bezier(0.22, 1, 0.36, 1)`", "`--dur-base: 260ms`". |
| Z-index | Full z-scale exists plus legacy duplicate names. | `src/styles/index.css:29-53`: z tokens from `--z-base: 0` to `--z-cursor: 2147483647`. `src/styles/index.css:55-79`: duplicate `--z-index-*` tokens. |
| Radius | v2 override aliases all controls to 6px and cards/dialogs to 8px. | `src/styles/index.css:1612-1616`: "`--radius-xl: 6px; /* controls... */ --radius-2xl: 8px; /* cards... */`". |
| Typography | Global type classes still use `font-display`/Space Grotesk, but `:root` overrides to Ubuntu and neutralizes uppercase/weight. | `src/styles/index.css:1400-1412`: `.type-h1/.type-h2` use `var(--font-display)`. `src/styles/index.css:1622-1624`, `:1679-1694`: app override. |
| Tap/focus | Controls get min-height 44px; focus-visible outline applies to button/a/input/textarea/select, not role-only controls. | `src/styles/index.css:423-438`: selector list and `outline: 2px solid var(--color-accent)`. |
| Reduced motion | CSS media query plus app `MotionConfig`. | `src/styles/index.css:503-511`: reduced-motion suppression. `src/app/App.tsx:68-70`: `<MotionConfig reducedMotion="user"...>`. |

**Broken:** The documented "one global rule set" is not matched by implementation. `src/styles/index.css` contains layered overrides and duplicated token families; some legacy classes still resolve to `font-display`, `font-black`, `tracking-widest`, heavy shadow, dot-grid, or `rounded-xl` outside the lint allowlist.

Proof:

- `src/shared/components/courses/markdown/typography.tsx:9`: "`mb-5 font-display text-3xl font-bold leading-tight tracking-tight ...`".
- `src/shared/components/ConsentBanner.tsx:105`: "`backdrop-blur-xl border-t ... rounded-2xl shadow-2xl`".
- `src/shared/components/ConsentBanner.tsx:192`: "`font-black uppercase tracking-widest`".
- `src/features/student/pages/MarketplacePage.tsx:202`: "`font-black uppercase tracking-widest`".
- `src/shared/components/ui/Card.tsx:190`: canonical `CardStat` uses "`rounded-xl`".
- `src/features/marketing/pages/public/QyvoraAiBetaPage.tsx:253`: "`drop-shadow-[0_0_28px_rgba(6,182,111,0.18)]`".

**Implemented:** The accent is consistent and tokenized.

Proof:

- `src/styles/index.css:92`: "`--color-accent: #06B66F`".
- `src/styles/index.css:1211`: "`--color-success: #06b66f`".
- `src/styles/index.css:1225`: "`--color-semantic-success: #06b66f`".
- `docs/APP-UI-SYSTEM.md:36`: "Accent is unchanged: `#06B66F` with `on-accent` `#000000`."

---

## 2. Route inventory

Source of truth: `src/app/router.tsx`. Admin path is obfuscated: `src/shared/utils/adminPath.ts:1`: "`ADMIN_PATH = atob('L21yLXJvYm90')`" → `/mr-robot`.

Totals:

| Metric | Count | Proof |
|---|---:|---|
| URL-bearing leaves | 105 | 42 public + 15 docs + 5 auth + 39 student + 2 standalone tools + 1 admin + 1 404. |
| Public/legal/blog/profile | 42 | `src/app/router.tsx:271-325` |
| Tool docs | 15 | `src/app/router.tsx:330-344` |
| Auth | 5 | `src/app/router.tsx:348-352` |
| Student dashboard | 39 | `src/app/router.tsx:360-410`, including DEV route + redirects. |
| Standalone student tools | 2 | `src/app/router.tsx:414-415` |
| Admin | 1 | `src/app/router.tsx:419` |
| Catch-all | 1 | `src/app/router.tsx:423` |
| Production `<Route>` elements | 109 | 110 `<Route` lines minus DEV-only `/dashboard/ui-kit`. |
| DEV-only route | 1 | `src/app/router.tsx:365-367`: "`path: '/dashboard/ui-kit'`" |
| Direct `Navigate` redirects | 10 | `src/app/router.tsx:287,294,319,369,374,406,407,408,409,410` |
| Pathless layout/guard routes | 4 | `src/app/router.tsx:256,329,359,418` |

Pathless layouts/guards:

| Line | Element | Proof |
|---|---|---|
| 256 | `PublicShell` | `src/app/router.tsx:256`: "`element={<PublicShell ..." |
| 329 | `DocsShell` | `src/app/router.tsx:329`: "`element={<DocsShell />}`" |
| 359 | `StudentShellGate` + `AppShell` | `src/app/router.tsx:359`: "`element={<StudentShellGate><AppShell /></StudentShellGate>}`" |
| 418 | `AdminShellGate` + `AdminLayout` | `src/app/router.tsx:418`: "`element={<AdminShellGate><AdminLayout /></AdminShellGate>}`" |

### 2.1 Public/legal/blog/profile routes — 42

All under `PublicShell` (`src/app/router.tsx:256-326`).

| Line | Path | Component / target | Prerender | Sitemap | noindex |
|---:|---|---|---|---|---|
| 271 | `/` | `LandingPage` | yes `:32` | yes `:4` | not set |
| 272 | `/terms` | `TermsPage` | yes `:72` | yes `:114` | not set |
| 275 | `/privacy` | `PrivacyPage` | yes `:73` | yes `:144` | not set |
| 276 | `/cookies` | `CookiePolicyPage` | yes `:74` | yes `:150` | not set |
| 277 | `/security` | `SecurityPage` | yes `:75` | yes `:156` | not set |
| 278 | `/refund-policy` | `RefundPolicyPage` | yes `:76` | yes `:162` | not set |
| 279 | `/accessibility` | `AccessibilityPage` | yes `:77` | yes `:168` | not set |
| 280 | `/acceptable-use` | `AcceptableUsePage` | yes `:78` | yes `:174` | not set |
| 283 | `/hpb` | `HpbPage` | yes `:33` | yes `:10` | not set |
| 284 | `/qose` | `QosePage` | yes `:34` | yes `:120` | not set |
| 285 | `/qose/payment/callback` | `QosePaymentResultPage` | no | no | yes: `QosePaymentResultPage.tsx:209` "`noindex`" |
| 286 | `/learn` | `LearnPage` | yes `:35` | yes `:16` | not set |
| 287 | `/courses` | redirect `/learn?tab=labs` | no | no | N/A |
| 288 | `/courses/:courseId` | `CoursePage` | dynamic | specific IDs | not verified per page |
| 289 | `/services` | `ServicesPage` | yes `:42` | yes `:94` | not set |
| 290 | `/services/basic-web-application-pentest` | `BasicPentestPage` | yes `:43` | yes `:130` | not set |
| 291 | `/services/standard-web-application-pentest` | `StandardPentestPage` | yes `:44` | yes `:136` | not set |
| 292 | `/services/employee-cybersecurity-bootcamp` | `EmployeeBootcampPage` | yes `:45` | yes `:142` | not set |
| 293 | `/leaderboard` | `LeaderboardPage` | yes `:64` | yes `:72` | not set |
| 294 | `/leaderboard/all` | redirect `/leaderboard` | yes `:65` | no | N/A |
| 295 | `/tools` | `ToolsIndexPage` | yes `:39` | yes `:106` | not set |
| 296 | `/about` | `AboutPage` | yes `:40` | yes `:126` | not set |
| 297 | `/zero-day-market` | `MarketPage` | yes `:47` | yes `:196` | not set |
| 298 | `/blogs` | `BlogsPage` | yes `:46` | yes `:100` | not set |
| 299 | `/team` | `TeamPage` | yes `:63` | yes `:66` | not set |
| 300 | `/leadership` | `LeadershipPage` | no | no | not set |
| 301 | `/simulations` | `SimulationsPage` | yes `:36` | yes `:112` | not set |
| 302 | `/simulations/:slug` | `SimulationPage` | specific slugs | specific slugs | not set |
| 303 | `/cp` | `CyberCoinPage` | yes `:62` | yes `:138` | not set |
| 304 | `/contact` | `ContactPage` | yes `:41` | yes `:132` | not set |
| 305 | `/faq` | `FaqPage` | yes `:66` | yes `:78` | not set |
| 306 | `/resources` | `ResourcesPage` | yes `:67` | yes `:84` | not set |
| 307 | `/changelog` | `ChangelogPage` | yes `:68` | yes `:90` | not set |
| 311 | `/credentials` | `CredentialsPage` | yes `:69` | yes `:96` | not set |
| 312 | `/status` | `StatusPage` | yes `:70` | yes `:102` | not set |
| 313 | `/sitemap` | `SitemapPage` | yes `:71` | yes `:108` | not set |
| 314 | `/beta/qyvora-ai` | `QyvoraAiBetaPage` | no | no | yes: `QyvoraAiBetaPage.tsx:198` |
| 315 | `/verify` | `VerifyPage` | no | no | yes: `VerifyPage.tsx:116` |
| 316 | `/verify/:credentialId` | `VerifyPage` | dynamic | no | yes: `VerifyPage.tsx:116` |
| 319 | `/blogs/hacker-protocol-book` | redirect `/blogs/hacker-protocol-bootcamp` | no | no | N/A |
| 322 | `/blogs/:slug` | `BlogPostPage` | 8 slugs | 8 slugs | not set |
| 325 | `/:handle` | `PublicProfilePage` | dynamic | no | not set |

### 2.2 Tool docs — 15

All under `DocsShell` and all render `toolDoc('<slug>')` (`src/app/router.tsx:41-45`).

Routes: `/anansi` `:330`, `/toha3ee` `:331`, `/jabari` `:332`, `/aksum` `:333`, `/shaka` `:334`, `/nzinga` `:335`, `/sekhmet` `:336`, `/mansa` `:337`, `/amanirenas` `:338`, `/amina` `:339`, `/sundiata` `:340`, `/timbuktu` `:341`, `/kush` `:342`, `/imhotep` `:343`, `/qyvora-common` `:344`.

Prerender proof: `vite.config.ts:48-61` covers every tool doc except `/amina`; `/amina` missing. `public/sitemap.xml` also omits `/amina` per project health audit. `/qyvora-common` is prerendered but lacks `routeContent`; proof: `src/prerender.tsx:38` census and project health audit.

### 2.3 Auth — 5

| Line | Path | Component | noindex |
|---:|---|---|---|
| 348 | `/login` | `LoginPage` | yes: `LoginPage.tsx:254` |
| 349 | `/register` | `RegisterPage` | redirects to login: `RegisterPage.tsx:13` "`navigate('/login...`" |
| 350 | `/auth/callback` | `AuthCallbackPage` | yes: `AuthCallbackPage.tsx:46` |
| 351 | `/change-password` | `ChangePasswordPage` | yes: `ChangePasswordPage.tsx:60` |
| 352 | `/mr-robot` | `LoginPage` | yes: `LoginPage.tsx:169` |

### 2.4 Student dashboard — 39

All under `StudentShellGate` + `AppShell` (`src/app/router.tsx:359-411`) except standalone tools.

| Line | Path | Component / target | Notes |
|---:|---|---|---|
| 360 | `/dashboard` | `DashboardPage` | noindex `DashboardPage/index.tsx:172` |
| 361 | `/dashboard/qose` | `QoseRegistrationPage` | noindex `QoseRegistrationPage.tsx:417` |
| 364 | `/dashboard/learning-v2-demo` | `LearningV2Demo` | no SEO/noindex found |
| 366 | `/dashboard/ui-kit` | `UiKitPage` | DEV-only `import.meta.env.DEV` |
| 369 | `/dashboard/bootcamps` | redirect `/dashboard/labs` | direct Navigate |
| 370 | `/dashboard/bootcamps/:bootcampId` | `BootcampOverviewRoute` | internal redirects `router.tsx:197-202` |
| 371 | `/dashboard/bootcamps/:bootcampId/modules/:moduleId/rooms/:roomId` | `BootcampRoomPage` | noindex `BootcampRoomPage/index.tsx:323,430` |
| 372 | `/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId` | `BootcampRoomPage` | noindex same |
| 374 | `/dashboard/courses` | redirect `/dashboard/labs` | direct Navigate |
| 375 | `/dashboard/courses/:courseId` | `CourseLessonPage` | noindex `CourseLessonPage/index.tsx:239` |
| 377 | `/dashboard/marketplace` | `MarketplacePage` | noindex `MarketplacePage.tsx:139` |
| 378 | `/dashboard/wallet` | `WalletPage` | noindex `WalletPage.tsx:66` |
| 380 | `/dashboard/profile` | `ProfilePage` | noindex `ProfilePage.tsx:121` |
| 381 | `/dashboard/profile/:username` | `ProfilePage` | noindex same |
| 382 | `/dashboard/certificates` | `CertificatesPage` | noindex `CertificatesPage/index.tsx:129` |
| 383 | `/dashboard/notifications` | `NotificationsPage` | success noindex `:115`; error branch missing noindex `:102` |
| 384 | `/dashboard/settings` | `SettingsPage` | noindex `SettingsPage.tsx:235` |
| 385 | `/dashboard/settings/:section` | `SettingsPage` | noindex same |
| 386 | `/dashboard/competitive` | `CompetitivePage` | noindex `CompetitivePage/index.tsx:41` |
| 387 | `/dashboard/networks` | `NetworksPage` | noindex `NetworksPage/index.tsx:71` |
| 390 | `/dashboard/labs` | `LabsPage` | noindex `LabsPage/index.tsx:194` |
| 391-403 | `/dashboard/labs/{privesc,passwords,sql-injection,osint,kill-chain,web-access-control,api-security,automation,methodology,network-security,wlan-security,ad-enum,attack-paths}` | individual lab pages | `LabPage.tsx:46,50` supports `noIndex`; individual props not exhaustively verified |
| 406 | `/bootcamps` | redirect `/dashboard/labs` | direct Navigate |
| 407 | `/marketplace` | redirect `/dashboard/marketplace` | direct Navigate |
| 408 | `/profile` | redirect `/dashboard/profile` | direct Navigate |
| 409 | `/notifications` | redirect `/dashboard/notifications` | direct Navigate |
| 410 | `/settings` | redirect `/dashboard/settings` | direct Navigate |

### 2.5 Standalone student tools, admin, catch-all

| Line | Path | Component | Notes |
|---:|---|---|---|
| 414 | `/dashboard/tools/terminal` | `TerminalToolPage` | no AppShell; noindex `TerminalToolPage.tsx:8` |
| 415 | `/dashboard/tools/network-visualizer` | `NetworkVizToolPage` | no AppShell; noindex `NetworkVizToolPage.tsx:8` |
| 419 | `/mr-robot/dashboard` | `AdminDashboardPage` | noindex `AdminDashboardPage.tsx:292` |
| 423 | `*` | `NotFoundPage` | noindex `NotFoundPage.tsx:16-20` |

Direct redirects: `src/app/router.tsx:287` `/courses` → `/learn?tab=labs`; `:294` `/leaderboard/all` → `/leaderboard`; `:319` `/blogs/hacker-protocol-book` → `/blogs/hacker-protocol-bootcamp`; `:369` `/dashboard/bootcamps` → `/dashboard/labs`; `:374` `/dashboard/courses` → `/dashboard/labs`; `:406` `/bootcamps` → `/dashboard/labs`; `:407` `/marketplace` → `/dashboard/marketplace`; `:408` `/profile` → `/dashboard/profile`; `:409` `/notifications` → `/dashboard/notifications`; `:410` `/settings` → `/dashboard/settings`.

---

## 3. Public page audit

Nine rules were checked. Mobile rule 9 is static-only: no Playwright/viewport suite for public pages was found; only `vitest.config.ts` and `src/shared/components/diagrams/utils/responsiveLayout.test.ts:107,115,145` test a diagram at 360px. Runtime 360/390/768 verification is **not verified**.

Legend: Y = yes, P = partial, N = no, N/A = redirect/non-page.

### 3.1 Shared public composition usage

| Component | Canonical definition | Used by | Bypassed by |
|---|---|---|---|
| `HeroBlock` | `src/features/marketing/components/landing/blocks/HeroBlock.tsx:26-98`; comment `:29-30` "one statement, one real proof point, one primary CTA and one secondary link". | Only `/`: `LandingPage/index.tsx:30`. | Every other page: `ProgrammeHeroCard` (`HpbPage.tsx:34`, `QosePage.tsx:89`), `PageHeader` (~25 pages), `DocHeader`, auth, blog, payment states, 404. |
| `SimpleHeading` | `src/shared/components/ui/SimpleHeading.tsx:38-144`. | `/services/*`: `ServiceDetailPage.tsx:64`; `/simulations/:slug`: `SimulationPage.tsx:75`. | Raw `<h2>`: `HpbPage.tsx:75`, `CyberCoinPage.tsx:57`, `ContactPage.tsx:147`, `QyvoraAiBetaPage.tsx:280`, `ToolDocView.tsx:72`. |
| `ProgrammeCtaCard` | `src/features/marketing/components/programmes/ProgrammeCtaCard.tsx:28-64`. | `/hpb` `HpbPage.tsx:255`; `/qose` `QosePage.tsx:406`; `/cp` `CyberCoinPage.tsx:240`. | Hand cards: `ServiceDetailPage.tsx:280`, `FaqPage.tsx:94`, `ResourcesPage.tsx:137`, `ChangelogPage.tsx:204`, `CredentialsPage.tsx:196`, `StatusPage.tsx:299`; blog `shared.tsx:97`; `LearnPage.tsx:217`. |
| `FinalCtaBlock` | `src/features/marketing/components/landing/blocks/FinalCtaBlock.tsx:6-42`. | Only `/`: `LandingPage/index.tsx:35`. | All non-landing pages. |
| `PublicContainer` | `src/shared/components/layout/PublicContainer.tsx:9-23`; `:20` "`w-full overflow-x-clip px-3 md:px-4 lg:px-6`". | Most PublicShell pages. | Landing blocks hand-roll gutters (`PathBlock.tsx:98`, `ProofBlock.tsx:45`, `ToolsResearchBlock.tsx:29`); `BlogPostPage.tsx:74,115,134`; docs `ToolDocView.tsx:57`; auth `AuthFormLayout.tsx:21,38`; 404 `NotFoundPage.tsx:13,22`. |
| `PublicFooter` | `src/shared/layouts/PublicFooter.tsx`; mounted by `PublicShell.tsx:27`. | All PublicShell routes. | Docs, auth, 404, admin intentionally outside PublicShell. |

### 3.2 Route matrix

| Route group | R1 hero | R2 hero scale | R3 shared final CTA | R4 order | R5 spacing | R6 container | R7 one h1 | R8 SEO | R9 mobile | Proof |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | P | P | Y | P | Y | P | Y | P | P | `LandingPage/index.tsx:24-35`: `<SEO>`, `HeroBlock` `:30`, `ProofBlock` `:33` before `ToolsResearchBlock` `:34`, `FinalCtaBlock` `:35`. Runtime/prerender description drift: `LandingPage/index.tsx:26` vs `src/prerender.tsx:41`. |
| `/hpb`, `/qose` | P | P | Y | P | Y | Y | Y | P | P | `HpbPage.tsx:34-63` and `QosePage.tsx:89-131` use `ProgrammeHeroCard`; CTA `HpbPage.tsx:255`, `QosePage.tsx:406`; `headingId` `HpbPage.tsx:35`, `QosePage.tsx:90`; descriptions drift `HpbPage.tsx:30` vs `src/prerender.tsx:472`. |
| `/qose/payment/callback` | N | N | N | N | P | P | Y | P | P | `QosePaymentResultPage.tsx:209` noindex; `:210-211` `mx-auto max-w-2xl`; conditional h1s `:217,246,258,271,359,372,390`; buttons `:460-461`. |
| `/learn` | P | P | N | P | Y | Y | Y | P | P | `LearnPage.tsx:138-142` PageHeader; lone Button `:217-221`. |
| `/services` | P | P | N | P | Y | Y | Y | P | P | `ServicesPage.tsx:14-28`; one action `:20`; no CTA card. |
| `/services/*` | P | P | N | N | Y | Y | Y | P | P | `ServiceDetailPage.tsx:40-55`, `SimpleHeading :64`, hand CTA `:280`, related content after CTA `:305`. |
| `/leaderboard` | P | P | N | P | Y | Y | Y | P | P | `LeaderboardPage.tsx:80-105`; PageHeader no actions; controls `min-h-[44px]` `:101-105`; no CTA. |
| `/tools` | P | P | N | P | Y | Y | Y | P | P | `ToolsIndexPage.tsx:79-94`; whitespace-nowrap chips `:101,112`. |
| `/about`, `/zero-day-market`, `/team`, `/leadership` | P | P | N | P | Y | Y | Y | P | P | `AboutPage.tsx:25-34`, `MarketPage.tsx:62-80`, `TeamPage.tsx:112-129`, `LeadershipPage.tsx:112-129`; no final CTA. |
| `/blogs` | P | P | N | P | Y | Y | Y | P | P | `BlogsPage.tsx:50` title "Blogs - QYVORA" vs `src/prerender.tsx:645` "Blog \| QYVORA"; chips `:71,82`. |
| `/simulations`, `/simulations/:slug` | P | P | N | P | Y | Y | Y | P | P | `SimulationsPage.tsx:19-36`; `SimulationPage.tsx:44-70` PageHeader + SimpleHeading `:75`; no final CTA. |
| `/cp` | P | P | Y | P | Y | Y | Y | P | P | `CyberCoinPage.tsx:26-48` uses PageHeader, not `ProgrammeHeroCard` despite `docs/BACKGROUNDS.md:100-102`; raw h2 `:57,113,175`; CTA `:240`. |
| `/contact`, `/faq`, `/resources`, `/changelog`, `/credentials`, `/status`, `/sitemap` | P | P | N/N hand | P | Y | Y | Y | P | P | `ContactPage.tsx:72-86`; `FaqPage.tsx:19-29` + hand CTA `:94`; `ResourcesPage.tsx:81-91` + `:137`; `ChangelogPage.tsx:33-43` + `:204`; `CredentialsPage.tsx:73-77` + `:196`; `StatusPage.tsx:136` + `:299`; `SitemapPage.tsx:90`. |
| `/beta/qyvora-ai` | P | P | N | P | Y | Y | Y | P | P | `QyvoraAiBetaPage.tsx:197-201` noindex; `:202-240` split grid and right card; PageHeader `:204-238`; glow `:253`; no final CTA. |
| `/verify`, `/verify/:credentialId` | P | P | N | P | Y | Y | Y | P | P | `VerifyPage.tsx:113-123` noindex + PageHeader; grid `:125`; ends `:332` with no CTA. |
| `/blogs/:slug` | N | N | P | P | N | P | Y | P | P | `BlogPostPage.tsx:63-70` SEO; hand header `:73-112`; h1 `:91`; raw gutters `:74,115,134`; mixed spacing `:73,134,158`. |
| `/:handle` | P | P | N | P | P | P | Y | P | P | `PublicProfilePage.tsx:151-153` SEO; `ProfileIdentityBlock.tsx:97` h1; `ProfileLayout.tsx:29,34`. |
| Legal pages | P | P | N | N | P | Y | Y | P | P | Shared `LegalDocumentPage.tsx:19-121`; pt/pb `:33,61`; small h2 `:68`; no CTA; `/terms` duplicates via `TermsContentSection.tsx:13-105`. |
| 15 tool docs | N | N | N | N | N | N | Y | Y | P | `ToolDocView.tsx:35` "single renderer"; `:57` `wc-prose mx-auto w-full px-4 py-10 md:px-6 md:py-14 lg:px-10`; `DocHeader.tsx:58` h1; SEO `:48-55`; doc shell "no footer" `DocsShell.tsx:20-23`. |
| `/login` | P | N | N/A | N/A | N | N | **N** | P | P | `LoginPage.tsx:246-257`; `AuthFormLayout.tsx:21` `h-dvh w-full overflow-hidden`, `:38` `md:max-w-[440px]`; two h1: `AuthHero.tsx:37` + `AuthForm.tsx:135`. |
| `/auth/callback` | N | N | N/A | N/A | N | N | **N** | P | P | `AuthCallbackPage.tsx:45-46`; conditional h1 `:54,71`; raw button `:60-66`. |
| `/change-password` | N | N | N/A | N/A | N | N | **N** | P | P | `ChangePasswordPage.tsx:59-61`; `ChangePasswordForm.tsx:28` h1 plus `AuthHero.tsx:37`. |
| Admin login | N | N | N/A | N/A | P | N | Y | P | P | `LoginPage.tsx:165-171`: "old simplified layout", `max-w-lg`, one h1 `:184`. |
| Admin dashboard | N/A | N/A | N/A | N/A | P | P | Y | P | P | `AdminDashboardPage.tsx:292-309`; `PageBody` `:294`; one PageHeader h1. |
| 404 | N | N | N | N | P | N | Y | P | P | `NotFoundPage.tsx:13,22,39`; h1 `text-2xl ... md:text-3xl` below documented min. |

### 3.3 Public rule-by-rule breakages

**Broken**

- Auth routes render two h1s on the same page: `AuthHero.tsx:37` plus `AuthForm.tsx:135/185`; also `AuthCallbackPage.tsx:54/71` and `ChangePasswordForm.tsx:28`. This violates one-h1-per-page.
- `/blogs/:slug` bypasses hero, spacing, and container rules: `BlogPostPage.tsx:73-112`, `:134`, `:158`.

**Inconsistent**

- Only `/` uses `HeroBlock` (`LandingPage/index.tsx:30`); `/hpb`/`/qose` use `ProgrammeHeroCard`, `/cp` uses PageHeader, and ~25 pages use compact `PageHeader`.
- Three h1 scales coexist: `HeroBlock.tsx:58` `text-4xl ... lg:text-6xl`; `PageHeader.tsx:63` `text-3xl ... lg:text-5xl`; `SimpleHeading.tsx:73-75` up to `xl:text-7xl`.
- Shared final CTA exists on only 4 pages; many others hand-roll cards or use lone buttons (`FaqPage.tsx:94`, `LearnPage.tsx:217`, `ServicesPage.tsx:21`).
- Landing puts proof before tools: `LandingPage/index.tsx:33-34`. Service detail puts CTA before related content: `ServiceDetailPage.tsx:280`, `:305`.
- Spacing drift: legal `pb-12 md:pb-16 lg:pb-20` (`LegalDocumentPage.tsx:61`), docs `py-10 md:py-14` (`ToolDocView.tsx:57,64`), blog mixed spacing (`BlogPostPage.tsx:73,134,158`), auth `h-dvh` (`AuthFormLayout.tsx:21`).
- SEO drift: runtime/prerender title/description mismatches at `BlogsPage.tsx:50` vs `src/prerender.tsx:645`, `LandingPage/index.tsx:26` vs `src/prerender.tsx:41`, `HpbPage.tsx:30` vs `src/prerender.tsx:472`, `TermsPage/index.tsx:10` vs `src/prerender.tsx:1512`.

**Polish**

- QOSE registration form may be narrow inside the CTA card: `QoseRegistrationForm.tsx:89` "`space-y-4`" with no `w-full` inside `ProgrammeCtaCard.tsx:58` "`justify-center`".
- `whitespace-nowrap` chip risks: `BlogsPage.tsx:71,82`; `ToolsIndexPage.tsx:101,112`.
- 404 h1 below scale: `NotFoundPage.tsx:39`.
- Beta glow: `QyvoraAiBetaPage.tsx:253`.

**Implemented**

- `/hpb` is the best contract reference: `HpbPage.tsx:26-280` composes `ProgrammeHeroCard` `:34-63`, `ProgrammeCtaCard` `:255-272`, `PublicContainer` `:33`, one h1 via `headingId` `:35`, consistent spacing `:70,117,165,230`, mobile-first grids `:83,102,231`.
- Tool docs share one renderer: `ToolDocView.tsx:35` "single renderer for every tool documentation page"; SEO and prerender share `getToolSeo` (`ToolDocView.tsx:48-55`, `src/prerender.tsx:1595-1602`).
- Intentional noindex pages are marked: `QyvoraAiBetaPage.tsx:198`, `VerifyPage.tsx:116`, `QosePaymentResultPage.tsx:209`, `LoginPage.tsx:254`, `AuthCallbackPage.tsx:46`, `ChangePasswordPage.tsx:60`.

---

## 4. Signed-in app / dashboard audit

Rule source: `docs/APP-UI-SYSTEM.md`, `AGENTS.md`, `docs/SEO.md`.

### 4.1 Coverage matrix

| Route/page area | Header/h1 | Cards / learning | Shell / nav | noindex | Notes / proof |
|---|---|---|---|---|---|
| `/dashboard` | **No h1/PageHeader found** | `Card` `:179,259` | AppShell; no rail/bottom nav | yes `:172` | `DashboardPage/index.tsx:169-176` hand-rolled. |
| `/dashboard/labs` | `PageHeader hideText`; sr-only h1 | `LearningCard` `:239` | AppShell | yes `:191-195` | `LabsPage/index.tsx:197-213`. |
| Bootcamp room | `LearningHero` h1; error branch no hero/h1 | `LearningTaskAccordion` `:475`; raw `rounded-lg :486` | AppShell | yes `:320-323,427-430` | `BootcampRoomPage/index.tsx:316-355,441`. |
| Course lesson | `LearningHero` h1 | `LearningTaskAccordion` `:277-284` | AppShell | yes `:239` | `CourseLessonPage/index.tsx:252`. |
| Lab walkthrough | `LearningHero` h1 | `WalkthroughLayout`, accordion; raw `rounded-lg :229,239,401` | AppShell | via `LabPage` | `LabPage.tsx:46,50`; `WalkthroughLayout.tsx:197`. |
| Profile | `ProfileIdentityBlock` h1 | `ProfileMetricsStrip`, `SectionCard` | AppShell | yes `:121` | `ProfilePage.tsx:128,196`. |
| Marketplace | `PageHeader hideText` | hand cards | AppShell | yes `:139` | `MarketplacePage.tsx:141-145`; raw input `:192`. |
| Wallet | `PageHeader hideText` | cards | AppShell | yes `:66` | `WalletPage.tsx:68`. |
| Certificates | `PageHeader hideText` | cards/dialog | AppShell | yes `:129` | `CertificatesPage/index.tsx:133-137,248`. |
| Notifications | `PageHeader hideText` | cards | AppShell | success yes `:115`, **error no** `:102` | `NotificationsPage.tsx:102,115,118-122`. |
| Settings | `PageHeader` | v2 primitives | AppShell | yes `:235` | `SettingsPage.tsx:229-235`; local `Toggle` `:40`. |
| Competitive / Networks | `PageHeader hideText` | cards | AppShell | yes `:41`, `:71` | hand container `CompetitivePage/index.tsx:43`, `NetworksPage/index.tsx:73`. |
| QOSE signed-in registration | mixed | generic cards; no `LearningCard` | AppShell | yes `:417` | `QoseRegistrationPage.tsx`; `QoseCoursePage/index.tsx:212,232`. |
| Standalone tools | tool UI | sim interactives | no AppShell | yes | `TerminalToolPage.tsx:8`, `NetworkVizToolPage.tsx:8`. |

### 4.2 Broken

- App surfaces still use banned `font-black`, `font-display`, `tracking-widest`. Canon: `docs/APP-UI-SYSTEM.md:29-32` "Never use `font-display`, `font-black`, or `tracking-widest`." Examples:
  - `MarketplacePage.tsx:202,214,258,271,279,289,307`.
  - `CertificatesPage/index.tsx:175,186,196`.
  - `NetworksPage/index.tsx:29,120,124,128,132,157,189`.
  - `CompetitivePage/index.tsx:73,99,130,138`.
  - `BootcampCoursePage/index.tsx:144`.
  - `LearningV2Demo.tsx:174,178`.
  - Labs: `PrivescLab/index.tsx:111`, `KillChainLab/index.tsx:159,224`, `WebLabPage/index.tsx:123,188`, `PasswordLab/index.tsx:169`, `OsintLab/index.tsx:133,197`, `SqlInjectionLab/index.tsx:116,180`.
  - QOSE: `QoseRegistrationPage.tsx:109,184,497,530,536,542`.
- Banned `rounded-xl` remains on controls/cards: `src/shared/components/ui/Card.tsx:190`; `MarketplacePage.tsx:192,202,214,279,289,342`; `CompetitivePage/index.tsx:73,118,130`; `NetworksPage/index.tsx:178`; `StudentSidebarRedesigned.tsx:325,349,359,373,398`. Canon: `docs/APP-UI-SYSTEM.md:57` "Never mix in `rounded-xl` (12px) or `rounded-3xl`."
- Walkthrough markdown typography violates required blog-matching style: `src/shared/components/courses/markdown/typography.tsx:4-5` "`font-sans ... leading-7`", `:9,12,15` `font-display`, `:17` `font-black uppercase tracking-[0.18em]`. Required: `AGENTS.md:73-77` body `font-mono leading-[2] md:leading-[2.2]`, headings `font-black uppercase tracking-tight`; blog reference `BlogsPage/shared.tsx:14-29`.
- Conflicting specs: `docs/APP-UI-SYSTEM.md:29-32` forbids `font-black`; `AGENTS.md:73-77` mandates walkthrough `font-black`. Implementation cannot satisfy both.
- Missing `noindex` on Notifications error branch: `NotificationsPage.tsx:102` `<SEO ... />` vs `:115` `<SEO ... noindex />`.
- Missing `noindex` on signed-in demo: `router.tsx:364` `/dashboard/learning-v2-demo`; `LearningV2Demo.tsx:178` raw h1; no SEO found. DEV ui-kit also lacks noindex (`UiKitPage.tsx:30`) but is DEV-only.
- Dashboard lacks h1: `DashboardPage/index.tsx:172` SEO, `:176` PageBody, `:190` TwoColumn; no PageHeader/h1 found. Canonical h1 pattern: `PageHeader.tsx:38-51,61-66`.
- QOSE learning items use generic `Card`, not canonical `LearningCard`: `QoseCoursePage/index.tsx:4-8` imports generic UI, `:212` `<Card ...>`, `:232` module wrapper; canon `AGENTS.md` Learning Cards rule.
- Production `any` remains despite policy: `.eslintrc.cjs:63` "'@typescript-eslint/no-explicit-any': 'off'"; examples `MarketplacePage.tsx:30,39,58,59,70,85,94,122`, `BootcampRoomPage/index.tsx:100,157,198`, `BootcampCoursePage/index.tsx:91-93`, `NotificationsPage.tsx:23`, `SettingsPage.tsx:95,148,184,212`, `QoseRegistrationPage.tsx:318,348,366`.
- API client bypass: `MarketplacePage.tsx:5-6` imports helpers, `:98-103` uses `const base = API_BASE_URL`, `const token = getAccessToken()`, `await fetch(...)` instead of validating `request`.
- Data-safety guard misses page-level `fetch`: `src/core/services/__tests__/apiDataSafety.test.ts:28-29,34-45,47-54` scans service/hook imports only.

### 4.3 Inconsistent

- `AppShell` docs say no desktop rail, but shell still imports/renders mobile drawer `StudentSidebarRedesigned`: `AppShell.tsx:18-28` comment, `:4` import, `:97-101` mount; drawer is `lg:hidden` at `StudentSidebarRedesigned.tsx:455-457`.
- Stale fixed-rail/bottom-nav comments: `PageBody.tsx:14-18`, `router.tsx:214-218`, `:355-358`, `ScrollToTop.tsx:5-7`.
- Drawer naming drift: `docs/APP-UI-SYSTEM.md:19` says `MobileMenu` is the one drawer, but app uses `StudentSidebarRedesigned` (`AppShell.tsx:98-101`).
- Bootcamp overview promises `LearningTaskAccordion` but uses `LearningAccordion`: `BootcampCoursePage/index.tsx:26-28` comment, `:14` import, `:232-236` usage.
- Hand-rolled containers: `CompetitivePage/index.tsx:43` and `NetworksPage/index.tsx:73` use `w-full px-3 ...` instead of `PageBody` (`PageBody.tsx:21-27`).
- Marketplace raw input with `rounded-xl`: `MarketplacePage.tsx:192`; canon `Input` (`docs/APP-UI-SYSTEM.md:61-69`).
- Lint guard partial: `eslint-plugins/qyvora-local/rules/no-legacy-app-style.cjs:6-8,10-48,109`; `rounded-xl` is not in banned list.

### 4.4 Polish

- `PageHeader hideText` is intentional and accessible because h1 is `sr-only`; proof `PageHeader.tsx:16-21,38-51`. Used on marketplace, wallet, labs, certificates, notifications, competitive, networks.
- Non-page `max-w-*` instances are acceptable: `CertificatesPage/index.tsx:248`, `PageHeader.tsx:57`, `LearningHero.tsx:93`.
- DEV ui-kit raw h1 is low priority because route is gated: `router.tsx:365-367`.

### 4.5 Implemented

- Single AppShell wraps all signed-in routes; standalone tools bypass AppShell intentionally: `router.tsx:24-27,354-415`.
- `StudentDesktopTopbar` is a thin wrapper over shared `SiteTopbar`: `StudentDesktopTopbar.tsx:7,19-41,57-60`; `SiteTopbar.tsx:87-88,95`.
- No bottom nav or removed walkthrough toolbars were found; `ScrollToTop.tsx:5-7` resets scroll only.
- Mobile drawer exists as one full-screen dialog: `AppShell.tsx:91-101`; `StudentSidebarRedesigned.tsx:455-463`.
- Core signed-in routes have noindex: proofs listed in §4.1.
- Learning shell and accordions are present: `LearningHero.tsx:28-31,89-91`; `LearningWorkspaceShell.tsx:41-48`; `CourseLessonPage/index.tsx:277-284`; `BootcampRoomPage/index.tsx:475`; `WalkthroughLayout.tsx:12-13,293`.
- Continuous lab reading and compact command blocks exist: `WalkthroughLayout.tsx:92-106`, `LearningContentRenderer.tsx:31-42`, `StepParts.tsx:24-37`.
- Centralized page loading is used; no skeleton components found: `DashboardPage/index.tsx:166`, `MarketplacePage.tsx:134`, `CertificatesPage/index.tsx:121`, `SettingsPage.tsx:229`, and lab pages.

---

## 5. Shared component and pattern census

Scope: `src/shared/components`, 244 non-test component source files. Usage metric `U = imports + JSX tags` across `src/**/*.ts(x)` including tests; self-file tags excluded. `I/T/U` = imports / tags / total. `Bypass=Y` means at least one duplicate or hand-rolled equivalent is evidenced.

### 5.1 Top 25 by usage

| # | Component | I/T/U | Proof |
|---:|---|---:|---|
| 1 | `ui/Button.tsx` | 100/227/327 | `OverviewTab.tsx:2` imports `Button`; `:65` `<Button variant="secondary" size="sm" onClick={onRetry}>` |
| 2 | `ui/Card.tsx` | 44/107/151 | `QoseTab/index.tsx:3` imports `Card`; `:154` `<Card className="p-6 text-center">` |
| 3 | `SEO.tsx` | 60/68/128 | `AdminDashboardPage.tsx:4` imports `SEO`; `:292` `<SEO ... noindex />` |
| 4 | `tools/ToolDocSection.tsx` | 13/75/88 | `AksumPage.tsx:11` imports; `:74` `<ToolDocSection` |
| 5 | `ui/Dialog.tsx` | 41/44/85 | `BroadcastTab.tsx:6` imports `ConfirmDialog`; `:133` `<ConfirmDialog` |
| 6 | `ui/PageHeader.tsx` | 36/37/73 | `AdminDashboardPage.tsx:5` imports; `:295` `<PageHeader` |
| 7 | `CodeBlock.tsx` | 19/45/64 | `ToolInstallModal.tsx:12` imports; `:222` `<CodeBlock code={command} lang="sh" copyable />` |
| 8 | `layout/PublicContainer.tsx` | 29/31/60 | `ServiceDetailPage.tsx:9` imports; `:40` `<PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">` |
| 9 | `ui/Input.tsx` | 19/40/59 | `TemplatesPage.tsx:5` imports; `:149` `<Input` |
| 10 | `ui/Badge.tsx` | 16/42/58 | `IncidentsTab.tsx:7` imports; `:258` `<Badge variant={SEVERITY_VARIANT[incident.severity]}>` |
| 11 | `ScrollReveal.tsx` | 16/40/56 | `FinalCtaBlock.tsx:3` imports; `:16` `<ScrollReveal>` |
| 12 | `diagrams/nodes/BaseNode.tsx` | 6/49/55 | `CryptoNodes.tsx:22` imports; `:28` `<BaseNode ... />` |
| 13 | `CpLogo.tsx` | 17/23/40 | `TransactionLedger.tsx:5` imports; `:125` `<CpLogo className="w-3 h-3" />` |
| 14 | `ui/EmptyState.tsx` | 15/25/40 | `InboxTab.tsx:8` imports; `:144` `<EmptyState ... />` |
| 15 | `ui/SectionCard.tsx` | 11/28/39 | `ActivityTimeline.tsx:9` imports; `:44` `<SectionCard title="Recent activity" ...>` |
| 16 | `ui/ErrorState.tsx` | 15/18/33 | `BootcampAccessPanel.tsx:5` imports; `:52` `<ErrorState ... />` |
| 17 | `ui/Menu.tsx` | 9/23/32 | `AvatarMenu.tsx:21` imports; `:88` `<Menu` |
| 18 | `ui/DottedMapOverlay.tsx` | 14/14/28 | `ServiceDetailPage.tsx:6` imports; `:281` `<DottedMapOverlay className="rounded-2xl" />` |
| 19 | `walkthrough/WalkthroughStep.tsx` | 8/19/27 | `KillChainLab/index.tsx:3` imports; `:201` `<WalkthroughStep` |
| 20 | `tools/ToolDocHero.tsx` | 13/13/26 | `AksumPage.tsx:11` imports; `:45` `<ToolDocHero` |
| 21 | `tools/ToolDocPage.tsx` | 13/13/26 | `AksumPage.tsx:11` imports; `:35` `<ToolDocPage` |
| 22 | `tools/ToolQuickStart.tsx` | 13/13/26 | `AksumPage.tsx:11` imports; `:365` `<ToolQuickStart` |
| 23 | `learning/LearningCard.tsx` | 11/14/25 | `FeaturedLearningBlock.tsx:10` imports; `:107` `<LearningCard` |
| 24 | `dashboard/StatCard.tsx` | 5/19/24 | `BootcampAccessPanel.tsx:4` imports; `:69` `<StatCard ... />` |
| 25 | `HpbAvatar.tsx` | 11/12/23 | `FeaturedLearningBlock.tsx:11` imports; `:70` `<HpbAvatar variant="phase5" ... />` |

### 5.2 Required v2 primitives

| Primitive | File | Per-name I/T/U | Proof |
|---|---|---:|---|
| `Button` | `ui/Button.tsx` | 100/227/327 | `NotFoundPage.tsx:3` imports; `:47` `<Button` |
| `Card` | `ui/Card.tsx` | 43/105/148 | `RankLevelCard.tsx:2` imports; `:33` `<Card tone="feature" ...>` |
| `CardBase`, `CardMedia`, `CardStat` | `ui/Card.tsx` | 0/0/0 | Exported but no import/tag found; `Card.tsx` file U=151. |
| `Metric` | `ui/Card.tsx` | 1/2/3 | `ProofBlock.tsx:4` imports; `:68` `<Metric` |
| `SectionCard` | `ui/SectionCard.tsx` | 11/28/39 | `ActivityTimeline.tsx:9` imports; `:44` `<SectionCard ...>` |
| `StatStrip` | `ui/StatStrip.tsx` | 3/4/7 | `ProfileMetricsStrip.tsx:2` imports; `:14` `<StatStrip cells={metrics} ...>` |
| `Input` | `ui/Input.tsx` | 19/40/59 | `DocsSidebar.tsx:5` imports; `:153` `<Input` |
| `Field`, `FieldGrid` | `ui/Field.tsx` | 1/4/5 and 1/1/2 | `UiKitPage.tsx:52` `<Field ...>`, `:85` `<FieldGrid ...>` |
| `Select` | `ui/Select.tsx` | 3/3/6 | `TemplatesPage.tsx:6` imports; `:191` `<Select` |
| `Textarea` | `ui/Textarea.tsx` | 2/2/4 | `PracticalExamPanel.tsx:5` imports; `:96` `<Textarea` |
| `Switch` | `ui/Switch.tsx` | 2/2/4 | `SettingsPage.tsx:9` imports; `:41` `<Switch ...>` |
| `Toggle` | `ui/Toggle.tsx` | 4/6/10 | `GithubConnectionCard.tsx:5` imports; `:108` `<Toggle` |
| `Badge` | `ui/Badge.tsx` | 16/42/58 | `AvatarMenu.tsx:21` imports; `:104` `<Badge variant="accent" pill>` |
| `Menu` family | `ui/Menu.tsx` | file 32 | `NavDropdown.tsx:5` imports; `AvatarMenu.tsx:120` `<MenuItem ...>` |
| `Avatar` | `ui/Avatar.tsx` | 4/5/9 | `AvatarMenu.tsx:75` `<Avatar name={userDisplayName} size={40} />` |
| `FilterTabs`, `SegmentedTabs`, `UnderlineTabs`, `OptionTile` | respective files | 4/2/6/3 | `NewLabsCard.tsx:62`, `UiKitPage.tsx:135,92`, `AchievementsSection.tsx:148`. |
| `PageHeader` | `ui/PageHeader.tsx` | 36/37/73 | `AdminDashboardPage.tsx:295` `<PageHeader` |
| `PageBody` | `layout/PageBody.tsx` | 10/12/22 | `ProfileLayout.tsx:34` `<PageBody className="!pt-0">` |
| `PageLoader` | `PageLoader.tsx` | direct 0/0/0; file U=12 | `App.tsx:27` imports `PageLoadingProvider`; `:85` `<PageLoadingProvider>`; `router.tsx:141,158` PageRouteReady. |

**Inconsistent:** Canonical primitives exist but are unevenly adopted. `CardBase`, `CardMedia`, and `CardStat` are unused; `Field`, `Select`, `Textarea`, `Switch`, `OptionTile`, `SegmentedTabs`, and `FilterTabs` usage is very low.

### 5.3 Learning primitives

| Primitive | File | I/T/U | Proof |
|---|---|---:|---|
| `LearningCard` | `learning/LearningCard.tsx` | 8/10/18; file 25 | `RelatedContent.tsx:6` imports; `:42` `<LearningCard` |
| `DifficultyBadge` | same | 3/4/7 | `LearningAccordion.tsx:7` imports; `:245` `<DifficultyBadge ...>` |
| `LearningTaskAccordion` | `learning/LearningTaskAccordion.tsx` | 4/4/8 | `WalkthroughLayout.tsx:12` imports; `:293` `<LearningTaskAccordion` |
| `LearningAccordion` | `learning/LearningAccordion.tsx` | 8/11/19 | `SqlInjectionLab/index.tsx:6` imports; `:105` `<LearningAccordion` |

### 5.4 Duplicate definitions

| Shared definition | Duplicate | Proof |
|---|---|---|
| `CodeBlock` | `BlogsPage/shared.tsx` `CodeBlock` | `CodeBlock.tsx:209` "const CodeBlock"; `BlogsPage/shared.tsx:36` "export const CodeBlock =" |
| `Heading` | `BlogsPage/shared.tsx` `Heading` | `courses/markdown/typography.tsx:20`; `BlogsPage/shared.tsx:14` |
| `InlineCode` | `docs/InlineCode.tsx` | `courses/markdown/InlineCode.tsx:6`; `docs/InlineCode.tsx:19` |
| `OutputBlock` | `BlogsPage/shared.tsx` `OutputBlock` | `blog/OutputBlock.tsx:3`; `BlogsPage/shared.tsx:44` |
| `StatCard` | `BlogsPage/shared.tsx` `StatCard` | `dashboard/StatCard.tsx:32`; `BlogsPage/shared.tsx:48` |
| `StreakIcon` | `icons/StreakIcon.tsx` | `StreakIcon.tsx:22`; `icons/StreakIcon.tsx:13`; used `LeaderboardRow.tsx:100`. |
| `Toggle` | `SettingsPage.tsx` local Toggle | `ui/Toggle.tsx:15`; `SettingsPage.tsx:40` |
| `EmptyState` | `MyLearningCard.tsx` local EmptyState | `ui/EmptyState.tsx:17`; `MyLearningCard.tsx:222` |
| `Diagram` | `DiagramBlock.tsx` lazy local Diagram | `diagrams/Diagram.tsx:32`; `DiagramBlock.tsx:15` |
| `SocialLinks` | `LeadershipPage.tsx` local SocialLinks | `profile/SocialLinks.tsx:28`; `LeadershipPage.tsx:19` |
| `DeviceNode` | tools network `DeviceNode.tsx` | `NetworkNodes.tsx:109`; `features/.../network/DeviceNode.tsx:9` |

### 5.5 Raw bypasses

Raw `<button>` count: 96 in `src/shared/components` non-test files; 318 in all non-test `src/**/*.tsx`. Documented exceptions live at `docs/UI-PATTERN-INVENTORY.md:107-115`.

Undocumented examples:

| Pattern | Proof |
|---|---|
| Achievement CTAs | `profile/AchievementBadge.tsx:70`, `AchievementDetails.tsx:39`, `AchievementsSection.tsx:213` all `<button`. |
| Share/consent popups | `ShareProfile.tsx:80,107`; `ConsentBanner.tsx:127,190,198,204`. |
| Community/celebration overlays | `CommunityPopup.tsx:106,154`; `CelebrationModal.tsx:176`. |
| Suggestions/error fallback | `HandleSuggestions.tsx:69,87`; `ErrorBoundary.tsx:118,126`. |
| Scenario/pagination/install | `ScenarioCard.tsx:19`; `BatchPagination.tsx:22,34,47`; `PwaInstallButton.tsx:96`. |
| Learning nav/cards | `LearningNav.tsx:48,65,72,94`; `LearningCurriculumTree.tsx:140`; `FocusedStepList.tsx:55`; `StepNumberHeader.tsx:39`. |
| Raw form controls | `ProfileEditForm.tsx:117,131,154,170,184,204,219,233` plus manual labels. |
| Raw table/search inputs | `DataTable.tsx:78,155`; `LearningCatalogue.tsx:134`. |
| Raw progress | `LearningCard.tsx:279-280`; canonical `Progress.tsx:59`. |
| Raw surfaces | `ConsentBanner.tsx:105`, `CommunityPopup.tsx:105`, `LearningCatalogue.tsx:150`, `ProfileEmptyState.tsx:21`. |
| Raw switch/segmented | `ConsentBanner.tsx:156,173`; `ViewToggle.tsx:38`; canonical `Switch.tsx:26`. |
| Hand-rolled tablist | `WalkthroughLayout.tsx:263,266,278`. |
| Raw badge/chip spans | `LearningCard.tsx:338,343`; `LearningTaskAccordion.tsx:141`; `PodiumCard.tsx:59`. |

### 5.6 Unused components

Zero-usage components found in the census include:

- `ChainLogo.tsx`, `CourseIconBackground.tsx`, `blog/OutputBlock.tsx`, `courses/CodeBlockRenderer.tsx`, `courses/markdown/ShellCode.tsx`, `diagrams/animations/AnimationComponents.tsx`, `icons/StreakIcon.tsx`, `learning/CurriculumBottomSheet.tsx`, `learning/LearningDetailShell.tsx`, `learning/LearningPathDiagram.tsx`, `profile/AchievementCard.tsx`, `profile/LabsModule.tsx`, `profile/ProfileEditForm.tsx`, `profile/ProfileEmptyState.tsx`, `profile/ProfileHeader.tsx`, `profile/ProfileVisibilityControls.tsx`, `ui/Checkbox.tsx`, `ui/FormField.tsx`, `ui/IconButton.tsx`, `ui/StatCounter.tsx`, `ui/StatusIndicator.tsx`, `ui/TextLink.tsx`.

Note: `ui/IconButton.tsx` appears unused in the shared census but a separate code-quality report cites it as an implemented primitive; the contradiction was not reconciled in source. Treat exact global usage for that one file as **not verified** beyond the census result.

---

## 6. Visual balance, QOSE/HPB, QYVORA AI, popups, feedback

### 6.1 Baseline geometry

- Public width: `PublicContainer.tsx:20` "`w-full overflow-x-clip px-3 md:px-4 lg:px-6`" → about 1232px at 1280 and 1392px at 1440.
- App width: `src/styles/index.css:1362-1364` "`--app-gutter: 30px`" and `PageBody.tsx:24` uses `px-[var(--app-gutter,12px)]` → about 1220px at 1280 and 1380px at 1440.
- Dashboard split: `TwoColumn.tsx:14` "`lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`" → about 797/399 at 1280 and 904/452 at 1440. The split itself is stable.

### 6.2 Broken visual balance

| Finding | Proof and ratio |
|---|---|
| QOSE facts strip has 6 facts in a 5-column grid, orphaning the last tile. | `BootcampFacts.tsx:10` "`lg:grid-cols-[repeat(5,minmax(0,1fr))]`"; `bootcampData.ts:219-226` has six QOSE facts ending "Prerequisite". Approx tile 246px @1280 / 278px @1440; second row leaves about 982px/1112px empty. |
| HPB phase cards use 3 columns for 5 phases, leaving one empty slot. | `HpbPage.tsx:126` "Five phases, nineteen rooms"; `:133` "`grid gap-4 md:grid-cols-2 lg:grid-cols-3`"; five phase IDs at `bootcampStructure.ts:73,688,2346,4061,5974`. Empty slot about 400px @1280 / 453px @1440. |
| Landing featured-learning grid leaves one card alone in the last row. | `FeaturedLearningBlock.tsx:61` "`grid gap-4 lg:grid-cols-3`"; flagship `lg:col-span-2` `:66`; remaining cards `:107,129,157,185,201` → 7 occupied slots, one lone card. About 832px/939px empty beside it. |
| QOSE tuition card children are capped inside `justify-between`, creating a large gap. | `QosePage.tsx:171` "`md:flex-row md:items-start md:justify-between md:p-8`"; caps `:172 max-w-xl`, `:183 w-full max-w-md`. Extra distribution about 124px @1280 / 284px @1440. |
| QYVORA AI hero logo dominates the small right card. | `QyvoraAiBetaPage.tsx:203` "`lg:grid-cols-[1.4fr_0.8fr]`"; `:240` "`min-h-[280px] ... p-8`"; `:253` "`max-w-[260px] ... drop-shadow...`". Columns about 758/433 @1280 and 860/492 @1440; logo about 93% of card min-height and 60%/53% of column width. |
| Landing QOSE card logo is tiny in a very large stage. | `FeaturedLearningBlock.tsx:112-120` sets `h-16 w-16`; `LearningCard.tsx:203` "`flex h-full w-full items-center justify-center p-6 sm:p-8`"; `:333` "`aspect-[16/10]`". At 1280 stage about 400×250; 64px logo occupies about 4.1% of stage area; about 3.2% at 1440. |

### 6.3 Inconsistent visual system

- Heading scales escape tokens: `PageHeader.tsx:63` `text-3xl ... lg:text-5xl`; `SimpleHeading.tsx:75` `xl:text-7xl`, `:83 font-black`; CSS `.type-h1` caps at 40px (`src/styles/index.css:1400-1405`) and `.type-h2` at 28px (`:1407-1412`).
- Artwork ratios conflict: `LearningCard.tsx:333` `aspect-[16/10]`; `BlogCard.tsx:27` `aspect-[16/9] ... max-h-[170px]`; `ProductCard.tsx:52` `aspect-[16/9]`. At 400px card width heights are 250px, 170px, and 225px.
- Page-level max widths remain on public utility surfaces despite `docs/APP-UI-SYSTEM.md:76` "no page-level `max-w-*`": `FinalCtaBlock.tsx:17` "`mx-auto w-full max-w-3xl`"; `QosePaymentResultPage.tsx:211` "`mx-auto max-w-2xl`".
- QYVORA AI card uses discouraged effects: `QyvoraAiBetaPage.tsx:240 dot-grid`, `:253 drop-shadow`; canon `docs/APP-UI-SYSTEM.md:164-165`: "No glow, gradient beams, dot-grid washes ..."
- Logo scale is broad while programme marks are small: `brand/Logo.tsx:15-21` full logo 175–585px, mark 42–140px `:24-31`; programme mark `BootcampFacts.tsx:38` `h-11 w-11` used by QOSE `QosePage.tsx:92` and HPB `HpbPage.tsx:37`.
- Legacy uppercase/font-black headings remain in public marketing: `QosePage.tsx:140,145`; `HpbPage.tsx:72,77`; `BlogCard.tsx:14,41`, against `docs/APP-UI-SYSTEM.md:29-32`.

### 6.4 Polish visual details

- Proof-card icons are tiny relative to cards: `ProofBlock.tsx:33-38` `h-4 w-4` in cards at about 400/453px width (`:59` grid).
- Tools/research cards are sparse: `ToolsResearchBlock.tsx:42` `md:grid-cols-2`, `:44 min-h-[120px] p-6`, icons `h-5 w-5` `:16,22`.
- Team portrait placeholder is oversized: `TeamPortrait.tsx:11 aspect-[4/3]`, `:27 h-24 w-24 ... md:h-28 md:w-28`, inner icon `:28 h-12 w-12 md:h-14 md:w-14`.
- QOSE enrolment CTA may stretch paired ethics card: `QosePage.tsx:383-444`.

### 6.5 QYVORA AI inventory and actual code location

Frontend references:

- Route import: `src/app/router.tsx:86` lazy `QyvoraAiBetaPage`; route `src/app/router.tsx:314` `path="/beta/qyvora-ai"`.
- Page: `QyvoraAiBetaPage.tsx:13` `VITE_QYVORA_AI_BETA_DOWNLOAD_URL`; `:18-22` release/download URLs; `:80` checksum commands; `:84` install dialog; `:137-154` asset names; `:192` component; `:199-200` SEO; `:206` "QYVORA AI test build"; `:243` badge; `:247-250` logo refs; `:306,320` downloads; `:379-381` quick-start commands.
- Assets: `public/images/qyvora-ai-main-logo.png` and `.webp`, both 1254×1254, displayed at `max-w-[260px]` (`QyvoraAiBetaPage.tsx:253`).
- Download assets: `public/downloads/qyvora-ai_0.3.0_checksums.txt:1-2`; `public/downloads/install-qyvora-ai.sh:4,6-8,21,23,26`.
- Direct-link-only status is explicit: `QyvoraAiBetaPage.tsx:269-270` "This page is not linked from public navigation".
- No other frontend source/public text references were found for `qyvora ai`, `qyvora-ai`, `qyvora.ai`, `QYVORA_AI`, or `/beta/qyvora-ai`.

Actual AI implementation location:

- `/home/wsuits6/WORK/QYVORA/products/QYVORA-AI` exists and contains `AUDIT-COVERAGE.md`, `AUDIT-INTELLIGENCE.md`, `BUNDLING.md`, `CONFLICTS-RESOLVED.md`, `FINAL-REPORT.md`, `go.work`, `docs`, `frameworks`, `platform`, `shared`, and `scripts`.
- This is outside `qyvora-frontend`; its implementation quality was **not verified** in this audit.

### 6.6 Popups, modals, toasts, and instant feedback

**Broken**

- Destructive confirmations close before async work finishes: `ui/Dialog.tsx:152` `onConfirm: () => void`; `:180` "`onConfirm(); onOpenChange(false);`"; CP purchase uses async `spendCp` at `CpPurchaseButton.tsx:42` but passes `onConfirm={() => { void handleConfirm(); }}` `:94`; broadcast loading label at `BroadcastTab.tsx:138-140`.
- `ConfirmDialog` ignores supplied description for ARIA: `ui/Dialog.tsx:168` passes only `title`; `:169` renders description as plain `<p>`; shared wrapper always renders Radix description at `:127-132`.
- iOS PWA install instructions are a raw modal with no dialog semantics/focus management: `PwaInstallButton.tsx:94` `<div className="fixed inset-0 z-dialog ...">`; close is 32px `:98`; bare `×` `:101`.
- Student mobile nav declares `aria-modal` but has no canonical focus trap/initial focus: `StudentSidebarRedesigned.tsx:458-460` role/aria; Escape only `:177-186`; canonical implementation `MobileMenu.tsx:57-91`.
- Consent preferences can overlap active queue popup: `ConsentBanner.tsx:24` registers priority 1, but `:66` `manuallyOpened || managerVisible`.
- Consent switches have no visible focus state: `ConsentBanner.tsx:152-158,169-175`; global focus selector at `src/styles/index.css:431-435` covers `button/a/input/textarea/select`, not `[role="switch"]`.
- Raw Radix dialogs bypass shared wrapper: `TerminalWrapper.tsx:67-84` uses raw `RadixDialog.Content` with aria-label and sr-only title; `NetworkBuilder.tsx:614-620`; `ConnectionMediumModal.tsx:30-46`.
- Popup-manager test contradicts docs: `usePopupManager.ts:140-143` says next queued popup appears; `:44-50` activates next; test `usePopupManager.test.tsx:98-100` expects false.

**Inconsistent**

- Student mobile nav uses custom overlay while public/admin/docs use shared `MobileMenu`: `AppShell.tsx:98-101`; `PublicNavigation.tsx:230`; `AdminTopbar.tsx:193`; `DocsMobileNav.tsx:87`.
- Popup activation mixes queue-managed, engagement-gated, and manual visibility: `StudentOnboardingModal.tsx:47-51`, `StudentTour.tsx:46-50`, `CommunityPopup.tsx:36-40,82`, `ConsentBanner.tsx:66`.
- Dialog descriptions are uneven: `ServiceRequestModal.tsx:60-63` passes description; `ContactModal.tsx:106-109`, `ReportIssueModal.tsx:44-45`, `Dialog.tsx:168` omit it.
- Form error announcements vary: `CheckpointBlock.tsx:160-163` role="alert"; `CommandChallengeBlock.tsx:126-128` role status/alert; `StepParts.tsx:82` plain `<p>`; `ContactModal.tsx:213-219`; `ServiceRequestModal.tsx:187-190`.
- Contact form labels are not associated: `ContactModal.tsx:166-177,182-191,197-209` label without htmlFor; contrast `ServiceRequestModal.tsx:96-107` uses `htmlFor/id`.
- Close hit targets vary: `Dialog.tsx:116` 44px; `ConsentBanner.tsx:127-133` p-2; `CommunityPopup.tsx:106-112` p-1.5; `ConnectionMediumModal.tsx:44-46` p-2; `PwaInstallButton.tsx:96-102` h-8.
- Reduced-motion handling varies: honored in `ConsentBanner.tsx:8,99-102`, `Menu.tsx:45,124-127`, `ToastContext.tsx:32,228-236`; not in `CommunityPopup.tsx:1-2,96-100`.
- Menu links can render below 48px: `Menu.tsx:161 min-h-[40px]`; links at `:186-197`; global selector excludes anchors with `role="menuitem"` (`src/styles/index.css:423-429`).
- Hover-only feedback: `DeviceNode.tsx:19-20` onMouseEnter/Leave only; `SkillRadarChart.tsx:242,252` invisible circles + pointer-events-none tooltip.
- Toast copy is mostly hardcoded English: `BroadcastTab.tsx:25 "Broadcast sent"`, `:31 "Failed to send broadcast"`; `StudentSidebarRedesigned.tsx:191 "Signed out successfully."`.

**Polish**

- Rich toast features unused: `ToastContext.tsx:45-55` defines title/duration/action/id/dedupe; production calls pass only `(message, type)`, e.g. `QoseRegistrationPage.tsx:301-313`, `CpAnalytics.tsx:93-95`.
- Community promo uses live region around interactive card: `CommunityPopup.tsx:101-103` role=status around close/link/dismiss at `:106-159`.
- Tour z-index hardcoded: `SpotlightTour.tsx:51 const DEFAULT_Z = 600` while token exists `src/styles/index.css:50 --z-tour: 600`; card uses `shadow-2xl animate-fade-in` `:361`.
- Legacy overlay chrome remains: `Dialog.tsx:110 backdrop-blur-md`, `ConsentBanner.tsx:105 backdrop-blur-xl ... shadow-2xl`, `ConnectionMediumModal.tsx:32 shadow-2xl`.
- Disabled raw buttons often omit `disabled:cursor-not-allowed`: `MarketplacePage.tsx:279,289`; `StepParts.tsx:78`; `CheckpointBlock.tsx:169`.

**Implemented**

- Single popup queue enforces priority/preemption/chaining/focus restoration: `usePopupManager.ts:3-4,11-13,34,38-40,44-50,133-137`; tests `usePopupManager.test.tsx:6-86`.
- Priorities are explicit: onboarding 0 `StudentOnboardingModal.tsx:47-51`; consent 1 `ConsentBanner.tsx:24`; tour 2 `StudentTour.tsx:46-50`; community 3 `CommunityPopup.tsx:36-40`; install 5 `InstallBanner.tsx:36-40`.
- Shared dialogs provide Radix focus trap/Escape/scroll lock/ARIA and 44px close: `Dialog.tsx:1-5,43-46,116-120,126-132`.
- Bottom sheets are mobile-scoped and safe-area aware: `BottomSheet.tsx:21-24,30-38,41`.
- Toast stack has portal, pause-on-hover/focus, swipe/Escape, progress, dedupe, cap: `ToastContext.tsx:6-16,169-196,216-224,237-248,249-265,306-315,318-334,381-393,408,444`.
- Menus/tooltips have keyboard/portal support: `Menu.tsx:57-81,83-105,141-142`; `Tooltip.tsx:1-5,25-27`; `useAnchoredPosition.ts:16,39-46`.
- Search combobox has keyboard/listbox semantics: `TopbarSearch.tsx:86-99,126-131,198-202`; `LabSearchResultRow.tsx:68-74`.
- Loading/disabled/error primitives exist: `Button.tsx:15-16,66,99-100`; `Input.tsx:22,24-28,38-40`.

---

## 7. Code quality, accessibility, project health, security, SEO, bundle, dependencies, analytics

### 7.1 Counts and validation

| Check | Result |
|---|---|
| `npm run typecheck` | Passed; `tsc --noEmit` produced no output. |
| `npm run lint` | 0 errors, 728 warnings across 953 files. |
| Lint rule breakdown | `@typescript-eslint/no-unnecessary-condition`: 635; `@typescript-eslint/no-non-null-assertion`: 93. |
| `npm run test` | 128 test files passed; 700 tests passed, 1 skipped, 701 total. |
| `npm run build` | Passed; 55 pages prerendered; 10 boot assets precached. |
| Build warning | `dist/assets/index-DkkwnMAc.js` 1,856.87 kB minified, 443.91 kB gzip; limit 1600 kB. |
| `npm audit --json` | 1 high vulnerability; 0 critical; total 1. `vite` range `<=6.4.3`; fix available. |
| `npm outdated --json` | 30 outdated packages; 12 major updates. |

### 7.2 Broken

- Prerender/sitemap/route sets are not in sync:
  - `vite.config.ts:31-87`: 55 prerender routes.
  - `src/prerender.tsx:38`: 55 `routeContent` keys.
  - `public/sitemap.xml`: 66 `<url>` entries.
  - 12 `/courses/...` URLs are in sitemap but not prerendered; `docs/SEO.md:94` says 43 indexable routes (stale).
  - `/leaderboard/all` is prerendered but not in sitemap; docs call it legacy redirect (`docs/SEO.md:94`).
  - `/qyvora-common` is prerendered (`vite.config.ts:56`) but lacks `routeContent`; fallback at `src/prerender.tsx:1587-1593`.
  - `/leadership` has `routeContent` but absent from prerender and sitemap.
  - `/amina` and `/verify` are routed but absent from prerender and sitemap.
- Hidden sourcemaps are always generated despite docs: `vite.config.ts:129-130` comment says "Generate source maps only in CI/staging — skip in prod", but config uses `sourcemap: 'hidden'`; `docs/BUILD_PIPELINE.md:65` says "No sourcemaps".
- API schema coverage gaps: 133 `request.*` sites, 112 unique method+path signatures, 49 without matching schema; fallback `src/core/services/responseSchemas.ts:501` "`return entry?.schema ?? jsonResponseSchema;`". Examples: `AuthContext.tsx:286 POST /auth/logout`, `SettingsPage.tsx:145,166,178,199,209`, `pwa.ts:293,308`, `qose.service.ts:135,138,141`, `ContactPage.tsx:58`, `BroadcastTab.tsx:24`.
- Enforcement test misses raw `fetch` and `authApi`: `apiDataSafety.test.ts:7-8` scans axios imports only; raw runtime calls `useToolRelease.ts:79`, `landingCache.ts:266`, `MarketplacePage.tsx:100`.
- Consent defaults allow non-necessary categories before choice: `storageConsent.ts:62-72` "`if (!prefs) return true;`".
- CSP is broad and docs disagree: `netlify.toml:39` "`style-src 'self' 'unsafe-inline' https:`", "`connect-src 'self' https: wss:`"; `docs/DEPLOYMENT.md:63,65` additionally allow `http:`; `docs/SEO.md:122` references nonexistent `public/_headers`.
- Robots policy mismatches docs: `public/robots.txt:10-26`; docs claim `/admin`, `/api`, `/forgot-password`, `/reset-password`, `/verify-email` disallowed (`docs/SEO.md:81-83`) but they are not. Admin path `/mr-robot` (`adminPath.ts:1`) is not disallowed.
- Keyboard/space activation scrolls and can double-fire nested actions: `LearningCard.tsx:321,430` `onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}` with no `preventDefault`; nested action spans at `:183-190`.
- Admin inbox row is mouse-only: `InboxTab.tsx:151-154` `<div ... cursor-pointer onClick=...>` with no role/tabIndex/key handler.
- Form labels are unassociated: `BroadcastTab.tsx:52-60,64-71`, `PointsControl.tsx:39-45`.
- Several `role="button"` divs lack visible focus treatment: global selector excludes role-only switches (`src/styles/index.css:431-435`); `Card.tsx:65-67`, `LearningCard.tsx:138-144`, `StudentBootcampCard.tsx:40-44,147-154`, `OptionTile.tsx:40-48`.
- Tiny controls explicitly suppress focus outline: `TerminalShell.tsx:590-596,598-604` `focus:outline-none`.
- Error text sometimes not announced or announced as polite status: `ErrorState.tsx:18-27` bare graphic only; `:30-35` no role; `CommunityCard.tsx:190-197` role="status" for error.

### 7.3 Inconsistent

- `no-explicit-any` disabled despite policy: `.eslintrc.cjs:63` off; 42 production files/80 typed `any` occurrences in static scan; AGENTS.md says "No `any`".
- Lint script misses `.cjs`: `package.json:12` `eslint . --ext .js,.jsx,.ts,.tsx`; plugin files under `eslint-plugins/qyvora-local/**/*.cjs` are not linted.
- CI deploy failures can be swallowed: `.github/workflows/frontend-ci.yml:85-88` skips deploy with warning; `:96-99` certain errors exit 0.
- oEmbed link has no implementation: `SEO.tsx:190` emits `/oembed?url=...`; no route/handler found.
- Soft 404 remains accepted: `docs/SEO.md:90` catch-all `/* → /index.html 200`.
- Env drift: `.env.example:13` and CI `:61` still include `VITE_CHAIN_API_BASE_URL` with no src usage; `.env.example:19` `VITE_PAYSTACK_PUBLIC_KEY` unused; `QyvoraAiBetaPage.tsx:13` uses `VITE_QYVORA_AI_BETA_DOWNLOAD_URL` not documented.
- PWA legacy-style enforcement gap: `PwaStatus.tsx:74` `font-black uppercase tracking-widest`; not in lint target list (`no-legacy-app-style.cjs:10-107`).
- Push permission prompt is automatic: `AppShell.tsx:44` `tryAutoSubscribePush()`; `pwa.ts:286-290` requests permission when default.
- Loading/disabled states vary: `Button.tsx:66,99-100` has loading/busy; raw submit `ResetPasswordConfirmForm.tsx:37-42` lacks aria-busy; raw disabled buttons lack `disabled:cursor-not-allowed` (`OsintDashboard.tsx:79-81`, `BrowserSimulation.tsx:76-82`).
- Focus-ring conventions mixed: `PasswordInput.tsx:45-49` uses focus-visible ring; `PointsControl.tsx:44,73,80` uses `focus:outline-none focus:border-accent`; `admin.types.ts:211 INPUT_CLS`.
- Toggle target relies on label, but Toggle uses `<span>`: `Switch.tsx:31-35` h-22px role switch; `Toggle.tsx:23-36` min-h 44 row with span label.
- Dialog ARIA differs: shared correct at `Dialog.tsx:111-132`; `BottomSheet.tsx:26-42` no description; `MobileMenu.tsx:104-109,263-268` no describedby; `NotificationsDropdown.tsx:52-54` role dialog no describedby.
- Hardcoded admin strings: local `useTranslation.ts:99-105` covers admin keys only; child tabs hardcode (`UsersTab.tsx:31,37,50,59,86,100`; `InboxTab.tsx:67,78,86,97,124`; `BroadcastTab.tsx:25,31,46-47,52-78`). Shared primitives hardcode "Close"/"Confirm"/"Cancel" (`Dialog.tsx:117,161-162`).
- Raw hex outside documented allowlist: `achievements.tsx:36,54,73,88` accentColor; `CertificateRenderer.tsx:90-99` gradients; `HackerProtocolBootcampBlog.tsx:35-83`; `FutureCybersecurityAfricaBlog.tsx:117`. Some are likely artwork/chart palettes but outside the ESLint allowlist.
- TypeScript escape hatches: `studentExperience.ts:74,82,89`; `blockRegistry.ts:25`; `SecurityTab.tsx:11`; `QoseRegistrationPage.tsx:318,348,366`. Non-null assertions: `PublicProfilePage.tsx:67`; `useProfile.ts:82`; `ThinkBlock.tsx:49`; `InboxTab.tsx:272`.
- Walkthrough typography drift is covered in §4.2.

### 7.4 Polish

- `renderBody()` interpolates build-time strings without escaping (`src/prerender.tsx:1563-1564,1570,1576-1577`); current content static, but future dynamic content would be unsafe.
- `src/prerender.test.ts:39-42` hardcodes only `/nzinga`; no generic three-source consistency test.
- `storageConsent.ts:68-71` unresolved comments.
- Chunk warning is stale in docs: `vite.config.ts:99 chunkSizeWarningLimit: 1600` vs `docs/BUILD_PIPELINE.md:66` says 800KB.
- `package.json:66-68 allowScripts` is non-standard npm field.
- Magic numbers: `QosePage.tsx:59 30_000`, `ZeroDayMarketTab.tsx:37 50`, `CommandBlock.tsx:29 2000`, `CodeBreakdownBlock.tsx:90 1600`, `HttpInspector.tsx:19 2000`. Good counterexample `QoseRegistrationPage.tsx:44-45` named constants.
- Index keys: `BatchPagination.tsx:33-36`, `InlineQuiz.tsx:211-215`, `TerminalShell.tsx:627-633,648`, `RoomSection.tsx:46-49`.
- Stale TODOs: `contentAdapter.ts:155,189`; `curriculumBuilders.ts:23,123,153`.
- Legacy small controls: `StepParts.tsx:27-34`, `CommunityPopup.tsx:106-111`, `AchievementDetails.tsx:39-43`.
- Unused/mis-level heading `DashboardHero.tsx:40` uses `<h2 className="type-h1 ...">`; no production import found.
- Button cast smell: `Button.tsx:74,90` `props as unknown as React.AnchorHTMLAttributes<...>` with eslint-disable.

### 7.5 Implemented

- Validating request client exists: `request.ts:17-31` schema lookup + safeParse + fallback; `:33-57` DEV `?empty` mode.
- Schema registry substantial: `responseSchemas.ts:423-491` 67 entries; `getResponseSchema` `:495-502`.
- Empty/malformed tests exist: `adminDashboardResponse.test.ts:67,93`; `cpAndExams.test.ts:64,140`; `safeParse.test.ts:17,25`.
- Strict TS: `tsconfig.json:13-15` strict/noImplicitReturns/noFallthroughCases.
- Custom ESLint rules wired: `.eslintrc.cjs:1-30`; `no-legacy-app-style.cjs:109-130`.
- CI checks run lint/typecheck/test/build: `.github/workflows/frontend-ci.yml:35-51`.
- PWA implemented: `manifest.webmanifest:1-16` scope `/`; `main.tsx:34,37` init; `PwaStatus.tsx:12-13,20-24`; precache boot graph `vite-plugin-sw-precache.ts:18-21,23-29,43-45`; dev guard `pwa.ts:61`.
- Static head generation real: `src/prerender.tsx:1600-1605`, JSON-LD `:1677-1679`.
- Canonical URL centralized: `siteConfig.ts:8-13`; `metadata.ts:41-46`; `src/prerender.tsx:9`.
- Auth model matches docs: `api.ts:13-27` memory token/httpOnly refresh/CSRF; `docs/SECURITY.md:22-26`.
- Sanitization used where raw HTML injected: `GameProse.tsx:15,35`; `CodeBlockRenderer.tsx:4,30`; `BrowserSimulation.tsx:3,31,169`; `Identicon.tsx:18,25,34`.
- Reduced motion exists at CSS and React layers: `src/styles/index.css:503-511,576-583,645-649,692-697`; `App.tsx:68-70`; `useReducedMotion.ts:3,13-27`; `ToastContext.tsx:229-237`.
- Skip links and main targets exist: `SiteTopbar.tsx:58-63`; `DocsShell.tsx:45-56`; `AdminTopbar.tsx:114-119`; targets `PublicShell.tsx:24`, `AppShell.tsx:104`, `AdminLayout.tsx:44`.
- Form/live-region primitives exist: `Field.tsx:29-38,44,54-57`; `FormField.tsx:32-41,47,57-60`; `Input.tsx:22-39`; `Textarea.tsx:13-25`; `Select.tsx:29-34`; `PageLoader.tsx:95-100`; `InlineAlert.tsx:44-46`; `ToastContext.tsx:268,422-426`.
- Color-token ESLint rules exist and all current arbitrary/status palette matches fall inside allowlisted exception files: `.eslintrc.cjs:67-71`; `helpers.cjs:12-35`.
- Walkthrough structure is correct: `WalkthroughStep.tsx:193-196,359-366`, `ScrollToTop.tsx:5-8`, `WalkthroughLayout.tsx:255-259`, `CommandBlock.tsx:36-37`, `LearningTaskAccordion.tsx:54-65,130`.

---

## 8. Tiny details / accessibility checklist

### 8.1 Broken

- Clickable admin inbox row is mouse-only (`InboxTab.tsx:151-154`).
- Unassociated labels (`BroadcastTab.tsx:52-60,64-71`; `PointsControl.tsx:39-45`).
- `role="button"` divs without visible focus (`Card.tsx:65-67`; `LearningCard.tsx:138-144`; `StudentBootcampCard.tsx:40-44,147-154`; `OptionTile.tsx:40-48`).
- Modal sidebar lacks focus trap (`StudentSidebarRedesigned.tsx:456-460,177-186`).
- Error text not announced (`ErrorState.tsx:18-27,30-35`; `CommunityCard.tsx:190-197`).
- Terminal shell controls suppress focus outline (`TerminalShell.tsx:590-596,598-604`).
- Consent switches lack focus-visible state (`ConsentBanner.tsx:152-158,169-175`; global selector `src/styles/index.css:431-435`).
- Contact modal labels missing htmlFor/id (`ContactModal.tsx:166-209`).

### 8.2 Inconsistent

- Disabled/loading states vary (`Button.tsx:66,99-100`; `IconButton.tsx:55,79`; `ResetPasswordConfirmForm.tsx:37-42`; `OsintDashboard.tsx:79-81`; `BrowserSimulation.tsx:76-82`).
- Focus-ring conventions mixed (`PasswordInput.tsx:45-49`; `PointsControl.tsx:44,73,80`; `admin.types.ts:211`).
- Compact switch relies on surrounding label; Toggle uses span (`Switch.tsx:31-35`; `Toggle.tsx:23-36`).
- Dialog ARIA differs (`Dialog.tsx:111-132`; `BottomSheet.tsx:26-42`; `MobileMenu.tsx:104-109,263-268`; `NotificationsDropdown.tsx:52-54`).
- Hardcoded admin/shared strings (`UsersTab.tsx:31,37,50,59,86,100`; `InboxTab.tsx:67,78,86,97,124`; `BroadcastTab.tsx:25,31,46-47,52-78`; `Dialog.tsx:117,161-162`).
- Raw hex outside allowlist (`achievements.tsx:36,54,73,88`; `CertificateRenderer.tsx:90-99`; `HackerProtocolBootcampBlog.tsx:35-83`; `FutureCybersecurityAfricaBlog.tsx:117`).
- TypeScript escape hatches (`studentExperience.ts:74,82,89`; `blockRegistry.ts:25`; `SecurityTab.tsx:11`; `QoseRegistrationPage.tsx:318,348,366`; non-null assertions listed in §7.3).

### 8.3 Polish

- 95 index-based React keys found by static scan; concrete low-risk examples listed in §7.4.
- 7 TODO matches listed in §7.4.
- Small controls: copy button `StepParts.tsx:27-34`; community close `CommunityPopup.tsx:106-111`; achievement close `AchievementDetails.tsx:39-43`.
- `DashboardHero.tsx:40` mis-level heading, unused in production.
- `Button.tsx:74,90` documented cast smell.

### 8.4 Implemented

- Tap targets and focus rings: `src/styles/index.css:423-438`; `Button.tsx:50-56`; `IconButton.tsx:47-52`.
- Reduced motion: `src/styles/index.css:503-511,576-583,645-649,692-697`; `App.tsx:68-70`; `useReducedMotion.ts:3,13-27`; `ToastContext.tsx:229-237`.
- Skip links: `SiteTopbar.tsx:58-63`; `DocsShell.tsx:45-50`; `AdminTopbar.tsx:114-119`.
- Dialogs: `Dialog.tsx:1-5,111-132`; `MobileMenu.tsx:57-92`; `CelebrationModal.tsx:51-88`.
- Form labels/hints/errors: `Field.tsx:29-38,44,54-57`; `FormField.tsx:32-41,47,57-60`; `Input.tsx:22-39`; `Textarea.tsx:13-25`; `Select.tsx:29-34`.
- Live regions/loading: `PageLoader.tsx:95-100`; `InlineAlert.tsx:44-46`; `ToastContext.tsx:268,422-426`; `AuthForm.tsx:101`; `CallRequestForm.tsx:68,188-192`; `QoseRegistrationForm.tsx:207-217`; `Button.tsx:66,99-100`.
- Heading baseline: `PageHeader.tsx:41-43,61-66`; `LegalDocumentPage.tsx:35-38`.

---

## 9. Final severity-ranked action list

### 9.1 Broken — fix first

1. Reconcile the two design system specs and the layered CSS overrides; enforce one contract. Proof: `docs/APP-UI-SYSTEM.md:3-11` vs `docs/DESIGN_SYSTEM.md:20,27-46`; `src/styles/index.css:161,1393-1399,1622-1624,1679-1694`.
2. Remove banned legacy classes from app/public v2 surfaces or add explicit exceptions. Proof: `docs/APP-UI-SYSTEM.md:29-32,57`; `MarketplacePage.tsx:202,214`; `ConsentBanner.tsx:192`; `courses/markdown/typography.tsx:9,12,15`; `Card.tsx:190`.
3. Fix auth two-h1 pages. Proof: `AuthHero.tsx:37`; `AuthForm.tsx:135/185`; `AuthCallbackPage.tsx:54/71`; `ChangePasswordForm.tsx:28`.
4. Add dashboard h1 and missing noindex branches/routes. Proof: `DashboardPage/index.tsx:172-190`; `NotificationsPage.tsx:102,115`; `router.tsx:364`; `LearningV2Demo.tsx:178`.
5. Fix accessibility-blocking keyboard/focus/label issues. Proof: `LearningCard.tsx:321,430`; `InboxTab.tsx:151-154`; `BroadcastTab.tsx:52-71`; `PointsControl.tsx:39-45`; `ConsentBanner.tsx:152-175`; `TerminalShell.tsx:590-604`.
6. Fix async confirm-close behavior and ARIA description wiring. Proof: `Dialog.tsx:152,168-169,180`; `CpPurchaseButton.tsx:42,94`; `BroadcastTab.tsx:138-140`.
7. Sync prerender, `routeContent`, and sitemap. Proof: `vite.config.ts:31-87`; `src/prerender.tsx:38`; `public/sitemap.xml`; `docs/SEO.md:90,94`.
8. Add schemas for the 49 unmatched endpoints and cover page-level `fetch` in data-safety enforcement. Proof: `responseSchemas.ts:501`; `apiDataSafety.test.ts:28-29,34-45,47-54`; `MarketplacePage.tsx:98-103`.
9. Upgrade `vite` to a patched release. Proof: `npm audit` high vulnerability, `vite <=6.4.3`, fix available; `package.json:62` depends on `^6.2.0`.
10. Fix visual orphan grids and oversized/undersized art. Proof: `BootcampFacts.tsx:10`; `HpbPage.tsx:126,133`; `FeaturedLearningBlock.tsx:61,66,107-201`; `QosePage.tsx:171-183`; `QyvoraAiBetaPage.tsx:203,240,253`.

### 9.2 Inconsistent — fix next

1. Standardize public page hero, final CTA, spacing, container, and SEO parity. Proof: §3.3.
2. Standardize student shell docs and drawer naming. Proof: `AppShell.tsx:18-28,97-101`; `StudentSidebarRedesigned.tsx:455-463`; `docs/APP-UI-SYSTEM.md:19`.
3. Consolidate duplicate primitives and unused primitives. Proof: §5.4 and §5.6.
4. Unify popup activation and dialog ARIA/hit targets. Proof: §6.6.
5. Tighten CSP, robots, sourcemaps, oEmbed, soft 404, env docs, and CI deploy failure handling. Proof: §7.2 and §7.3.
6. Enforce `no-explicit-any`, lint `.cjs`, and add PwaStatus/other migrated files to lint targets. Proof: `.eslintrc.cjs:63`; `package.json:12`; `PwaStatus.tsx:74`; `no-legacy-app-style.cjs:10-107`.

### 9.3 Polish

1. Fix spacing/detail issues listed in §3.3, §6.4, §7.4, and §8.3.
2. Replace magic numbers with named constants and index keys with stable IDs where lists can reorder. Proof: §7.4.
3. Clean stale TODOs/docs counts/identifiers. Proof: §7.4 and project health doc-drift findings.

---

## 10. Validation appendix

Commands run from the audit root:

- `npm run typecheck` — passed.
- `npx eslint . --ext .js,.jsx,.ts,.tsx --format json` — 953 files, 0 errors, 728 warnings (`no-unnecessary-condition` 635, `no-non-null-assertion` 93).
- `npm run test` — 128 files passed, 700 tests passed, 1 skipped.
- `npm run build` — passed; prerendered 55 pages; SW precached 10 boot assets; one chunk-size warning for `index-DkkwnMAc.js`.
- `npm audit --json` — 1 high vulnerability (`vite`), fix available.
- `npm outdated --json` — 30 outdated packages, 12 major updates.

No application files were modified by this audit.
