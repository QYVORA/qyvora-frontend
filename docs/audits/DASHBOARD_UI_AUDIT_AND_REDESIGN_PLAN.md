ARCHIVED. See docs/DASHBOARD_TREE.md, docs/APP-UI-SYSTEM.md, docs/UI-PATTERN-INVENTORY.md.

# QYVORA Dashboard UI Audit & Redesign Plan

> **Reconciled:** 2026-12-03 against `master`.
> **Status:** Historical audit and redesign plan whose five-phase roadmap has largely landed; this table records what is fixed, still open, superseded or stale, and this document is no longer the keeper for dashboard structure or UI rules.
> **Baseline:** `npm run typecheck` pass · `npm run lint` pass · `npm test` 201 files / 1035 passed / 1 skipped · `npm run build` pass.

## Reconciliation summary

| Section / finding | Status | Evidence |
|---|---|---|
| 1. Route and shell (route, `StudentOnly`, `AppShell`, `PageBody`) | STILL OPEN | `src/app/router.tsx:96`, `src/app/router.tsx:363`, `src/features/student/layouts/AppShell.tsx:97`, `src/shared/components/layout/PageBody.tsx:24` |
| 1. Component/data flow diagram (hero/League/CpEarnHint/SkillMatrix stacks, `useToast`, `ErrorState`) | STALE | `src/features/student/pages/DashboardPage/index.tsx:192-268` now uses `TwoColumn split="dash"`, `DashboardPromoRow` and `WeeklyBonusCard`; no `useToast`, no `ErrorState`, no `SkillMatrix` |
| 1. Active sections table rows for `DashboardHero`, `LeagueCard`, `CpEarnHint`, `SkillMatrix`, `MyLearningCard` source, `DiscoverLabsCard` source | STALE | `src/features/student/pages/DashboardPage/index.tsx:194-266`; `src/features/student/components/dashboard/index.ts:1-16` |
| 1. `TopOperatorsCard` data source `/public/leaderboard?period=week&limit=5` | STALE | `src/features/student/components/dashboard/TopOperatorsCard.tsx:23` uses `useCpEarnedLeaderboard('weekly')` which GETs `/public/leaderboard-v2?period=weekly&type=earned` (`src/core/services/cp.ts:236`) |
| 1. Stale barrel exports `DailyMissionCard`, `WeeklyOperationCard`, `ActiveDeployments` unmounted but exported | STILL OPEN | `src/features/student/components/dashboard/index.ts:3-6`; only `__tests__` importers |
| 2A. Mixed `CardBase` accent/shimmer surface vs calm `Card` | STALE | `src/shared/components/ui/Card.tsx:51-55` (`CardBase` is flat `bg-surface` with `border-border-subtle`; accent border only when `active`) |
| 2A. Inset mini-card rows (MyLearning bootcamp boxes, `YourStatsCard` `StatTile`, `LeagueCard` panel, Discover/TopOperators raised rows) | FIXED | `src/features/student/components/dashboard/MyLearningCard.tsx:332-351` divider rows, `YourStatsCard.tsx:110-127` flat `dl`, `TopOperatorsCard.tsx:81` `border-t` rows; `StatTile` has zero matches in `src/` |
| 2A. `YourStatsCard`/`LeagueCard` duplicate CP, rank, streak | FIXED | `src/features/student/pages/DashboardPage/index.tsx:239-250` mounts `YourStatsCard` only; `LeagueCard` is not imported by the page |
| 2A. `SkillMatrix` large bordered ending surfaces | FIXED | no `SkillMatrix` importer anywhere in `src/` (only its own file and test); component retained at `src/features/student/components/dashboard/SkillMatrix.tsx` |
| 2A. Keep `CardBase` unchanged globally (shared primitive) | HISTORICAL | still a shared primitive, `src/shared/components/ui/Card.tsx:37` |
| 2B. Page-level `max-w-[1360px]` and `lg:grid-cols-2` | FIXED | `src/features/student/pages/DashboardPage/index.tsx:192` `<TwoColumn split="dash">`; `src/shared/components/layout/TwoColumn.tsx:14` `lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`; no `max-w-[1360` in `src/` |
| 2B. Unequal stacks, learning not first after hero | FIXED | `src/features/student/pages/DashboardPage/index.tsx:194-223` order is `DashboardPromoRow`, `MyLearningCard`, `CommunityCard`, `DiscoverLabsCard`, `SessionPlannerCard` |
| 2B. `PageBody` gutters `px-3 md:px-4 lg:px-6` and `gap-5/6/7` | STALE | `src/shared/components/layout/PageBody.tsx:24` uses `px-[var(--app-gutter,12px)]` (12/16/24/30px, `src/styles/index.css:1329-1351`); stacks use `gap-6` |
| 2B. Centralized `PageLoader`, `StudentSkeletons.tsx` removed | STILL OPEN | `src/features/student/pages/DashboardPage/index.tsx:167`; no skeleton files in `src/` |
| 2B. `CpEarnHint` repeats the mission CTA | STALE | `CpEarnHint` is unmounted; a new second engagement surface exists instead, `WeeklyBonusCard` (`src/features/student/pages/DashboardPage/index.tsx:236`) |
| 2C. "Recent" falls back to recommended content Labs | FIXED | `src/features/student/components/dashboard/MyLearningCard.tsx:391-404` (true empty state, no recommendation fallback) |
| 2C. Recent recorded only by `DiscoverLabsCard` (`markLabRecent`) | STALE | recording is route-based: `src/features/student/layouts/AppShell.tsx:52-54` → `src/features/student/utils/savedLabs.ts:55-64`; `DiscoverLabsCard` only reads recent IDs |
| 2C. `MyLearningCard` receives `CONTENT_LABS`, so saved/recent cannot resolve practical Labs | STALE | `src/features/student/pages/DashboardPage/index.tsx:205` passes `labs={UNIFIED_LABS}`; index built for all types at `MyLearningCard.tsx:268-282` |
| 2C. Bookmark only on MyLearning content rows; `DiscoverLabsCard` has no save | STALE (inverted) | `src/features/student/components/dashboard/DiscoverLabsCard.tsx:133` renders `LearningBookmarkButton`; `MyLearningCard` rows are plain links (`MyLearningCard.tsx:196-203`) |
| 2C. Generic `BookOpen` icon for all Labs | FIXED | `src/features/student/components/dashboard/MyLearningCard.tsx:116-134` uses `CourseBadge`/`LabBadge`/bootcamp logo |
| 2C. Progress only when `progress > 0`; icon never becomes a percentage | STALE | `MyLearningCard.tsx:155-175` renders an always-visible bar plus `%` whenever a known value exists (the fallback the spec allowed); `motion-reduce:transition-none` honored |
| 2C. Current empty state recommends labs; Recent lacks a true empty state | FIXED | `MyLearningCard.tsx:373-377` (`EmptyState`), `:399-403` and `:414-418` |
| 2D. `/student/overview` is authoritative and carries no dashboard-wide Lab progress or badge records | STILL OPEN | backend `qyvora-backend/src/modules/student/controllers/student-course.controller.ts:64-84` payload keys |
| 2D. `xpSummary.streakDays` computed server-side; rank is a progression tier | STILL OPEN | `qyvora-backend/src/modules/student/controllers/student-utils.ts:141`, `:149`; `qyvora-backend/src/shared/utils/progression-tiers.ts:21-70` |
| 2D. "The rank thresholds subtract the signup bonus" | STALE | rank is a Progression Score independent of the CP economy (`qyvora-backend/src/shared/utils/progression-tiers.ts:1-14`); points are `max(derived, lifetimeXp)` (`qyvora-backend/src/shared/utils/progression-facts.ts:51`); no signup-bonus subtraction exists in current code |
| 2D. "No distinct lifetime CP-earned total exposed" | STALE | `xpSummary.lifetimeXp` now exists: `src/core/services/responseSchemas.ts:145`, backend `student-utils.ts:149`, shown as Lifetime XP at `src/features/student/pages/ProfilePage.tsx:194` |
| 2D. `TopOperatorsCard` top five only, no signed-in-user place | STILL OPEN | `src/features/student/components/dashboard/TopOperatorsCard.tsx:25` `slice(0, 5)`; a "You" badge appears only if the user is inside the returned window (`:77-96`) |
| 2D. `/student/skill-achievements` returns per-skill scenario counts, not badge totals | STILL OPEN | `qyvora-backend/src/modules/student/controllers/skill-achievement.controller.ts:45-78` |
| 2E. `useEngagement` converts failure to `null`, no error surfaced | FIXED | `src/features/student/hooks/useEngagement.ts:61` returns `{ data, loading, error, refetch }`; `src/features/student/components/dashboard/WeeklyMissionCard.tsx:84-103` error card with Retry; wired at `DashboardPage/index.tsx:228-233` |
| 2E. `useStudentOverview` error unread by the page | FIXED | `src/features/student/pages/DashboardPage/index.tsx:179-190` (alert + Retry), `:248` into `YourStatsCard`, `:208` into `MyLearningCard` |
| 2E. `CommunityCard` has no initial placeholder | FIXED | `src/features/student/components/dashboard/CommunityCard.tsx:138-149` loading meta plus `role="status"` body |
| 2E. No mock learning records; fallbacks must stay visibly distinct | HISTORICAL | still true; error vs empty are now separate branches (`MyLearningCard.tsx:353-377`) |
| 2F. `SkillMatrix` rendered only by `DashboardPage`; remove from dashboard composition, keep files | FIXED | no importer in `src/`; retained `SkillMatrix.tsx`, `SkillStats.tsx`, `SkillRadarChart.tsx`, `src/features/student/utils/skillRegistry.ts` |
| 2G. Body text JetBrains Mono, headings Space Grotesk | STALE | `docs/TYPOGRAPHY.md:26-27` (Ubuntu UI text); `src/styles/index.css:1246` `--font-sans: 'Ubuntu'` |
| 2G. Dark palette values (`#0b0d0e`, `#050505`, `#121617`, `#181d1e`) | STALE | `src/styles/index.css:87-91` canvas/bg/card/elevated all `#000000`; keeper `docs/APP-UI-SYSTEM.md` "Background rule" |
| 2G. `CardBase` persistent accent border and top shimmer | STALE | `src/shared/components/ui/Card.tsx:51-55`; shimmer survives only as legacy token `src/styles/index.css:136` |
| 2G. Bookmark controls are a 36px box | STALE | `src/features/student/components/dashboard/MyLearningCard.tsx:74` `h-11 w-11` (44px) |
| 2G. Motion tokens 120/160/260/420ms, `ScrollReveal`/`FadeIn`, responsive shell | STILL OPEN | `src/styles/index.css:24-27`; `src/features/student/pages/DashboardPage/index.tsx:171,194`; `src/features/student/layouts/AppShell.tsx:97-106` |
| 2G. Design-system token and pattern details | SUPERSEDED | `docs/APP-UI-SYSTEM.md`, `docs/UI-PATTERN-INVENTORY.md` own these rules now |
| 3. Proposed dashboard architecture | FIXED | `src/features/student/pages/DashboardPage/index.tsx:192-268`; hero replaced by `DashboardPromoRow` (`:195`), certificate/QOSE now sit in the support rail (`:252-253`) |
| 4. Desktop full width with ~8/4 primary/support split | FIXED | `src/shared/components/layout/TwoColumn.tsx:14` |
| 4. Tablet/mobile single column, touch targets, progress without hover | FIXED | `TwoColumn.tsx:29`; `MyLearningCard.tsx:74` (44px), `MyLearningCard.tsx:155-175`, `YourStatsCard.tsx:101` (`min-h-[48px]`) |
| 5. `DashboardPage` Refactor | FIXED | `src/features/student/pages/DashboardPage/index.tsx:192` (`TwoColumn`), no `SkillMatrix`, page owns error states |
| 5. `PageBody` Keep | STILL OPEN | `src/shared/components/layout/PageBody.tsx:16-28` (gutters now `--app-gutter`) |
| 5. `DashboardHero` Refactor | SUPERSEDED | replaced by `src/features/student/components/dashboard/DashboardPromoRow.tsx:15` (mounted at `DashboardPage/index.tsx:195`); `DashboardHero.tsx` retained but unmounted |
| 5. `MyLearningCard` Refactor | FIXED | `src/features/student/components/dashboard/MyLearningCard.tsx` (tabs `:284-288`, panels `:327-419`, error states `:353-387`) |
| 5. `LearningRow` / `BookmarkButton` Refactor | FIXED | `MyLearningCard.tsx:59-79` (`LearningBookmarkButton`, 44px, `aria-pressed`), `:116-134` badges, `:155-175` progress; bookmark is mounted from `DiscoverLabsCard.tsx:133` |
| 5. `YourStatsCard` / `StatTile` Refactor / Merge | FIXED | `YourStatsCard.tsx:51-72` compact metric list, `:138-158` next-rank progress; `StatTile` removed |
| 5. `LeagueCard` Merge | FIXED | unmounted; progression lives in `YourStatsCard.tsx:138-158`; file retained at `dashboard/LeagueCard.tsx` |
| 5. `WeeklyMissionCard` Refactor | FIXED | `WeeklyMissionCard.tsx:82-123` loading/error/empty branches with Retry |
| 5. `CpEarnHint` Merge | FIXED | unmounted (no page importer); file retained at `dashboard/CpEarnHint.tsx`; note `WeeklyBonusCard` now shows weekly bonus data |
| 5. `CommunityCard` Keep / Refactor | FIXED | `CommunityCard.tsx:138-149` loading, `:190-198` error/stale notice, `:199-217` divider feed rows |
| 5. `SessionPlannerCard` Keep / Refactor | FIXED | `SessionPlannerCard.tsx:95-103` "Plan session" toggle (`aria-expanded`), `:119-141` upcoming plans first |
| 5. `TopOperatorsCard` Keep / Refactor | FIXED | `TopOperatorsCard.tsx:81` divider rows, `:77-96` "You" badge, `:54` link to `/dashboard/competitive`; distinct from tier |
| 5. `DiscoverLabsCard` Refactor | FIXED | `DiscoverLabsCard.tsx:35-49` excludes active and recently opened items, `:133` bookmark action |
| 5. `WeekActivity` Keep | STILL OPEN | `src/features/student/components/dashboard/WeekActivity.tsx:88` one-minute fallback still present; conditional mount at `DashboardPage/index.tsx:259-266` |
| 5. `QoseDashboardCard` Keep | STILL OPEN | mounted at `DashboardPage/index.tsx:252`; hides when state is missing (`qose/components/QoseDashboardCard.tsx:40`) |
| 5. `CertificateClaimBanner` Keep | STILL OPEN | mounted at `DashboardPage/index.tsx:253`; `dashboard/CertificateClaimBanner.tsx:41` returns `null` when not eligible |
| 5. `SkillMatrix` Remove from dashboard, retain component | FIXED | unmounted; `SkillMatrix.tsx` and tests retained |
| 5. `SkillStats` / `SkillRadarChart` / `skillRegistry` Keep pending destination | STILL OPEN | files retained, no consumer outside the SkillMatrix path |
| 5. `DashboardSkeleton` Removed | STILL OPEN | no `DashboardSkeleton`/`StudentSkeletons` in `src/`; `PageLoader` owns loading |
| 5. `DailyMissionCard`, `WeeklyOperationCard`, `ActiveDeployments` keep, verify consumers | STILL OPEN | exported at `dashboard/index.ts:3,5,6`; only `__tests__` importers |
| 5. `Card` / `CardBase` shared primitives Keep | STILL OPEN | both retained; `CardBase` was restyled globally to a flat neutral surface (`Card.tsx:51-55`), which also removed the mixing this audit complained about |
| 5. `FilterTabs` Keep, audit tab semantics | FIXED | `src/shared/components/ui/FilterTabs.tsx:45-73` (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, roving tabindex); used at `MyLearningCard.tsx:309-316` with `tabpanel` at `:320-326` |
| 5. `StudentDesktopTopbar` / `StudentSidebar` Keep | STILL OPEN | `AppShell.tsx:97-106`; `StudentDesktopTopbar.tsx:29` wraps shared `SiteTopbar` (uses `NavDropdown`, `SiteTopbar.tsx:6`); mobile full-screen sidebar `StudentSidebar.tsx:499-507` |
| 6 Confirmed. Profile identity via `AuthContext` + `ProfileAvatar` | STILL OPEN | `YourStatsCard.tsx:5,80` (`handle || 'operator'`) |
| 6 Confirmed. Streak from `/student/overview` `xpSummary.streakDays` | STILL OPEN | `DashboardPage/index.tsx:146-149`; backend `student-utils.ts:141` |
| 6 Confirmed. Rank tier from `xpSummary.progression.rank` | STILL OPEN | `DashboardPage/index.tsx:135,241` |
| 6 Confirmed. CP balance, chain-first with DB fallback | STILL OPEN | `DashboardPage/index.tsx:45-50`; backend `qyvora-backend/src/core/services/cp-token.service.ts:17,78-108` (`source: 'chain' \| 'db_fallback'`, legacy fallback env-gated) |
| 6 Confirmed. Bootcamp progress from `modules`/`learningPath`/`progressMeta` | STILL OPEN | `DashboardPage/index.tsx:137-145`; `responseSchemas.ts:244-255` |
| 6 Confirmed. Weekly/daily objective from `/student/engagement`, "fix state reporting first" | FIXED | `useEngagement.ts:61`; `WeeklyMissionCard.tsx:84-123`; `DashboardPage/index.tsx:228-233` |
| 6 Confirmed. Community relationships endpoints | STILL OPEN | `qyvora-backend/.../routes/student.routes.ts:241-249` |
| 6 Confirmed. Session plans GET/POST/PATCH/DELETE | STILL OPEN | `qyvora-backend/.../routes/student.routes.ts:270-273`; dashboard uses GET/POST/DELETE (`SessionPlannerCard.tsx`) |
| 6 Confirmed. Weekly leaderboard preview `/public/leaderboard?period=week&limit=5` | STALE | now `/public/leaderboard-v2?period=weekly&type=earned` (`src/core/services/cp.ts:236-237`, `TopOperatorsCard.tsx:23`), top five sliced client-side (`:25`) |
| 6 Confirmed. Catalog and official icons (`UNIFIED_LABS`, `CONTENT_LABS`, `LabBadge`, `CourseBadge`) | STILL OPEN | `src/features/student/data/labs/unified.ts:122,174`; both dashboard cards now consume `UNIFIED_LABS` (`DashboardPage/index.tsx:205,218`) |
| 6 Confirmed. Content-Lab lesson completion in local storage | STILL OPEN | `src/features/student/utils/savedLabs.ts:66-76`; key written by `src/features/student/pages/CourseLessonPage/index.tsx:26` |
| 6 Confirmed. Saved/recent preferences browser-local | STILL OPEN | `src/features/student/utils/savedLabs.ts:12,39`; local-only scope now explicitly documented (`savedLabs.ts:3-8`) |
| 6 Confirmed. Practical-Lab completion writes exist, not aggregated into overview | STILL OPEN | write at `qyvora-backend/.../student-course.controller.ts:363`; overview payload has no aggregate (`:64-84`) |
| 6 Confirmed. Skill-related achievements endpoint | STILL OPEN | `qyvora-backend/.../skill-achievement.controller.ts:45-78` |
| 6 Confirmed. QOSE and credential prompts conditional | STILL OPEN | `QoseDashboardCard.tsx:40`; `CertificateClaimBanner.tsx:41`; both mounted `DashboardPage/index.tsx:252-253` |
| 6 Missing 1. Earned badge count | STILL OPEN | no aggregate badge endpoint in `qyvora-backend/src/modules/student/routes/student.routes.ts` (only `/skill-achievements` at `:238`) |
| 6 Missing 2. User's global/league position | STILL OPEN | partial capability: paginated ranked list `/public/leaderboard-v2` (`qyvora-backend/.../cp/services/leaderboard.service.ts:25-98`, up to 200 rows with `offset`; `src/core/services/cp.ts:236`) and a "You" badge when in window (`TopOperatorsCard.tsx:77-96`); no dedicated my-rank endpoint, dashboard still shows top five |
| 6 Missing 3. Points earned vs balance | FIXED | capability exists: `xpSummary.lifetimeXp` (`src/core/services/responseSchemas.ts:145`; backend `student-utils.ts:149`; `progression-facts.ts:51`); dashboard labels the balance "CP balance" (`YourStatsCard.tsx:61`), profile shows Lifetime XP (`ProfilePage.tsx:194`) |
| 6 Missing 4. Practical-Lab progress and completed items | STILL OPEN | partial: completed-item lists exist on `GET /profile` (`qyvora-backend/.../profile.controller.ts:135-137` `completedLabIds`/`labsCompleted`) and `/public/profiles/:handle` (`public.controller.ts:630-632`); per-item progress percentages are still absent from `/student/overview` (`student-course.controller.ts:64-84`) and the dashboard still uses local content-Lab progress (`DashboardPage/index.tsx:153-166`) |
| 6 Missing 5. Current/recent/saved persistence | STILL OPEN | no server persistence exists; browser-local is now documented as intentional (`src/features/student/utils/savedLabs.ts:3-8`), recording coverage was broadened to route visits (`AppShell.tsx:52-54`) |
| 6 Missing 6. Recommendation/announcement/invitation content | STILL OPEN | no recommendation, announcement or invitation endpoint in `qyvora-backend/src/modules/student/routes/student.routes.ts` (only cohort invite codes at `:282-284`); community feed remains the only social content |
| 7. Current / Recent / Saved interaction spec | FIXED | `MyLearningCard.tsx:257-282,327-419`; residual: bookmark control is not rendered on MyLearning rows themselves (`:196-203`) |
| 7. Learning rows and progress hover/focus spec | FIXED | `MyLearningCard.tsx:116-203,155-175`; always-visible bar + `%` chosen over the icon swap (explicitly permitted by this spec) |
| 7. Statistics spec (one card, no unsupported badge/place) | FIXED | `YourStatsCard.tsx:51-72,87-95,138-158`; badge and league-place metrics omitted |
| 7. Supporting widgets, responsive use and motion spec | FIXED | one mission widget with loading/error/empty (`WeeklyMissionCard.tsx:82-123`), no `CpEarnHint`; note new `WeeklyBonusCard` is a second engagement-derived surface (`DashboardPage/index.tsx:236`) |
| 8. Phase 1, confirm metric and learning-data contracts | STILL OPEN | no written metric-mapping doc found in `docs/`; underlying decisions are now settled in code (`lifetimeXp` available, badge/place omitted, local persistence documented, error vs empty distinguished) |
| 8. Phase 2, refactor composition and loading geometry | FIXED | `DashboardPage/index.tsx:192-268` (`TwoColumn`), `:167` (`usePageDataReady`), no page width cap, `SkillMatrix` out of the composition |
| 8. Phase 3, unify My Learning rows and states | FIXED | `MyLearningCard.tsx` plus `DashboardPage/index.tsx:205` (`UNIFIED_LABS`); residual bookmark placement noted above |
| 8. Phase 4, consolidate stats and supporting widgets | FIXED | `YourStatsCard.tsx`, unmounted `LeagueCard`/`CpEarnHint`, `WeeklyMissionCard.tsx:82-123`; residual `WeeklyBonusCard` |
| 8. Phase 5, responsive, accessibility and state verification | UNVERIFIED | no recorded multi-viewport verification artifact found; static checks pass (`TwoColumn.tsx:29` single column below `lg`, 44-48px targets at `MyLearningCard.tsx:74` and `YourStatsCard.tsx:101`, `motion-reduce` on progress bars) |
| 9. Visual quality checklist | HISTORICAL | forward-looking checklist; most items are now enforced by `docs/APP-UI-SYSTEM.md` and `docs/UI-PATTERN-INVENTORY.md` |
| Source references reviewed | STILL OPEN | paths still valid; relative links inside this file corrected to resolve from `docs/audits/` |

