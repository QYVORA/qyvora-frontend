# Page Loading Architecture & Skeleton Removal

## Scope

Application-wide frontend audit and removal of skeleton-screen loading. The work covered student, admin, public/marketing, bootcamp, HPB/QOSE, profile, auth, analytics/settings, and shared components. No third-party skeleton library was installed, and no dependency was removed.

## Skeleton inventory

### Removed source files

| Identifier | Original location | Usage | Dependencies | Styles | Type | Replacement |
|---|---|---|---|---|---|---|
| `Skeleton` (`text`, `card`, `icon`, `image`, `title`, `stat-value`) | `src/shared/components/ui/Skeleton.tsx` | Student/admin/public/shared components via direct imports and the `ui` barrel | `react` | `animate-pulse bg-bg-elevated` + variant classes | Reusable primitive | Deleted; call sites moved to centralized `PageLoader` or operation-level status text |
| `DashboardSkeleton` | `src/features/student/components/StudentSkeletons.tsx` | `DashboardPage` | `PageBody`, local `S`/`CardShell` | Pulse bars/cards | Page-specific | Deleted; `usePageDataReady(bootcampsLoading || overviewLoading)` |
| `ProfileSkeleton` | same | `ProfilePage` | `React`, local helpers | Pulse avatar/cards | Page-specific | Deleted; `usePageDataReady(loading || !profile)` |
| `NotificationsSkeleton` | same | `NotificationsPage` | local helpers | Pulse rows | Page-specific | Deleted; `usePageDataReady(loading)` |
| `SettingsSkeleton` | same | `SettingsPage` | local helpers | Pulse toggle rows | Page-specific | Deleted; `usePageDataReady(prefsLoading || loadingRecovery)` |
| `MarketplaceSkeleton` | same | `MarketplacePage` | local helpers | Pulse product cards | Page-specific | Deleted; `usePageDataReady(loading)` |
| `BootcampCourseSkeleton` | same | `BootcampCoursePage` | local helpers | Pulse phase cards | Page-specific | Deleted; `usePageDataReady(loading || overviewLoading)` |
| `BootcampRoomSkeleton` | same | `BootcampRoomPage` | local helpers | Pulse sidebar/steps | Page-specific | Deleted; `usePageDataReady(apiLoading)` |
| `CompetitiveSkeleton` | same | `CompetitivePage` | local helpers | Pulse leaderboard rows | Page-specific | Deleted; `usePageDataReady(loading)` |
| `CourseLessonSkeleton` | same | None | local helpers | Pulse lesson cards | Dead code | Deleted with file |
| `LabListingSkeleton` | same | 6 lab pages | local helpers | Pulse lab rows | Shared page skeleton | Deleted; each lab uses `usePageDataReady(loading)` |

### Removed inline/component skeletons

| Identifier | Original location | Replacement |
|---|---|---|
| `StatCardSkeleton`, `TableSkeleton` | `src/shared/components/dashboard/StatCard.tsx`, `DataTable.tsx`, `index.ts` | Removed component, branch, alias, barrel exports, and unused `loading` props |
| `CompactStatCardSkeleton` | `src/shared/components/ui/CompactStatCard.tsx` | Removed component, import, branch, and unused `loading` prop |
| `NotificationSkeleton` | `src/shared/components/notifications/NotificationList.tsx` | Loading renders nothing; test updated; `loading` prop retained for callers |
| `DiagramSkeleton` | `src/shared/learning/blocks/DiagramBlock.tsx` | Minimal `role="status"` indicator with spinner and sr-only text |
| Certificate loading placeholder | `src/shared/components/profile/CertificatesModule.tsx` | Minimal text status with `role="status"` |
| Auth image pulse placeholder | `src/shared/components/ui/AuthImage.tsx` | Flat neutral box; no pulse |
| Handle suggestion bars | `src/shared/components/HandleSuggestions.tsx` | Renders nothing while loading |
| Dashboard widget skeletons | `DailyMissionCard`, `WeeklyMissionCard`, `WeeklyOperationCard`, `TopOperatorsCard` | Render nothing while loading |
| Search result skeletons | `TopbarSearch`, `StudentSearchDialog` | Render nothing while loading; existing spinner retained |
| Admin dashboard/tab skeletons | `AdminDashboardPage`, `OverviewTab`, `QoseTab`, `InboxTab`, `AuditLogTab`, `IncidentsTab`, `InstructorTab`, `BootcampAccessPanel`, `TransactionLedger` | Page-level gate on dashboard; nested sections render nothing while loading; error/empty states preserved |
| Public skeletons | `LeaderboardPage`, `MarketPage`, `VerifyPage`, `BlogPostPage` | Page gates for leaderboard/market; operation-level status for verification; null Suspense fallback for lazy article |
| QOSE skeletons | `QoseRegistrationPage`, `QoseCoursePage` | `usePageDataReady(loading)` and null while loading |
| Public profile loader | `src/features/marketing/pages/PublicProfilePage.tsx` | Replaced direct `PageLoader` with `usePageDataReady(!loading)` |

