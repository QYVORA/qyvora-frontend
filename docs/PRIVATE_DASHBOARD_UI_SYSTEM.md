# Private Dashboard UI System

> Last updated: 2026-12-11

This guide records the shared UI audit for the student and admin dashboards.
It defines component ownership and reuse. It does not define a separate visual
theme: [App UI System v2](APP-UI-SYSTEM.md) remains the site-wide source of
truth, and [Component Catalog](COMPONENT_CATALOG.md) remains the catalogue for
shared primitives outside the dashboard-specific entries below.

## Scope and audit method

Routes and shell ownership were checked against `src/app/router.tsx`,
`AppShell`, `AdminLayout`, their navigation components, dashboard feature
directories, shared component exports, component usages and existing dashboard
tests. The route inventory is in [Dashboard Tree](DASHBOARD_TREE.md).

Source review establishes responsive rules implemented in markup and tests. A
browser viewport review was not available in this audit, so no claim is made
that rendered pages were visually verified at device sizes.

## Ownership and placement

| Ownership | Place new code here when… | Examples |
|---|---|---|
| Global shared UI | It expresses a generic visual or interaction pattern with a clear reuse case outside one dashboard. | `src/shared/components/ui`, `layout`, `dashboard`. |
| Dashboard shared UI | It is specific to authenticated dashboards and is used by student and admin surfaces. | Existing dashboard metric/table/status primitives in `src/shared/components/dashboard`. |
| Student feature UI | It depends on student learning, progress, wallet or practice concepts. | `src/features/student/dashboard/components`, `wallet`, `simulations`. |
| Admin feature UI | It depends on admin workflows, data or permissions. | `src/features/admin/components/dashboard`, `cp-analytics`. |
| Page-specific UI | It composes one page and has no meaningful reuse case. | Keep with its page; extract only when reuse or complexity justifies it. |

Student and admin navigation have distinct interaction models and ownership.
Keep them in their respective feature folders; do not merge them because both
contain a sidebar or topbar.

## Approved dashboard component catalogue

The components below were verified in code. Shared primitives such as
`Button`, `Card`, `SectionCard`, `StatStrip`, `PageHeader`, `PageBody`,
`Input`, `Field`, `Select`, `Textarea`, `Switch`, `Toggle`, `Badge`, `Menu`,
`Avatar`, `EmptyState`, `ErrorState`, `DialogContent`, and `BottomSheet` are
catalogued in [COMPONENT_CATALOG.md](COMPONENT_CATALOG.md) and governed by
[APP-UI-SYSTEM.md](APP-UI-SYSTEM.md). Reuse those documented contracts rather
than copying or redefining their APIs here.