**Status:** Historical audit and implementation plan. The five-phase roadmap has largely landed; per-item status is tracked in the reconciliation summary above, and current ownership lives in `docs/DASHBOARD_TREE.md`, `docs/APP-UI-SYSTEM.md` and `docs/UI-PATTERN-INVENTORY.md`.

## Executive summary

> **Status:** Describes the dashboard as it existed when the audit was written. The problems named here were re-checked on 2026-12-03; see the summary table above.

The student dashboard at `/dashboard` is already composed from real learning, engagement, community, session-planning, leaderboard and profile data. Its main problem is not a lack of widgets; it is the way those widgets compete for attention. The page capped its content at 1360px, split it into equal-width columns, put several long widgets in independent stacks, and then placed the Skill Matrix below both columns. Meanwhile, multiple cards repeated CP, rank and streak, several widgets added bordered inset rows inside a bordered card, and the learning overview mixed real current learning with browser-local history and recommendations.

The recommended direction is a predictable, fluid dashboard rather than masonry: a wide primary learning column and a narrower supporting column at wide desktop sizes, with a single-column reading order at tablet/mobile widths. Keep one calm surface per major widget, use dividers and compact rows inside it, consolidate the existing statistics into one authoritative card, and make "Current / Recent / Saved" reflect their actual data rather than falling back to recommendations labeled as recent. Do not show an earned-badge count or global league position until an authoritative source is confirmed.