### Styles and dependencies

- Removed all `animate-pulse` usages that represented skeleton placeholders.
- Removed the deleted file entries from `eslint-plugins/qyvora-local/rules/no-legacy-app-style.cjs`.
- No skeleton-specific CSS classes or keyframes existed; no CSS keyframe cleanup was required.
- No dependency removal was required: no skeleton library was installed. `react-loading-skeleton` existed only as a prohibition in docs.
- Retained non-skeleton pulses: status dots, terminal cursors, `diagram-pulse`, `pulse-error`, and decorative `--card-shimmer`.

## Centralized loading architecture

### Existing infrastructure reused

- `src/shared/components/PageLoader.tsx`: existing full-screen `PageLoader` and `DelayedPageLoader` visual.
- `src/shared/components/ErrorBoundary.tsx`: existing error boundary with a `PageReadySignal` gate in the default fallback.
- `src/app/App.tsx`: root provider composition.
- `src/app/router.tsx`: per-route `Wrap`, auth guards, shell gates.
- `useAuth().loading`: authoritative auth initialization signal.

### New coordination layer

- `PageLoadingProvider` in `src/shared/components/PageLoader.tsx` tracks ready gates by route pathname.
- `PageRouteReady` registers the route/chunk gate inside each `Wrap` Suspense boundary.
- `usePageDataReady(ready)` lets a page register one critical-data gate.
- `PageReadySignal` releases the loader when an error boundary renders.
- Provider state is keyed by `location.pathname`, so stale gates from an outgoing route cannot unblock a new route.
- Gate cleanup unregisters on unmount, route change, or readiness change.
- `DelayedPageLoader` keeps a 140 ms mount delay to avoid flashes for very fast loads; all routes share the same loader visual.
- A root `Suspense fallback={null}` in `App.tsx` covers lazy shells while the centralized overlay remains visible.

### Router consistency changes

- Leaf `Suspense` fallback changed from a second loader instance to `null`; the provider owns the only overlay.
- Docs tool routes now use `Wrap`, `ErrorBoundary`, `PageRouteReady`, and `Suspense`.
- Added `AdminShellGate` mirroring `StudentShellGate` so admin chrome cannot flash for guests or during auth restore.
- `StudentOnly`, `AdminOnly`, `StudentShellGate`, and `AdminShellGate` register auth readiness and render nothing while auth is initializing.

## Affected pages

- Student: dashboard, profile, notifications, settings, marketplace, certificates, competitive, bootcamp course, bootcamp room, QOSE course, QOSE registration, 6 lab detail pages.
- Admin: dashboard and its dashboard/audit/incident/instructor/QOSE/access/ledger sections.
- Public: public profile, leaderboard, market, credential verification, blog post lazy content.
- Shared: notification list, certificates module, auth image, handle suggestions, diagram block, stat/table primitives.
- All other routed pages inherit the same lifecycle through `Wrap` and `PageRouteReady`.

## Loading lifecycle

1. A route transition begins; the provider sees a new pathname with no ready gates and shows the centralized loader.
2. The root and leaf `Suspense` boundaries keep incomplete lazy shells/pages off screen.
3. `PageRouteReady` registers the route gate after the page module and DOM mount commit.
4. Pages with critical data call `usePageDataReady(...)`; while any gate is false, the loader stays visible.
5. When all gates for the current pathname are true, the loader unmounts and the fully populated page is visible.
6. Failed requests are handled by existing hooks/pages that clear `loading` in `finally` paths and render existing error/empty states; `PageReadySignal` releases the loader if an error boundary takes over.
7. Rapid navigation is keyed by pathname; stale path gates are ignored and unregistered on cleanup.

Background requests (notifications, search suggestions, image warmups, activity calendar, credential checks, lazy diagram/article chunks) do not block the page and retain their own minimal status or existing spinner.

## Verification

Executed in `qyvora-frontend`:

- `npm run typecheck` — passed.
- `npm run lint` — 0 errors, 768 pre-existing warnings.
- `npm test -- --reporter=dot` — 124 test files passed, 713 tests passed, 1 skipped.
- `npm run build` — passed; 56 pages prerendered; no skeleton chunks emitted.
- `npx vitest run src/shared/components/__tests__/PageLoader.test.tsx` — 2 tests passed.

Static checks:

- No `Skeleton` or `StudentSkeletons` imports or active source usages remain.
- No skeleton-specific `animate-pulse` placeholders remain; retained pulses are status/cursor/animation effects only.
- No new dependency was introduced.