| Component and location | Purpose and use | Contract / variant summary | Responsive and accessibility notes |
|---|---|---|---|
| `Button` — `src/shared/components/ui/Button.tsx` | Every dashboard CTA and action. Avoid raw buttons except for documented native-control exceptions. | Native button attributes plus `variant` (`primary`, `secondary`, `danger`, `danger-solid`, `danger-outline`, `ghost`), `size` (`sm`, `md`, `lg`), `icon`, `trailingIcon`, `loading`, `to`, `href`, `download`, `external`, `ariaLabel`, `wrap`. | Link options render anchors; loading disables and announces busy state. Plain labels remain one line by default. Global target is 48px; preserve an accessible name for icon-only use. |
| `Card` — `src/shared/components/ui/Card.tsx` | Generic content or section surface; use recipe cards for identity/media. Avoid local border/background shells. | `children`, `as` (`div`, `article`, `section`, `li`), `id`, `selected`, `to`/`href`, `external`, `onClick`, `ariaLabel`, `muted`, `interactive`, `variant` (`default`, `nested`, `raised`), `tone` (`feature`, `hero`, `strip`, `header`), `className`. | Full width in its grid cell. Link and button behavior should use native semantics; `role="button"` cards need a name and keyboard activation. |
| `SectionCard` — `src/shared/components/ui/SectionCard.tsx` | Dashboard section with title row, optional icon/actions/description and body. | Required `title`; optional `icon`, `actions`, `description`, `children`, `className`, `bodyClassName`, `id`, `as` (`section`, `div`, `article`). | Header and action row wrap at narrow widths; semantic section is the default. Use for composition rather than nesting card shells. |
| `StatStrip` — `src/shared/components/ui/StatStrip.tsx` | Several equal metrics in one surface. Use instead of separate cards when values form one group. | Required `cells: { key?, value, label, icon?, accent? }[]`; optional `className`, accessible group `label`. | Two columns on narrow screens, auto-fit row from `sm`; `<dl>` pairs values and labels. |
| `StatCard` — `src/shared/components/ui/card/cards.tsx` | Generic card-system metric with optional hint or router destination. Used by the development UI kit and public blog content; not currently used by production student/admin pages. | Required `label`, `value`; optional `icon`, `hint`, `accent`, `layout` (`stack`, `row`), `to`, `className`. | Uses shared `Card`; the row layout is intended for concise metrics. This is distinct from the dashboard `StatCard` contract below. |
| `CompactStatCard` — `src/shared/components/ui/CompactStatCard.tsx` | Dense student sidebar metrics, including compact rank formatting. It is navigation context, not a general page metric card. | Optional `icon`, `className`, `onClick`, `href`; required `label`, `value`; optional `accent`, `isRank`. | Fixed compact 76px tile sized for the student drawer's dense stat group. Text truncates and long ranks get a title. Keep within that navigation context. |
| `Input`, `Field`, `Select` — `src/shared/components/ui/{Input,Field,Select}.tsx` | Standard dashboard forms. Prefer `Field` to bind a visible label, hint and error to one control. | `Input` extends native input props and adds `icon`, `trailing`, `error`; `Field` accepts `id`, `label`, `hint`, `error`, `required`, `className`, and one control child; `Select` extends native select props with required `options: { value, label, disabled? }[]`, `error`, and `leading`. | Native controls fill their parent width; use responsive field grids rather than fixed widths. Current shared `Input`/`Select` use `rounded-lg`, which conflicts with the v2 `rounded-md` control radius; see unresolved findings. |
| `Switch`, `Toggle` — `src/shared/components/ui/{Switch,Toggle}.tsx` | Boolean settings. `Toggle` supplies the labelled row; `Switch` is for a switch control where the label is composed elsewhere. | `Switch`: required `checked`, `onCheckedChange`, `label`; optional `disabled`, `className`. `Toggle` uses `checked`, `onCheckedChange`, `label`, optional `description`, `className`, `disabled`. Although its type extends native button attributes, the current implementation does not forward other attributes. | Switch exposes `role="switch"`, `aria-checked`, a 44px hit box and an accessible name. Preserve the compact track; do not force it to 48px square. |
| `EmptyState`, `ErrorState` — `src/shared/components/ui/{EmptyState,ErrorState}.tsx` | Successful empty result vs failed/partial data, respectively. Do not use an empty state for a request failure. | `EmptyState`: required `title`; optional `description`, `action`, `icon`, `className`. `ErrorState`: required `message`; optional `title`, `icon`, `className`, `severity` (`warning`, `error`), `bare`. | Keep each in its content slot. `ErrorState` exposes a live status. `EmptyState` currently uses `rounded-xl`, another existing primitive mismatch against the v2 `rounded-2xl` surface rule; see unresolved findings. |
| `PageHeader`, `PageBody` — `src/shared/components/ui/PageHeader.tsx`, `src/shared/components/layout/PageBody.tsx` | Canonical private-page heading and content wrapper. | `PageHeader`: `title`, optional `kicker`, `description`, `actions`, `metadata`, `titleId`, `className`, `hideText`. `PageBody`: `children`, optional `spacing` (`none`, `sections`), `className`. | `hideText` retains a screen-reader h1. `PageBody` fills available width and uses responsive app gutters and shell-safe clearance. |

### Dashboard primitives

| Component and location | Purpose and intended use | Contract and supported options | Responsive and accessibility behavior |
|---|---|---|---|
| `StatCard` — `src/shared/components/dashboard/StatCard.tsx`; export from `dashboard/root`, `dashboard/student`, `dashboard/admin` | One label/value metric, optionally with a trend or action. Used across admin overview, users, CP analytics, QOSE and bootcamp access. | Required `label`, `value`; optional `icon`, `trend` (`direction: up/down/flat`, `value`, optional `label`), `accent`, `layout: stack/row`, `onClick`, `href`, `className`, and native section attributes. Use the semantic metric value directly; do not embed an unrelated workflow. | Full width in its grid cell; action variants use shared `Button` and a 48px target. Non-interactive card uses a semantic container. UI values use Ubuntu; code-like values should be styled explicitly only when they are identifiers. |
| `DataTable<T>` — `src/shared/components/dashboard/DataTable.tsx`; export from `dashboard/root`, `dashboard/admin` | Client-side search, sortable columns, pagination and empty state for dashboard datasets. | Required `data`, `columns`, `keyExtractor`. A `Column<T>` has `key`, `header`, `render`, optional `sortable`, `hideOnMobile`, `className`, and `headerClassName`. Optional `searchable`, `searchPlaceholder`, `searchFilter`, `pageSize` (default 25), `emptyIcon`, `emptyTitle`, `emptyAction`, `mobileCard`, and `minWidth` (default 640px). Column keys for sorting must identify sortable row data. | On mobile the table is replaced by `mobileCard`; all current admin call sites provide it. Provide it for every new use or content is absent below `md`. At `md+`, the table scrolls horizontally inside its frame. Sort state uses `aria-sort`; controls use shared `Button`/`Input`/`Select`, live announcements and 48px targets. |
| `SyncIndicator` — `src/shared/components/dashboard/SyncIndicator.tsx`; export from `dashboard/root`, `dashboard/admin` | Last-sync, no-data or sync-error status with optional retry. Used by the admin dashboard page. | Required `lastSync: string | null`; optional `error`, `onRetry`. Retry is shown only when both an error and callback are provided. | Wraps status text as a live status and uses a shared `Button` for retry. Flex layout wraps naturally; preserve readable status text and a 48px action target. |