The proposed plan preserves QYVORA's existing dark terminal-born identity and uses its existing tokens, badges, icons, cards and motion conventions. It borrows the reference's stated layout efficiency and information hierarchy, not TryHackMe's branding. The reference screenshots were not available as repository assets during this audit, so the comparison below is against the structural and visual principles described in the request rather than a pixel-by-pixel screenshot review.

## 1. Current architecture

### Route and shell

- The route is `/dashboard`, declared in `src/app/router.tsx` and protected by `StudentOnly`. It lazily loads `features/student/pages/DashboardPage`.
- The route is rendered inside `AppShell` (`src/features/student/layouts/AppShell.tsx`). At desktop sizes the shell uses a horizontal student topbar; below `lg` the topbar opens a full-screen overlay sidebar. The shell sets the main-content top padding and owns global student utilities; dashboard content should not recreate this navigation.
- The page uses the shared `PageBody` (`src/shared/components/layout/PageBody.tsx`) for responsive gutters and vertical rhythm.

### Component/data flow

> **Status:** Diagram below updated to the current composition. The shell, route and `PageBody` claims above remain accurate (`src/app/router.tsx:96,363`, `src/features/student/layouts/AppShell.tsx:97-106`, `src/shared/components/layout/PageBody.tsx:24`).

```text
router.tsx (/dashboard, lazy; StudentShellGate > AppShell > StudentOnly)
└─ AppShell
   ├─ StudentDesktopTopbar (thin wrapper over SiteTopbar) + StudentSidebar (mobile overlay)
   └─ DashboardPage / Dashboard
      ├─ useAuth
      ├─ useStudentOverview ── GET /student/overview   (data, loading, error, refetch)
      ├─ useEngagement ─────── GET /student/engagement (data, loading, error, refetch)
      ├─ GET /public/bootcamps (catalog rows for My Learning)
      ├─ centralized PageLoader (usePageDataReady while page requests load)
      └─ PageBody spacing="sections"
         ├─ PageHeader (sr-only) + overview error alert with Retry
         └─ TwoColumn split="dash" (~2/3 primary, ~1/3 support; one column below lg)
            ├─ primary: DashboardPromoRow, MyLearningCard, CommunityCard,
            │           DiscoverLabsCard, SessionPlannerCard
            └─ support: WeeklyMissionCard, WeeklyBonusCard, YourStatsCard,
                        QoseDashboardCard, CertificateClaimBanner,
                        TopOperatorsCard, WeekActivity (conditional)
```

`DashboardPage/index.tsx` also derives the hero objective, bootcamp progress, CP balance, rank name, completed-room totals and local content-Lab progress. `MyLearningCard` owns the `Current`, `Recent` and `Saved` UI and its `LearningRow`/`LearningBookmarkButton` helpers (the bookmark button is also rendered by `DiscoverLabsCard`). `YourStatsCard` uses a compact metric list (the former local `StatTile` is gone). `SkillMatrix` composes `SkillRadarChart` and `SkillStats` but is no longer part of this page.

