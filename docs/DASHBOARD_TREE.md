# Dashboard Tree

> Last updated: 2026-11-25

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

## Page rules

- Use `PageHeader` for the page title. `hideText` still renders an accessible `sr-only` h1.
- Use `PageBody` for content padding and full-width layout.
- Use `SectionCard`, `StatStrip`, `Card`, `Badge`, `Input`, `Field`, `Select`, `Switch` and `Toggle` before adding new primitives.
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