### Shell and page composition

| Component and location | Responsibility | Reuse boundary |
|---|---|---|
| `AppShell` — `src/features/student/layouts/AppShell.tsx` | Student shell, student topbar/drawer, page outlet, simulation provider, terminal/network tool hosts and PWA/status hosts. | Student route shell only. Do not use for admin or full-screen student tools. |
| `AdminLayout` — `src/features/admin/layouts/AdminLayout.tsx` | Forced-dark admin shell, admin topbar, collapsible desktop rail and page outlet. | Admin routes only. Do not add student navigation or a second rail. |
| `PageBody` — `src/shared/components/layout/PageBody.tsx` | Full-width signed-in page gutter, vertical clearance and optional section stack. | Use for private dashboard page content; `spacing` is `none` (default) or `sections`. Page body does not own headings or cards. |
| `PageHeader` — `src/shared/components/ui/PageHeader.tsx` | Page title, optional kicker, description, actions and metadata. | Use for page title composition; `hideText` preserves an `sr-only` h1 and is not a way to omit page semantics. |

### Feature-owned composition

| Location | Keep there for |
|---|---|
| `src/features/student/dashboard/components` | Student overview composition such as missions, activity, learning, progression, community, operator lists and skill displays. These are student-domain compositions, not generic cards. |
| `src/features/student/components/layout` | Student topbar, sidebar/drawer, search dialog and search results. |
| `src/features/admin/components/dashboard` | Admin tab content, data-specific table rows, filters, management forms and tab translation. |
| `src/features/admin/components/layout` | Admin topbar, desktop rail, mobile notifications and navigation grouping. |
| `src/features/admin/components/cp-analytics` | CP-specific charting, ledger and points controls. |

These feature components should compose the shared primitives where their
contracts fit. Do not extract a shared component merely because a student card
and an admin panel both have a border, title and padding.

## Standards for private dashboards

Use the shared tokens and rules in `src/styles/index.css` and
[APP-UI-SYSTEM.md](APP-UI-SYSTEM.md):

- Use the pure-black v2 surfaces, one-pixel border tokens and the single accent
  token. Do not add a dashboard-only palette or elevation system.
- Use Ubuntu for interface text and headings, JetBrains Mono only for code,
  paths, IPs, tokens and terminal output. Headings are weight 700 and sentence
  case. Use the canonical scale in [TYPOGRAPHY.md](TYPOGRAPHY.md).
- Use `rounded-2xl` for cards/panels, `rounded-md` for controls, and full radius
  only for pills and avatars. Use shared card components instead of hand-built
  card shells.
- Use `--app-gutter`, `--app-card-pad`, and `--app-gap` rather than inventing
  dashboard spacing. `PageBody` supplies the page gutter and standard clearance.
- Preserve shell-owned navigation and offsets. Student navigation is the
  topbar plus mobile drawer; admin navigation is the topbar, desktop rail and
  mobile drawer.
- Use semantic HTML, shared focus-visible treatment, labelled form controls,
  live status for async feedback, and 48px interactive targets (44px where the
  documented mobile exception applies). Shells already provide a skip link.
- Use the centralized page loader for initial page readiness. Keep local status
  feedback for independent operations. Use `DataTable` mobile cards as noted
  above; do not assume a horizontally scrollable desktop table is mobile
  support.

`docs/RESPONSIVE.md` defines the site breakpoint matrix. Relevant Tailwind
breakpoints are `md` (768px) for the shared data table and `lg` (1024px) for
desktop dashboard navigation. Test the actual layout at 360, 768, 1024, 1440
and 1920px when browser inspection is available; also inspect keyboard focus
and reduced-motion behavior.

## Reuse and extension rules