### Active dashboard sections and data sources

| Section/component | Current purpose and source |
|---|---|
| `DashboardPromoRow` (replaces `DashboardHero`) | Two dismissible/static announcement cards above My Learning: PWA install prompt and WhatsApp community invite; both mounted at the top of the primary column. |
| `QoseDashboardCard` | Conditional QOSE registration/payment status from the QOSE service; hides itself if the request fails. |
| `CommunityCard` | `/student/community`: activity feed, suggested operators and follow relationships; also links to the WhatsApp community. This is not an invitation inbox. |
| `MyLearningCard` | Enrolled bootcamps intersected with `/student/overview`; unified catalog (`UNIFIED_LABS`) for Labs and courses; browser-local recent/saved IDs and lesson progress. |
| `WeeklyMissionCard` | `/student/engagement`: weekly-operation steps/reward and today's mission/status in one widget, with loading, error and empty branches. |
| `WeeklyBonusCard` | Second widget derived from the same `/student/engagement` weekly operation: bonus-chest progress and remaining CP. |
| `YourStatsCard` | User identity and `/student/overview` values: CP balance, streak and bootcamp room counts/rank tier, plus progression to next rank. |
| `LeagueCard` | Not mounted by the dashboard page. File and tests retained; its former progression link now lives in `YourStatsCard`. |
| `SessionPlannerCard` | `/student/session-plans` read/create/delete operations; upcoming study plans shown first, creation behind a secondary toggle. |
| `TopOperatorsCard` | `/public/leaderboard-v2?period=weekly&type=earned`, sliced to five entries client-side; weekly top-five standings with a "You" badge when present. |
| `DiscoverLabsCard` | Recommendations and "new" Labs derived from the frontend `UNIFIED_LABS` catalog, excluding active and recently opened items; includes a save (bookmark) action. |
| `WeekActivity` | `visitDates` and `visitDurations` from `/student/overview`'s `xpSummary`; when a visit date has no duration, it displays a one-minute fallback. |
| `CpEarnHint` | Not mounted by the dashboard page. File and tests retained. |
| `CertificateClaimBanner` | Conditional credential lookup for legacy HPB completers; shown only when a claim is needed. |
| `SkillMatrix` | Not mounted by the dashboard page. File, chart, stats and `skillRegistry` retained pending a destination decision. |

`DailyMissionCard`, `WeeklyOperationCard` and `ActiveDeployments` are exported from the dashboard barrel but are not rendered by the current dashboard page. `WeeklyMissionCard` combines the daily and weekly views. They are candidates for a separate stale-export/consumer check, not current visible sections. `DashboardHero`, `LeagueCard` and `CpEarnHint` are in the same state: exported, unmounted, tests only.

## 2. Problems identified

### A. Card surfaces and information hierarchy

- **Status:** Mostly fixed. The surface mixing described below no longer exists on the dashboard; the shared `CardBase` itself was restyled to a flat neutral surface.
- Most widgets originally mixed `CardBase` ([`Card.tsx`](../../src/shared/components/ui/Card.tsx)) with a persistent accent border, top shimmer and hover-border change against the calmer `Card` primitive. `CardBase` is now `bg-surface` with `border-border-subtle` by default and an accent border only when `active` ([`Card.tsx`](../../src/shared/components/ui/Card.tsx):51-55). Every dashboard panel now uses the calm `Card`.
- Replaced inset surfaces are now content rows:
  - [`MyLearningCard.tsx`](../../src/features/student/components/dashboard/MyLearningCard.tsx) renders bootcamps and Labs as divider-separated rows in one list; empty panels use the shared `EmptyState` primitive rather than ad-hoc dashed boxes.
  - [`YourStatsCard.tsx`](../../src/features/student/components/dashboard/YourStatsCard.tsx) dropped `StatTile`; metrics are one flat definition list with icon, value and label (`:51-72`, `:110-127`).
  - [`LeagueCard.tsx`](../../src/features/student/components/dashboard/LeagueCard.tsx) is no longer mounted, so its bordered CP/rank/streak panel is gone from the page.
  - [`DiscoverLabsCard.tsx`](../../src/features/student/components/dashboard/DiscoverLabsCard.tsx) and [`TopOperatorsCard.tsx`](../../src/features/student/components/dashboard/TopOperatorsCard.tsx) now use plain rows with hover background and `border-t` dividers instead of bordered raised tiles.
- `YourStatsCard` and `LeagueCard` no longer duplicate CP balance, rank tier and streak: only `YourStatsCard` is mounted (`src/features/student/pages/DashboardPage/index.tsx:239-250`).
- `SkillMatrix` no longer ends the dashboard; it has no importer. Its internal 420px/480px minimums remain inside the retained component (`src/features/student/components/dashboard/SkillMatrix.tsx:54`).
- `CardBase` should not be changed globally for this redesign: it is a shared primitive. Prefer the existing calm `Card` surface for dashboard containers and reserve accent borders for active/interactive states.

### B. Layout and space utilisation

- **Status:** Fixed. The page-level width cap and equal columns are gone.
- [`DashboardPage/index.tsx`](../../src/features/student/pages/DashboardPage/index.tsx) no longer sets `max-w-[1360px]` or `lg:grid-cols-2`; it renders [`TwoColumn`](../../src/shared/components/layout/TwoColumn.tsx) with `split="dash"` (`lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`), which is the ~8/4 relationship proposed in section 4, full width with the shared gutters. The frontend layout guidance in [`../RESPONSIVE.md`](../RESPONSIVE.md) and [`../UI-PRINCIPLES.md`](../UI-PRINCIPLES.md) called for exactly this.
- Each column is still an independent vertical stack with `items-start`, so widgets size to content. The trailing full-width Skill Matrix that forced both stacks to wait for the taller one is gone, so the unused-space problem no longer applies.
- The primary learning task is now the first substantial surface after the announcement row: `DashboardPromoRow`, then `MyLearningCard`, then `CommunityCard`, `DiscoverLabsCard`, `SessionPlannerCard` (`src/features/student/pages/DashboardPage/index.tsx:194-223`). The support rail holds the mission widgets, stats, QOSE, certificate notice, leaderboard and weekly activity.
- The page keeps a consistent outer gutter through `PageBody` (`px-[var(--app-gutter,12px)]`, 12/16/24/30px) and `spacing="sections"` (`space-y-[var(--app-gap,32px)]`); column stacks use `gap-6`. Keep that rhythm rather than adding new spacing scales.
- `WeeklyMissionCard` still combines the full weekly objective list and today's mission in one widget by design. `CpEarnHint` was removed; note that `WeeklyBonusCard` now shows a second surface derived from the same engagement payload (bonus progress rather than a duplicate CTA).
- Initial dashboard loading is owned by the centralized `PageLoader` via `usePageDataReady(...)` (`src/features/student/pages/DashboardPage/index.tsx:167`). The removed `StudentSkeletons.tsx` described an older page and no longer exists; loading no longer presents a different hierarchy from the populated page.

### C. My Learning and learning data

- **Status:** Mostly fixed. Recent/Saved semantics, identity and empty states landed; two claims below were inverted by later work and are corrected in place.
- The three requested tabs exist in [`MyLearningCard.tsx`](../../src/features/student/components/dashboard/MyLearningCard.tsx), and their completeness now matches the spec:
  - **Current:** bootcamps are matched from public bootcamp catalog data to overview progress; in-progress content Labs are filtered from the unified catalog by known progress (`:257-266`).
  - **Recent:** IDs are read from `qyvora_recent_labs` in local storage. Recording is route-based: `AppShell` calls `recordRecentLearningPath(pathname)` on navigation (`src/features/student/layouts/AppShell.tsx:52-54`), which marks courses, Labs and bootcamps recent (`src/features/student/utils/savedLabs.ts:55-64`). There is no recommendation fallback; an empty list shows a true empty state (`:399-403`).
  - **Saved:** IDs are read from `qyvora_saved_labs` in local storage. `MyLearningCard` now receives `UNIFIED_LABS`, so saved/recent lists resolve practical Labs as well as content Labs (`src/features/student/pages/DashboardPage/index.tsx:205`, `MyLearningCard.tsx:268-282`). The bookmark control (`LearningBookmarkButton`) is rendered on `DiscoverLabsCard` rows (`DiscoverLabsCard.tsx:133`); MyLearning rows themselves are plain links (`MyLearningCard.tsx:196-203`), so the "save anywhere you can save" requirement is only partly met.
- Lesson progress is computed in [`savedLabs.ts`](../../src/features/student/utils/savedLabs.ts) from `qyvora_course_progress_<id>` written by [`CourseLessonPage`](../../src/features/student/pages/CourseLessonPage/index.tsx); it is browser-local and derives a percentage from completed lesson count. It is not in `/student/overview` and is not cross-device. Bootcamp progress is derived from the overview. The dashboard still does not supply practical-Lab progress to `MyLearningCard` (`DashboardPage/index.tsx:153-166` builds the map from `CONTENT_LABS` only).
- Learning rows now use the official item identity: `CourseBadge` for courses, `LabBadge` for Labs and the bootcamp brand logo for bootcamps (`MyLearningCard.tsx:116-134`). `DiscoverLabsCard` already used `LabBadge`.
- Progress renders as an always-visible compact bar plus percentage whenever a known value exists, including 0%; unknown progress renders nothing (`MyLearningCard.tsx:155-175`). The icon-to-percentage hover swap described in the original audit was not implemented; section 7 explicitly allowed an always-visible bar as the safer choice. Rows are compact (`p-3 sm:p-4`), with description clamped to two lines.
- Empty behavior is explicit: the Current panel shows an `EmptyState` ("No active learning yet") instead of recommendations (`:373-377`), Recent and Saved each have true empty states (`:399-403`, `:414-418`), and load failures render a distinct error branch with retry (`:353-387`).

