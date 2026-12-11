# Dashboard Tree

> Last updated: 2026-12-11

This document maps the private dashboard routes and their layout ownership. The
component standards and audit decisions are in
[PRIVATE_DASHBOARD_UI_SYSTEM.md](PRIVATE_DASHBOARD_UI_SYSTEM.md).

## Route and shell ownership

Routes below are taken from `src/app/router.tsx`. Student access is guarded by
`StudentOnly` and the student shell gate; admin access is guarded by
`AdminOnly` and the admin shell gate. `ADMIN_PATH` is the configured private
prefix from `src/shared/utils/adminPath.ts`.

| Route | Surface | Layout | Notes |
|---|---|---|---|
| `/dashboard` | Student | `AppShell` | Overview. |
| `/dashboard/qose` | Student | `AppShell` | Registration page. |
| `/dashboard/bootcamps/:bootcampId` | Student | `AppShell` | Bootcamp overview route. |
| `/dashboard/bootcamps/:bootcampId/modules/:moduleId/rooms/:roomId` | Student | `AppShell` | Legacy module room route. |
| `/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId` | Student | `AppShell` | Phase room route. |
| `/dashboard/courses/:courseId` | Student | `AppShell` | Course lesson route. |
| `/dashboard/marketplace`, `/dashboard/wallet`, `/dashboard/earn`, `/dashboard/shop` | Student | `AppShell` | Economy and marketplace pages. |
| `/dashboard/profile`, `/dashboard/profile/:username` | Student | `AppShell` | Own or public-in-dashboard profile view. |
| `/dashboard/certificates`, `/dashboard/notifications`, `/dashboard/settings`, `/dashboard/settings/:section` | Student | `AppShell` | Account and progress pages. |
| `/dashboard/competitive`, `/dashboard/networks` | Student | `AppShell` | Competition and network pages. |
| `/dashboard/labs` and `/dashboard/labs/{privesc,passwords,sql-injection,osint,kill-chain,web-access-control,api-security,automation,methodology,network-security,wlan-security,ad-enum,attack-paths}` | Student | `AppShell` | Catalogue and lab workspaces. |
| `/dashboard/tools/terminal`, `/dashboard/tools/network-visualizer` | Student | None | Full-screen tools; still student guarded. |
| `/dashboard/learning-blocks-demo`, `/dashboard/ui-kit` | Student | `AppShell` | Development-only routes. |
| `${ADMIN_PATH}/dashboard` | Admin | `AdminLayout` | One route; `?tab=` selects among dashboard sections. |

`/dashboard/bootcamps` and `/dashboard/courses` redirect to `/dashboard/labs`.
Legacy aliases such as `/profile` and `/settings` also redirect into the student
dashboard. They are not additional private page implementations.

The admin `tab` values are `overview`, `users`, `bootcamps`, `instructor`,
`zero_day`, `cp`, `inbox`, `broadcast`, `audit`, `security`, `incidents`,
`certificates`, and `qose`. They render within `AdminDashboardPage`; certificate
templates are a tab component, not a separate router path.

## Layouts

| Layout | Owner | Structure and responsive behavior |
|---|---|---|
| `AppShell` | `src/features/student/layouts/AppShell.tsx` | Shared `SiteTopbar` through `StudentDesktopTopbar`; full-screen `StudentSidebar` drawer below desktop; no desktop rail or bottom navigation. Owns learning simulation and tool hosts. |
| `AdminLayout` | `src/features/admin/layouts/AdminLayout.tsx` | `AdminTopbar`, collapsible fixed `AdminSidebar` at `lg+`, topbar hamburger and drawer below `lg`; forced dark theme. Rail width is persisted locally. |
| Full-screen tools | Their student route components | Do not mount `AppShell`; navigation chrome is intentionally omitted. |

Both shells provide the `#main-content` target and skip link through their
topbars. The admin layout owns top and rail clearance; pages should not add a
second shell offset.

## Component ownership

| Layer | Location | Examples and responsibility |
|---|---|---|
| Global shared UI | `src/shared/components/ui`, `layout`, `dashboard` | `Button`, `Card`, `SectionCard`, fields, `PageHeader`, `PageBody`, `StatCard`, `DataTable`, `SyncIndicator`; visual and interaction primitives reusable across surfaces. |
| Dashboard shell chrome | `src/features/student/layouts`, `src/features/student/components/layout`; `src/features/admin/layouts`, `src/features/admin/components/layout` | Navigation and shell behavior owned by the respective dashboard; not interchangeable merely because both display navigation. |
| Student feature components | `src/features/student/components` | Overview composition, learning-specific interactions, wallet, simulations and tools. Keep feature and domain behavior here. |
| Admin feature components | `src/features/admin/components` | Admin dashboard tabs, analytics, management forms and admin navigation. Keep admin data and permissions here. |
| Page-specific | Next to its page or in that page's feature folder | One-off composition with no meaningful second use. Do not promote based only on visual similarity. |

The shared dashboard exports retain a flat compatibility barrel. New admin
consumers should import from `dashboard/admin`; new student consumers should
import from `dashboard/student`; use `dashboard/root` only when the component is
truly surface-neutral. See the private UI system guide for the approved
component catalogue and migration findings.

## Page rules

- Use `PageHeader` for page titles and `PageBody` for the canonical dashboard
  content gutter and vertical clearance.
- Reuse shared UI components before adding a dashboard primitive. The generic
  `ui/EmptyState` and `DataTable` empty state are approved; there is no separate
  dashboard `EmptyState`.
- Admin tab tables must provide `mobileCard`; the shared table only displays its
  semantic table at `md` and above.
- Learning items use `LearningCard`; learning steps use `LearningTaskAccordion`.
- Authenticated dashboard routes are private and must remain `noindex`.
- Use the global App UI System v2 tokens and rules; this file does not define a
  separate dashboard theme.

## Do not reintroduce

- Student bottom navigation or a second desktop student rail.
- Floating walkthrough toolbars or skeleton page layouts.
- Settings-mode topbar variants or a second overlay manager.
- A second mobile navigation system beside the shell-owned drawer.