1. Search `src/shared/components`, `docs/COMPONENT_CATALOG.md`, and
   `docs/UI-PATTERN-INVENTORY.md` before adding a primitive.
2. Reuse a shared component when its purpose and interaction contract fit. Use
   the smallest dashboard export surface: `dashboard/student`,
   `dashboard/admin`, or `dashboard/root` for surface-neutral use. The flat
   root barrel remains for compatibility; do not add new ambiguous imports
   through it.
3. Keep feature/domain behavior in the student or admin feature tree. Keep
   one-off page composition next to its page.
4. Create a shared component only when it has a named responsibility, stable
   props, a meaningful second consumer, and a documented responsive and
   accessible contract.
5. Add variants as closed, typed options on the owning shared component when
   they represent the same responsibility. Avoid boolean combinations that
   create unrelated behaviors.
6. Use PascalCase component filenames and names; use `useThing` for hooks and
   lower camel case for utilities. Keep tests beside the owning component.
7. Preserve existing behavior and data ownership. A visual resemblance is not
   sufficient reason to move a component across feature boundaries.

## Audit decisions

| Classification | Findings |
|---|---|
| Keep | Shared `StatCard`, `DataTable`, `SyncIndicator`, global v2 primitives, and the separate student/admin shells have clear contracts and current consumers. Student dashboard overview components and admin tabs remain feature-owned. |
| Improve | `StatCard` used JetBrains Mono for ordinary metric and trend text. This was removed to follow the UI font rule. `PageBody` used a 32px fallback for section spacing while the canonical `--app-gap` is 24px; the fallback now matches the token. |
| Consolidate | No duplicate shared dashboard primitive was confirmed. The global card-system `StatCard` has overlapping metric semantics, but its API (`hint`, `to`) and public consumers differ from the dashboard version (`trend`, `href`, `onClick`); consolidation would cross the explicit public-route boundary and needs a separate contract migration. `CompactStatCard` is a dense navigation tile, not a duplicate. Student and admin navigation have different behavior and remain separate. Admin tab tables use the same `DataTable` with data-specific renderers/mobile cards rather than parallel table primitives. |
| Relocate | Dashboard and feature-owned code was grouped under its capability owner as part of the website-wide structure pass: student dashboard components/page/hooks/data under `student/dashboard`, admin `BootcampAccessPanel` under `admin/components/dashboard`, and wallet/marketplace/profile/settings code under their student capability folders. Shared primitives remain under `shared`; no dashboard behavior was promoted there. |
| Replace | No replacement was justified. Existing shared components and contracts remain in place. |
| Remove | No shared dashboard primitive was removed. The separate student-wide `ProfileCompletionBanner` was confirmed unused by repository-wide reference search and removed during the broader organization pass; it had no route, dynamic import, or barrel consumer. |

### Consistency findings and current limits

- Admin pages use the same shared `StatCard`, `DataTable`, `SectionCard`,
  `Button` and fields as the student-facing shared system, but several older
  admin tabs retain legacy `font-black`, uppercase/letter-spaced labels,
  `rounded-xl` controls, hard-coded English and hand-built form shells. This is
  an incremental migration backlog, not a reason to rewrite admin behavior in
  this architecture audit. Follow the v2 rules when those components are next
  edited.
- Admin mobile data tables currently pass dedicated `mobileCard` renderers;
  the component contract has been made explicit here because omitting that prop
  would hide table rows below `md`.
- The student dashboard export barrel exists, but the repository usage scan
  found no production imports of `dashboard/student/StatCard`; student overview
  composition currently uses its domain-specific feature components. Keep the
  barrel as the designated future import surface, but do not force a migration
  where no matching use case exists. The flat root barrel remains in use for
  compatibility exports such as shared dashboard translation.
- `Input`/`Select` use `rounded-lg` and `EmptyState` uses `rounded-xl` in their
  shared implementations, while the active v2 contract specifies `rounded-md`
  controls and `rounded-2xl` cards/states. These components also serve public
  surfaces. Changing them here would alter public UI, which is outside this
  audit's scope; track their correction as a cross-surface primitive update
  when public and private consumers can be reviewed together.
- Source inspection confirmed mobile drawer/desktop rail breakpoints and
  accessible skip links. No browser-based viewport inspection was performed;
  rendered clipping, density and touch behavior remain unverified visually.

## Validation expectations

For implementation changes, run affected unit tests, `npm run typecheck`,
`npm run lint`, `npm test`, and `npm run build` according to the repository's
validation instructions. For visual changes, inspect representative student
and admin pages at the responsive matrix and report which viewports were
actually observed. Do not infer visual validation from passing source tests.