### D. Your Stats and source-of-truth limits

- `/student/overview` is the dashboard's authoritative aggregate ([`student-course.controller.ts`](../../qyvora-backend/src/modules/student/controllers/student-course.controller.ts)). `getOverview` builds `xpSummary` and bootcamp modules and returns progress metadata; it does not return a dashboard-wide list of all Lab progress or earned badge records.
- `xpSummary.streakDays` is computed by the backend from activity dates ([`student-utils.ts`](../../qyvora-backend/src/modules/student/controllers/student-utils.ts)). The rank shown is a progression/rank **tier**, not a leaderboard place.
- The displayed CP value is the resolved CP balance (`xpSummary.totalXp`/the current user value). The backend resolves CP chain-first with a gated MongoDB fallback (`source: 'chain' | 'db_fallback'` in [`cp-token.service.ts`](../../qyvora-backend/src/core/services/cp-token.service.ts)). A distinct lifetime total now exists as `xpSummary.lifetimeXp` (ledger-backed), so "earned" and "balance" are separately available; the dashboard still labels its value "CP balance" (`YourStatsCard.tsx:61`). The original claim that rank thresholds subtract a signup bonus is stale: rank comes from the Progression Score, which is computed from verified activity and floored at `lifetimeXp`, independently of CP ([`progression-facts.ts`](../../qyvora-backend/src/shared/utils/progression-facts.ts):51, [`progression-tiers.ts`](../../qyvora-backend/src/shared/utils/progression-tiers.ts):1-14).
- `roomsCompleted` and `roomsTotal` are summed from `overview.modules`, which describe the student's bootcamp modules. Do not relabel this as all completed Labs. The card label now says "Bootcamp rooms complete" (`YourStatsCard.tsx:67`).
- `TopOperatorsCard` only fetches five weekly entries (client-side slice). It does not establish a general league position for the current student, though it now marks the signed-in row with a "You" badge when that row is inside the returned window (`TopOperatorsCard.tsx:77-96`).
- The backend `/student/skill-achievements` route ([`skill-achievement.controller.ts`](../../qyvora-backend/src/modules/student/controllers/skill-achievement.controller.ts)) returns per-skill distinct scenario counts and a rarity classification based on those counts. It is not an aggregate count of awarded badges. Weekly-operation badge names and completion credentials are separate data and should not be combined into a badge total without a product/data contract.

### E. Supporting widgets and state behavior

- **Status:** The error/empty/loading problems identified here are fixed; the remaining claims are still accurate.
- Community suggestions/follow counts and the weekly top-five leaderboard are genuinely different data and can both remain if the dashboard has room. There is no current dashboard announcement feed or invitation inbox; `CommunityCard` shows activity and suggested users.
- `DiscoverLabsCard` is catalogue-driven and not personalized. It now excludes active content Labs and anything opened recently, which removes the overlap with My Learning's Current/Recent panels (`DiscoverLabsCard.tsx:35-49`).
- `SessionPlannerCard` has real API-backed CRUD and useful empty/error states. It is a utility, not a primary learning task; creation is behind a secondary "Plan session" toggle (`aria-expanded`), and upcoming plans render first (`SessionPlannerCard.tsx:95-141`).
- [`useEngagement.ts`](../../src/features/student/hooks/useEngagement.ts) now exposes `loading`, `error` and `refetch` instead of collapsing failure to `null` (`:61`). The page passes all three into `WeeklyMissionCard` (`DashboardPage/index.tsx:228-233`), which renders a distinct loading (renders nothing while the page loader gates), an error card with Retry (`WeeklyMissionCard.tsx:84-103`) and a genuine empty state (`:108-123`).
- [`useStudentOverview.ts`](../../src/features/student/hooks/useStudentOverview.ts) exposes an `error`, and [`DashboardPage/index.tsx`](../../src/features/student/pages/DashboardPage/index.tsx) now reads it: a top alert with Retry (`:179-190`), plus `overviewError` passed into `YourStatsCard` (`:248`) and `MyLearningCard` (`:208`) so failed loads are not shown as zero-valued data.
- `CommunityCard` now has explicit loading ("Loading community…"), error and stale-refresh states (`CommunityCard.tsx:138-149,190-198`). `TopOperatorsCard` has loading, empty and error states; `SessionPlannerCard` has empty/error states; `QoseDashboardCard` and the certificate banner intentionally hide on request failure.
- No mock learning records were found in the dashboard path: the course/Lab catalogs are bundled product content. There are, however, fallback copy and values (`Candidate`, zero counts/CP, generic descriptions) that must remain visibly distinct from real populated data.

### F. Skill Matrix dependency check

> **Status:** Recommendation executed. `SkillMatrix` has no importer in `src/` and is out of the dashboard composition; the component, chart, stats, registry and skill-achievement API are all retained.

[`SkillMatrix.tsx`](../../src/features/student/components/dashboard/SkillMatrix.tsx) was rendered only by `DashboardPage`; its nested `SkillRadarChart`, `SkillStats` and the associated [`skillRegistry.ts`](../../src/features/student/utils/skillRegistry.ts) are part of that feature path. The registry combines bootcamp room counts, course completion from local storage and Lab scenario completion from local storage. The backend overview supplies only room counts, so the registry approximates the first N rooms as completed rather than receiving exact completed room IDs. The matrix is therefore not a source for the five proposed profile statistics and its percentages mix data sources with different persistence/accuracy.

Recommendation: remove the **Skill Matrix section from the dashboard composition** to reduce dashboard length and distraction, but do not delete the component, chart, registry or skill-achievement API as part of this redesign plan. First decide whether the matrix belongs on the profile/learning-progress destination and whether its approximate/local data should be corrected there. (Done: removed from the composition; the destination decision is still open.)

### G. Existing design system and interactions

> **Status:** Superseded for token and pattern rules by `docs/APP-UI-SYSTEM.md` and `docs/UI-PATTERN-INVENTORY.md`; the factual corrections below are applied in place.

- **Background/surfaces:** the app page uses `bg-canvas`. The current default dark theme is pure black across every layer: `bg-bg`, `bg-canvas`, `bg-bg-card`, `bg-bg-elevated` and `bg-surface` are all `#000000`, separated by 1px neutral borders (`src/styles/index.css:87-91,101-107`; `docs/APP-UI-SYSTEM.md` "Background rule"). The single brand accent is `#06B66F`; text is near-white `#EEF0EE`, with secondary/muted opacity variants. The design tokens also define light-theme values; this audit's dark values describe the current default palette, not a request to remove theme support.
- **Borders/radius/padding:** major cards follow `rounded-2xl`. `CardBase` and the calm `Card` now share the same flat surface and neutral border; accent borders are reserved for selection (`Card.tsx:51-55`, `:304`). Internal list items are rows separated by `border-border-subtle` dividers and spacing. Cards use `p-5 md:p-6` or the shared `p-[var(--app-card-pad)]` token. Prefer the calm surface and existing padding scale with dividers in place of extra card borders.
- **Typography/icons:** UI text is Ubuntu 400/500/700 and headings are weight 700 sentence case; JetBrains Mono is reserved for code, paths, IPs, tokens and terminal output (`docs/TYPOGRAPHY.md:26-27`, `src/styles/index.css:1246`). Space Grotesk and `font-display` are gone. Dashboard headings/labels use existing `type-h2`, `type-body-sm`, `type-meta` and related utility classes; keep that hierarchy rather than adding a second scale. Icons are named `lucide-react` icons, typically 16-20px inside 40-44px icon containers. Learning identity has official `LabBadge`/`CourseBadge` assets now used for catalog rows.
- **Hover/focus/motion:** card surfaces transition colors only; links change title/border/icon color on hover and learning/list links supply an accent `focus-visible` outline. `FilterTabs` has a selected state plus full tab semantics (`FilterTabs.tsx:45-73`). Bookmark controls are 44px boxes with hover and focus-visible styling (`MyLearningCard.tsx:74`). Progress bars animate width using the existing slow duration/smooth easing with `motion-reduce:transition-none`. Dashboard cards are individually wrapped with `ScrollReveal` and the page with `FadeIn`; retain or simplify those only after checking reduced-motion behavior. Reuse the existing 120/160/260/420ms motion tokens (`src/styles/index.css:24-27`) and global focus-visible treatment; do not add decorative glow or new animation effects.
- **Responsive behavior:** `AppShell` keeps horizontal navigation at desktop and switches to the full-screen mobile sidebar below `lg` (1024px). `PageBody` provides `px-[var(--app-gutter,12px)]`. The dashboard switches to the primary/support split at `lg` and to a single column below it (`TwoColumn.tsx:29`). The Skill Matrix two-card grid is no longer part of the page. The proposed responsive behavior is specified in §4.
- **Reference boundary:** borrow the reference's stated wider/narrower content relationship, compact rows and content-weighted widget sizing. Keep QYVORA's palette, mono/Ubuntu typography, icons, radius, card primitives and motion; do not imitate TryHackMe's brand treatment.

## 3. Proposed dashboard architecture

