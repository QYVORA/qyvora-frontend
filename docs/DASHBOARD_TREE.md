# Dashboard Tree

> Last updated: 2026-11-27

This document maps the signed-in dashboard surfaces and the rules that apply to them.

## Shell

All signed-in dashboard routes use `AppShell`. `StudentDesktopTopbar` is a thin wrapper over `SiteTopbar`. Mobile navigation uses the full-screen sidebar. There is no bottom navigation.

## Route groups

- Overview: `/dashboard`
- Learning: labs, courses, bootcamp rooms, lesson pages
- Profile: `/dashboard/profile`, public `@/:username`
- Progress: certificates, leaderboard, wallet, marketplace
- Communication: notifications, inbox, messages
- Settings: `/dashboard/settings` and in-page settings sections

## Shared dashboard component tree

`src/shared/components/dashboard/index.ts` adds surface namespaces while keeping the existing flat named exports:

| Surface | Barrel | Exports |
|---|---|---|
| `dashboard/root` | `dashboard/root/index.ts` | `StatCard`, `DataTable`, `SyncIndicator` |
| `dashboard/student` | `dashboard/student/index.ts` | `StatCard` |
| `dashboard/admin` | `dashboard/admin/index.ts` | `StatCard`, `DataTable`, `SyncIndicator` |

Import the smallest surface that fits. Flat named exports remain supported for existing imports. The primitives are App UI System v2: flat `rounded-2xl` surfaces, `rounded-md` controls, token utilities, `Button`/`Input`/`Select`, and no legacy display type or heavy chrome. Shared strings live in `dashboard/useTranslation.ts`.

## Page rules

- Use `ui/PageHeader` for the page title. There is no `dashboard/PageHeader`; `hideText` still renders an accessible `sr-only` h1.
- Use `PageBody` for content padding and full-width layout.
- Use the dashboard surface barrels for `StatCard`, `DataTable` and `SyncIndicator`.
- Use `SectionCard`, `StatStrip`, `Card`, `Badge`, `Input`, `Field`, `Select`, `Switch` and `Toggle` before adding new primitives. There is no `dashboard/EmptyState`; use `ui/EmptyState` or the `DataTable` empty state.
- Learning items use `LearningCard`. Steps use `LearningTaskAccordion`.
- Signed-in routes render `<SEO noindex />`.
- Walkthrough text uses the blog reading style and full width.

## Do not reintroduce

- Settings-mode topbar variants
- Student bottom navigation
- Floating walkthrough toolbars
- Skeleton layouts
- A second overlay system

## Validation

Run the full validation suite after dashboard changes. New migrated files must pass `qyvora-local/no-legacy-app-style`.