> **Status:** Landed. Implemented by `src/features/student/pages/DashboardPage/index.tsx:192-268` via `TwoColumn split="dash"`. Differences from this sketch: `DashboardHero` was replaced by `DashboardPromoRow`, `WeeklyBonusCard` was added to the support rail, and the certificate/QOSE notices sit in the support rail rather than above the composition.

Keep the existing route, shell and shared `PageBody`. Refactor the current page composition and existing widgets rather than introducing a parallel dashboard system:

```text
AppShell + existing student navigation
└─ PageBody
   ├─ CertificateClaimBanner (only when eligible)
   ├─ optional, contextual QOSE status/promo
   └─ responsive dashboard composition
      ├─ Primary learning column
      │  ├─ DashboardHero (compact continue objective)
      │  ├─ MyLearningCard (Current / Recent / Saved; primary surface)
      │  └─ Discover Labs (small, non-duplicative discovery list)
      └─ Supporting column
         ├─ YourStatsCard (identity + one compact metric arrangement)
         ├─ WeeklyMissionCard (current operation and daily mission, concise)
         ├─ CommunityCard (activity/suggestions)
         ├─ WeekActivity or TopOperatorsCard (compact, based on priority)
         └─ SessionPlannerCard (upcoming plans first; scheduling affordance)
```

The exact order of the lower-priority supporting widgets can be tuned after content-length review, but keep one explicit reading order; do not use masonry or height-based placement. The QOSE status can remain conditional and should not displace My Learning when irrelevant. Keep the certificate claim near the top because it is a time/action-specific notice.

Use one outer surface for each major widget. Inside surfaces, use headings, aligned metadata, divider-separated rows and compact metrics. A row is not a card: avoid its own background/border unless it is an independently selectable object. Use the existing `Card` calm surface for dashboard panels; retain `CardBase` for other features that rely on its current appearance.

## 4. Proposed layout and responsive behavior

> **Status:** Landed. Desktop split: `src/shared/components/layout/TwoColumn.tsx:14`; single column below `lg`: `TwoColumn.tsx:29`; touch targets and always-visible progress: `src/features/student/components/dashboard/MyLearningCard.tsx:74,155-175`, `YourStatsCard.tsx:101`.

### Desktop (wide desktop, approximately 1280px and above)

- Use the full content width with the existing responsive page gutters; the dashboard-only `max-w-[1360px]` constraint has been removed.
- Use a 12-column or equivalent fluid grid: approximately 8/12 primary and 4/12 supporting. The narrower column should still have a practical minimum width and the layout should not start before it can accommodate it.
- Put the hero and My Learning first in the primary column. Keep natural content heights; do not force equal-height cards. Place compact supporting widgets independently in the rail.
- Do not stretch cards to align with a taller neighbor. Let each widget size to content, with shared top alignment and consistent inter-widget gaps.
- Keep any broad discovery section low in the primary flow or spanning the full grid only if it has enough content to justify that width.

### Tablet (768px to the wide-desktop breakpoint)

- Prefer one predictable vertical content order rather than squeezing the learning panel and the long weekly-mission widget into equal columns.
- Keep hero and My Learning full width. Where useful, arrange only short supporting widgets (for example stats/activity or community/leaderboard) in a two-column subgrid; long mission/session content stays full width.
- Preserve visible section labels, avoid horizontal page overflow and do not require hover to reveal information.

### Mobile (below 768px)

- Single-column order: hero, My Learning, essential stats/mission, then contextual/supporting widgets. Keep the student topbar and its existing full-screen sidebar behavior unchanged.
- Make tabs wrap or scroll within their own control area without forcing the page wider. Learning rows keep the official icon, title and primary action visible; optional description text is clamped.
- Ensure bookmark and row-level controls meet the existing 44-48px touch-target guidance. Avoid placing a separate tiny action beside a full-row link.
- Render progress information by default or on both pointer hover and keyboard focus; on touch there is no hover state. Keep keyboard focus, screen-reader text and reduced-motion behavior equivalent to pointer interaction.

### Spacing and surfaces

- Retain the `PageBody` gutters and use a consistent 16-24px widget gap, adjusted only at existing breakpoints.
- Use the shared `rounded-2xl` major-card convention, neutral subtle borders and existing dark surface tokens. Keep accent for active tabs, links, progress and meaningful status.
- Prefer one outer panel, with internal padding aligned to existing `p-5 md:p-6` patterns. Use dividers for learning and leaderboard rows; use a small metric grid with dividers rather than a grid of nested cards.
- Avoid fixed/minimum heights unless a chart requires them. The dashboard should expand with content, not leave chart-sized empty regions.

## 5. Component-level changes

> **Status:** Implemented. Per-row status is in the reconciliation summary above; retained-but-unmounted files (`DashboardHero`, `LeagueCard`, `CpEarnHint`, `SkillMatrix`, `DailyMissionCard`, `WeeklyOperationCard`, `ActiveDeployments`) still exist with their tests.

| Existing component | Recommended action | Reason |
|---|---|---|
| `DashboardPage` | Refactor | Replace the equal-width stacks and page-level width cap with the primary/supporting responsive composition; centralize data-state distinctions and stop placing Skill Matrix after the full dashboard. |
| `PageBody` | Keep | It already supplies canonical full-width gutters and dashboard vertical rhythm. |
| `DashboardHero` | Refactor | Keep the current objective and CTA, but compact it so My Learning follows immediately and it does not dominate the first screen. |
| `MyLearningCard` | Refactor | Make it the primary learning surface; unify item types, correct Recent/Saved semantics, use true empty states and expose only known progress. |
| `LearningRow` / `BookmarkButton` | Refactor | Use existing official item badge/icon, compact content, avoid nested row cards, meet touch-target/focus requirements and add the purposeful progress-icon interaction. |
| `YourStatsCard` / `StatTile` | Refactor / Merge | Make this the single profile-and-statistics card; replace nested tiles with one aligned compact metric arrangement. Do not display unsupported badge/position numbers. |
| `LeagueCard` | Merge | Merge its progression/rank link into `YourStatsCard` or retain only a small leaderboard link; remove repeated CP/rank/streak surfaces. |
| `WeeklyMissionCard` | Refactor | Keep its real engagement data but reduce height and clarify loading/error/empty states; do not add another mission CTA surface. |
| `CpEarnHint` | Merge | Fold its contextual CTA into the mission widget or remove it from this page after checking whether another route imports it. It repeats the same engagement payload. |
| `CommunityCard` | Keep / Refactor | Keep real feed and follow functionality as a secondary widget; compact its header and make initial loading distinct from zero counts. Do not describe it as invitations. |
| `SessionPlannerCard` | Keep / Refactor | Preserve API-backed scheduling, but show upcoming plans compactly and make creation a clear secondary action so the form does not dominate the support column. |
| `TopOperatorsCard` | Keep / Refactor | Retain the public top-five preview if it remains useful; keep it distinct from the current user's progression tier and do not imply it is the user's league position. |
| `DiscoverLabsCard` | Refactor | Keep catalog discovery as a lightweight list; avoid duplicating My Learning's recommended empty state and "Recent" fallback. |
| `WeekActivity` | Keep | It is a compact optional activity summary from overview visits; keep it only if it adds information not already present in the streak metric. |
| `QoseDashboardCard` | Keep | Its state is context-specific and API-backed; keep conditional, but position it so it does not interrupt the primary learning flow. |
| `CertificateClaimBanner` | Keep | It is an eligibility-gated action notice, not a general dashboard card. |
| `SkillMatrix` | Remove from dashboard composition; retain component | It is tall, downstream of the main grid and uses approximate/mixed-source data. Decide on a better destination before any deletion or data-model change. |
| `SkillStats` / `SkillRadarChart` / `skillRegistry` | Keep pending destination decision | These are currently coupled to Skill Matrix and have no other discovered dashboard consumer; preserve them until the matrix's future home/data contract is decided. |
| `DashboardSkeleton` | Removed | Centralized `PageLoader` owns initial loading; no duplicate dashboard placeholder layout remains. |
| `DailyMissionCard`, `WeeklyOperationCard`, `ActiveDeployments` | Keep for now; verify consumers before cleanup | They are exported but not mounted by this dashboard. They should not be added alongside the current combined mission/catalog widgets. |
| `Card` / `CardBase` shared primitives | Keep | Reuse existing primitives; do not change global surface behavior for a dashboard-only redesign. Prefer the calmer `Card` for dashboard surfaces. |
| `FilterTabs` | Keep; audit semantics when refactoring tabs | It already provides the established visual pattern and selected state. Ensure the My Learning tab panel has complete keyboard and assistive-technology behavior without causing regressions to other consumers. |
| `StudentDesktopTopbar` / `StudentSidebar` | Keep | Existing responsive student navigation is owned by `AppShell`, not the dashboard page. |

## 6. Data and backend requirements

### Confirmed existing capabilities

> **Status:** Re-verified 2026-12-03. One row is stale (leaderboard endpoint) and the engagement "fix state reporting" limit is now resolved; everything else still holds with the limits noted.

| Need | Existing source | Limits to preserve |
|---|---|---|
| Profile identity | Auth user in `AuthContext`; `ProfileAvatar` already used by `YourStatsCard` | Current card falls back to `operator` when username is absent. |
| Streak | `/student/overview` → `xpSummary.streakDays`, computed server-side from activity dates | Do not derive a separate streak from the chart or browser state. |
| Rank tier | `/student/overview` → `xpSummary.progression.rank` | This is progression tier/label, not global leaderboard place. |
| CP balance | `/student/overview` → `xpSummary.totalXp`, resolved chain-first with DB fallback; user CP is also available | No distinct total-earned field is used by this card; `xpSummary.lifetimeXp` now supplies lifetime earned points separately. |
| Bootcamp progress/rooms | `/student/overview` → `modules`, `learningPath`, `progressMeta` | Room sums cover the bootcamp overview, not all platform Labs. |
| Weekly/daily objective | `/student/engagement` | State reporting is fixed: the hook exposes loading/error/retry and the mission card renders distinct loading, error and empty states. |
| Recent community/social relationships | `/student/community`, `/student/community/following`, `/student/community/followers` | Data is feed/suggestions/following, not invitations or announcements. |
| Session plans | `/student/session-plans` GET/POST/PATCH/DELETE | Dashboard currently uses GET/POST/DELETE. |
| Weekly leaderboard preview | `/public/leaderboard-v2?period=weekly&type=earned` (was `/public/leaderboard?period=week&limit=5`) | Top five only; does not provide a guaranteed position for the signed-in user. |
| Lab/course catalog and official icons | Frontend `UNIFIED_LABS`, `CONTENT_LABS`, `LabBadge`, `CourseBadge`, badge asset registry | Catalog metadata is bundled frontend data; it is not a per-user recommendation feed. |
| Content-Lab lesson completion | `CourseLessonPage` local storage key `qyvora_course_progress_<id>` | Browser-local only; no dashboard-wide backend progress in `/student/overview`. |
| Saved/recent preferences | `qyvora_saved_labs` and `qyvora_recent_labs` in `savedLabs.ts` | Browser-local only; local-only scope is now explicitly documented as intentional. |
| Practical-Lab completion writes | Existing student completion path/model (`LabCompletion`) | `getOverview` does not aggregate these into its dashboard payload. |
| Skill-related achievements | `/student/skill-achievements` | Returns per-skill distinct scenario counts/rarity, not a generic earned-badge total. |
| QOSE and credential prompts | Existing QOSE registration service and credential lookup | QOSE is a contextual product card; credentials are not automatically a badge-count source. |

### Missing or unresolved

> **Status:** Item 3 is resolved (`lifetimeXp` exists). Items 1, 2, 4, 5 and 6 remain open, with partial capabilities noted. Current data contracts are owned by `src/core/services/responseSchemas.ts`; dashboard structure by `docs/DASHBOARD_TREE.md`.

1. **Earned badge count:** **STILL OPEN.** No aggregate earned-badge count is present in the dashboard payload or any student endpoint (only `/student/skill-achievements` per-skill counts). Confirm the product definition and authoritative record/model before adding this metric. Do not use skill-achievement rows, weekly-operation badge labels or certificate credentials as a proxy.
2. **User's global/league position:** **STILL OPEN (partial capability).** `/public/leaderboard-v2` now returns ranked entries with `rank`, `earnedCp` and `cp` for up to 200 rows with `offset` (`qyvora-backend/src/modules/cp/services/leaderboard.service.ts:25-98`; client `src/core/services/cp.ts:236`), and the dashboard badge-marks the signed-in row when it falls inside the window (`TopOperatorsCard.tsx:77-96`). There is still no dedicated my-rank endpoint, and the dashboard shows only the top five. Confirm whether the desired number is a weekly ranking, all-time ranking or progression tier; if it is a place, either locate the user in a leaderboard window or add a backend read endpoint rather than calculating from the top-five preview.
3. **Points earned vs balance:** **FIXED.** `xpSummary.lifetimeXp` is computed server-side from the XP ledger and progression (`qyvora-backend/src/modules/student/controllers/student-utils.ts:149`), typed in `src/core/services/responseSchemas.ts:145`, and already displayed as "Lifetime XP" on profile pages (`src/features/student/pages/ProfilePage.tsx:194`). The dashboard keeps labeling its value CP balance (`YourStatsCard.tsx:61`), which preserves the distinction this item asked for.
4. **Practical-Lab progress and completed items:** **STILL OPEN (partial capability).** The completion write exists (`POST /student/labs/:labId/complete`, `student-course.controller.ts:363`) and completed-item lists are readable from `GET /profile` (`profile.controller.ts:135-137` `completedLabIds`, `completedCourseIds`, `labsCompleted`) and `/public/profiles/:handle` (`public.controller.ts:630-632`). `/student/overview` still returns no per-item progress percentages, and the dashboard still derives content-Lab progress from browser storage. Add an authoritative aggregate/read contract to the overview only after defining the needed statuses and percentages.
5. **Current/recent/saved persistence:** **STILL OPEN (scope now documented).** No server persistence exists; saved/recent remain browser-local keys. The local-only scope is explicitly documented as intentional in `src/features/student/utils/savedLabs.ts:3-8`, and recording coverage was broadened to route navigation (`src/features/student/layouts/AppShell.tsx:52-54`). Do not add an API merely to restyle the existing local behavior; server persistence is only necessary if these lists must follow the learner across devices.
6. **Recommendation/announcement/invitation content:** **STILL OPEN.** No personalized recommendation endpoint, announcement feed or invitation inbox is wired into the dashboard (student routes contain none; cohort invite codes at `student.routes.ts:282-284` are unrelated). Keep current catalog discovery accurately labeled and do not fabricate these datasets.

## 7. Interaction specifications

> **Status:** Landed as specified, with two notes: the progress affordance uses the always-visible bar this section explicitly permitted, and the bookmark control currently lives on `DiscoverLabsCard` rows rather than on every MyLearning row.

### Current / Recent / Saved

- **Current:** Show only truly active items: in-progress bootcamp/Lab work and its next destination. Keep the count aligned with visible, valid items. If there is no active item, show a clear empty state and a browse/start action; recommendations may appear below it but must be labeled as recommendations.
- **Recent:** Show items recorded as opened, in most-recent-first order, resolving all supported learning types from the unified catalog. An empty list gets a "nothing opened yet" state and browse action. Never substitute recommended items under a Recent label.
- **Saved:** Show explicitly bookmarked items across supported types. The bookmark action must be available anywhere an item can be saved, and unsave updates this list immediately. Keep local-only persistence clearly intentional unless a cross-device requirement is approved.
- Maintain stable tabs and scroll position when changing state. Keep selected-state indication, count, focus visibility and associated panel semantics. On mobile, controls remain operable without horizontal page overflow.

### Learning rows and progress hover/focus

- The row's main link opens the item's existing route. Keep the bookmark action a separate, labeled control so toggling a bookmark does not navigate.
- Identity uses the existing type-specific badge/icon (for example `LabBadge`/`CourseBadge`; preserve a distinct bootcamp identity). Title is primary, description is optional and clamped, type is secondary metadata, and the action/progress is subordinate.
- Show percentage only when a valid progress value exists. Keep known 0% distinct from unavailable progress. Do not infer completion from an item name, catalog ordering or badge color.
- On pointer hover **and keyboard focus**, the icon area may smoothly reveal a compact "NN%" status using existing transition tokens/easing. The icon/percentage swap must not move the row or steal pointer events. On touch, expose the progress without requiring hover. Provide a screen-reader label such as "NN percent complete"; respect reduced-motion preferences.
- Prefer an always-visible small progress bar/percentage if the icon transition would hide important state or be inaccessible. Treat the hover reveal as supplementary, not the only progress affordance.

### Statistics

- One card starts with profile identity and the authoritative progression tier/status, then shows compact, aligned labels and numeric values.
- The intended metric set is streak, rank/league, CP, completed rooms and earned badges. Use the existing progression tier in the rank slot unless an authoritative place is available; label the existing points value as CP balance unless an earned-points total is confirmed; scope room completion to bootcamp rooms; and leave the badge metric out until its source is confirmed rather than filling it with a proxy. Arrange the values compactly below identity, using existing metric/icon patterns instead of five independent cards.
- Use a single CP metric with a label that matches its data contract. Show completed bootcamp rooms only if explicitly labeled as bootcamp rooms.
- Show a leaderboard place only when the data identifies the ranking period/scope and returns the signed-in user's actual row/place. Show an earned-badge total only after a badge source is confirmed; otherwise omit the metric rather than substituting another count.
- Consolidate next-rank progress in this card if useful; do not repeat it in a second Competitive/League card.

### Supporting widgets, responsive use and motion

- Weekly/daily missions share one real-data widget with clear loading, empty and error states. The CTA points to the exact existing destination; it should not be repeated in a separate CP hint.
- Community, leaderboard, sessions, QOSE and credential prompts keep their current actions and API ownership. Use distinct widget heights based on content rather than forcing identical card dimensions.
- Hover/focus styles communicate an action or reveal meaningful status; no decorative motion is required. Use existing QYVORA motion tokens and preserve reduced-motion support. Keep the mobile topbar/overlay navigation unchanged.

## 8. Implementation roadmap

> **Status:** Phases 2, 3 and 4 landed. Phase 1 has no written mapping artifact but its underlying decisions are settled in code. Phase 5 could not be verified end to end from the repository.

This sequence is planning only; each phase is independently verifiable. Do not start backend work until the data questions in §6 are resolved.

### Phase 1 — Confirm metric and learning-data contracts

> **Status:** STILL OPEN as a written artifact; partially settled in code (see §6 items 3 and 5, and the error-vs-empty fixes in §2E).

- **Files/components:** `DashboardPage/index.tsx`, `useStudentOverview.ts`, `useEngagement.ts`, `savedLabs.ts`, backend `student-course.controller.ts`, `student.routes.ts`, `student-utils.ts`, leaderboard and credential/achievement data sources as needed.
- **Outcome:** A written mapping for each displayed metric and each learning item type, including known/unknown progress and whether saved/recent are intentionally browser-local.
- **Dependencies:** Product decision on rank scope, points terminology, badge definition and cross-device behavior.
- **Acceptance criteria:** Every planned displayed value maps to a real response/property or is explicitly omitted; no placeholder or inferred metric is presented as authoritative; request failure is distinguishable from a valid empty result.
- **Regression risks:** Changing cached overview/engagement contracts can affect the topbar, sidebar, bootcamp pages and other dashboard consumers. Keep existing API fields backward compatible and audit all hook consumers before changing their shapes.

### Phase 2 — Refactor the dashboard composition and loading geometry

> **Status:** FIXED. `src/features/student/pages/DashboardPage/index.tsx:192-268` (`TwoColumn split="dash"`, no page width cap, `SkillMatrix` removed), loader gate at `:167`.

- **Files/components:** `DashboardPage/index.tsx`, existing `DashboardHero`, `QoseDashboardCard`, `CertificateClaimBanner`, shared `PageBody` usage, centralized `PageLoader` gating.
- **Outcome:** Full-width, predictable primary/supporting composition; Skill Matrix is no longer in the dashboard composition, but its files/data remain intact.
- **Dependencies:** Phase 1 data-state decisions; no backend dependency for layout-only work.
- **Acceptance criteria:** Wide layout uses a wider learning area and narrower support rail; smaller breakpoints stack in the same logical order; no page-level width cap or fixed widget height; loader remains until required data is ready; no unrelated shell/navigation changes.
- **Regression risks:** Page height/order changes, conditional QOSE/certificate notices moving content, and topbar clearance if page padding is duplicated. Keep `PageBody` and `AppShell` as the layout owners.

### Phase 3 — Unify My Learning rows and states

> **Status:** FIXED. `src/features/student/components/dashboard/MyLearningCard.tsx` (identity `:116-134`, progress `:155-175`, panels `:327-419`) fed by `UNIFIED_LABS` (`DashboardPage/index.tsx:205`).

- **Files/components:** `MyLearningCard.tsx`, its `LearningRow`/`BookmarkButton`, `savedLabs.ts`, `UNIFIED_LABS`/catalog mapping, existing `LabBadge`, `CourseBadge`, `FilterTabs`.
- **Outcome:** A single compact learning surface with accurate Current/Recent/Saved panels and type-specific identity/progress.
- **Dependencies:** Phase 1 progress/persistence contract; Phase 2 composition.
- **Acceptance criteria:** Current only shows active items; Recent only shows recorded items and has a true empty state; Saved resolves every supported saved type; no recommendation is labeled Recent; each row opens the correct existing destination; progress is labeled only when known; badge/bookmark/link controls are keyboard and touch accessible.
- **Regression risks:** Existing local-storage keys must remain readable; event synchronization must continue; shared `FilterTabs` changes can affect other consumers; course and bootcamp destinations must remain unchanged.

### Phase 4 — Consolidate stats and supporting widgets

> **Status:** FIXED. `YourStatsCard.tsx` is the single stats card, `LeagueCard`/`CpEarnHint` are unmounted, and mission/session/community widgets expose honest loading/error/empty states. Residual: `WeeklyBonusCard` is a second engagement-derived surface.

- **Files/components:** `YourStatsCard.tsx`, `LeagueCard.tsx`, `WeeklyMissionCard.tsx`, `CpEarnHint.tsx`, `CommunityCard.tsx`, `SessionPlannerCard.tsx`, `TopOperatorsCard.tsx`, `DiscoverLabsCard.tsx`, `WeekActivity.tsx`.
- **Outcome:** One coherent identity/stats card, one non-duplicative mission widget, and appropriately compact supporting widgets.
- **Dependencies:** Confirmed metrics from Phase 1; Phase 2 placements. A badge-count or user-rank backend field is conditional, not a prerequisite to layout completion.
- **Acceptance criteria:** CP/rank/streak are not repeated across separate cards; the stats labels match the data contract; no unsupported badges or league positions appear; no separate CP hint repeats mission CTA; widget empty/error states remain honest; discovery is not duplicated as Current/Recent content.
- **Regression risks:** Removing a widget from the page must not remove its existing route/API functionality; do not fold distinct community/leaderboard data into an incorrect single metric.

### Phase 5 — Responsive, accessibility and state verification

> **Status:** UNVERIFIED. No recorded multi-viewport review artifact was found; static checks confirm single-column below `lg`, 44-48px targets, focus-visible outlines, `motion-reduce` on progress bars, and distinct loading/error/empty branches.

- **Files/components:** Dashboard page, all retained dashboard widgets, centralized `PageLoader` gating, shared tab/button primitives only if needed.
- **Outcome:** Verified desktop/tablet/mobile layouts and all loading, empty, error and populated states.
- **Dependencies:** Phases 2-4.
- **Acceptance criteria:** Review 360, 768, 1024, 1440 and 1920px widths; test keyboard-only tabs/links/bookmarks and screen-reader labels; verify 44-48px interactive targets, focus-visible states, no horizontal overflow, reduced-motion behavior, loading/error/empty states, and no data loss across the existing local-storage keys.
- **Regression risks:** Breakpoint changes may affect row wrapping and tab width; hover-only progress may be unavailable on touch; adding data to overview can affect its cache and all existing consumers.

## 9. Visual quality checklist

> **Status:** HISTORICAL. Forward-looking checklist for the redesign; most items are now enforced by `docs/APP-UI-SYSTEM.md` and `docs/UI-PATTERN-INVENTORY.md`. Current equivalents: full-width gutters and no page `max-w-*`, `TwoColumn` primary/support split, calm `rounded-2xl` surfaces, single stats card, official badges, always-visible progress, honest empty/error states, and `AppShell`-owned navigation.

- [ ] The primary learning task is visible immediately after the hero/eligible notice.
- [ ] At wide desktop widths, the learning column is visibly wider than the supporting rail.
- [ ] The layout has a clear top-aligned order and no masonry-driven reordering.
- [ ] The page uses the full available content width with the established responsive gutters.
- [ ] Major widgets use one calm QYVORA surface; list items are generally rows separated by spacing/dividers, not mini-cards.
- [ ] CP, rank tier, streak and progress are not repeated in separate widgets.
- [ ] There is no false "Recent" content and no fabricated metric or mock recommendation.
- [ ] Learning rows use existing official type-specific badges/icons, concise text and the correct route.
- [ ] Progress is displayed only when its source is known; hover/focus is smooth, stable, keyboard-accessible and not required on touch.
- [ ] Empty, loading and error states are visually distinct and do not masquerade as zero-valued populated data.
- [ ] Card padding, row alignment, radius and spacing follow existing QYVORA tokens/patterns.
- [ ] Accent color is reserved for meaningful active/progress/action states; no TryHackMe branding, colors, type or imagery is copied.
- [ ] No major panel is forced to a fixed height solely to align with another widget.
- [ ] Tablet and mobile orders prioritize learning and remain usable without horizontal page scroll.
- [ ] Navigation continues to come from the existing responsive `AppShell`.
- [ ] Reduced-motion, focus-visible and touch-target requirements are preserved.

## Source references reviewed

> **Status:** Paths re-checked 2026-12-03; relative links corrected so they resolve from `docs/audits/`. Current keepers for structure and rules are `docs/DASHBOARD_TREE.md`, `docs/APP-UI-SYSTEM.md` and `docs/UI-PATTERN-INVENTORY.md`.

- Frontend route/shell/page: `src/app/router.tsx`, `src/features/student/layouts/AppShell.tsx`, `src/features/student/pages/DashboardPage/index.tsx`, `src/shared/components/layout/TwoColumn.tsx`, `src/features/student/pages/UiKitPage.tsx` (DEV `/dashboard/ui-kit`).
- Dashboard components/data: `src/features/student/components/dashboard/`, `src/shared/components/PageLoader.tsx`, `src/features/student/hooks/useStudentOverview.ts`, `src/features/student/hooks/useEngagement.ts`, `src/features/student/utils/savedLabs.ts`, `src/features/student/utils/skillRegistry.ts`, `src/features/student/data/labs/`.
- Shared UI/design conventions: `src/shared/components/ui/Card.tsx`, `src/shared/components/ui/FilterTabs.tsx`, `src/shared/components/layout/PageBody.tsx`, `src/shared/components/layout/SiteTopbar.tsx`, `src/shared/components/LabBadge.tsx`, `src/shared/components/CourseBadge.tsx`, `src/styles/index.css`, `docs/TOKENS.md`, `../RESPONSIVE.md`, `../UI-PRINCIPLES.md`, `../UI-PATTERN-INVENTORY.md`, `../APP-UI-SYSTEM.md`, `../DASHBOARD_TREE.md`.
- Backend contracts inspected read-only: `../../qyvora-backend/src/modules/student/routes/student.routes.ts`, `controllers/student-course.controller.ts`, `controllers/student-utils.ts`, `controllers/skill-achievement.controller.ts`, `controllers/profile.controller.ts`, `../../qyvora-backend/src/modules/cp/services/leaderboard.service.ts`, `../../qyvora-backend/src/core/services/cp-token.service.ts`, `../../qyvora-backend/src/core/services/xp-ledger.service.ts`, `../../qyvora-backend/src/shared/utils/progression-facts.ts`, `../../qyvora-backend/src/shared/utils/progression-tiers.ts`, and `models/StudentOverview.ts`.
