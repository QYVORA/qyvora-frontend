# QYVORA Frontend — Agent Instructions

Operational rules for AI coding agents. Keep this file short. Detailed, current guidance lives in the
linked keepers and in `QYVORA-FE-STD-001`.

## Authority

When sources disagree: verified code and tests win for implementation; `QYVORA-FE-STD-001` wins for
cross-product frontend vocabulary and architecture; active repo keepers win for repo-local detail;
archived documents are evidence only.

- [QYVORA-FE-STD-001](../../knowledge/qyvora-docs/09-technical/cross-project/standards/QYVORA-FRONTEND-ARCHITECTURE-AND-DESIGN-SYSTEM.md)
- [Documentation index](docs/README.md)
- [App UI System v2](docs/APP-UI-SYSTEM.md)

## Before any UI work

1. Read `src/styles/index.css` and a close existing implementation.
2. Read `docs/APP-UI-SYSTEM.md`; it overrides older rules on every surface.
3. Search `src/shared/components` and `docs/COMPONENT_CATALOG.md` before creating anything.
4. Read the task-specific keeper: `FRONTEND_STRUCTURE.md`, `COMPONENT_IMPLEMENTATION_GUIDE.md`,
   `PUBLIC_PAGE_CONTRACT.md`, `DASHBOARD_TREE.md`, `MESSAGING_SYSTEM.md`, `TYPOGRAPHY.md`, etc.
5. Do not add comments to code unless explicitly requested.

## UI system v2

- One global `:root` token set; no per-surface scope hook. Pure black surfaces, one accent `#06B66F`,
  1px borders, no arbitrary gradients/glow/blur/shadow.
- Ubuntu 400/500/700 for UI; JetBrains Mono for code, paths, IPs, tokens, and terminal output.
  Headings are 700, sentence case; never `font-display`, `font-black`, or `tracking-widest`.
- Radius: cards and dialogs `rounded-2xl`; controls, buttons, rows, tabs, and chips `rounded-md`;
  pills and avatars full. No page-level `max-w-*`; use `--app-*` layout vars and `min-h-dvh`.
- Use `Button`, `Card`/`SectionCard`/`StatStrip`, `Input`/`Field`/`Select`/`Textarea`,
  `Switch`/`Toggle`, `Badge`, `Menu`, `Avatar`, tabs, and `OptionTile` from shared components.
- Cards use the shared card system, `aspect-[16/9]` media, and real artwork. Never hand-roll a card
  shell in a page or feature. `qyvora-local/no-local-card-shell` enforces this.
- All user-facing strings go through `useTranslation()`. Icons are named `lucide-react` imports.

## Architecture

- Alias `@/` everywhere; dependency direction `core → shared → features`, never the reverse.
- `src/app/router.tsx` is the single route map. `PublicShell`, `AppShell`, `AdminLayout`, and
  `AuthFormLayout` are the only active shells.
- One `SiteTopbar` serves public and app surfaces; `StudentDesktopTopbar` and `PublicNavigation`
  are thin wrappers. One sign-in menu: `AvatarMenu`. No bottom navigation anywhere.
- Backend owns auth, enrolment, progress, CP/XP, badges, credentials, and chain events. The content
  API owns curriculum definitions and is called only by the backend. Frontend never calls it.
- Rank follows CD-09: lifetime XP, persistent; CP is currency and never decides rank. Use backend
  progression data and `progression-tiers.ts`; do not hardcode rank tiers in UI.
- React contexts and domain providers are the state model. Do not add Zustand, Redux, React Query,
  or other dependencies without explicit approval.

## API data safety

- All reads and writes go through `request` from `@/core/services/request`; never use the default
  axios instance for data calls.
- Every endpoint needs a zod schema in `src/core/services/responseSchemas.ts`.
- Default lists to `[]` and objects to safe shapes; derive render data through guarded builders.
- No `any`, `as never`, new `no-unnecessary-condition` violations, or new non-null assertions.
- Add an empty-data test for every new endpoint. `?empty` works in dev only.

## Interaction, accessibility, and motion

- Define the message type first; follow `docs/MESSAGING_SYSTEM.md`.
- Page initialization uses `PageLoader` via `PageLoadingProvider`/`PageRouteReady`; independent
  operations keep small local status indicators. No skeleton layouts.
- Desktop uses `DialogContent`; mobile uses `BottomSheet`. Always supply title and aria labels.
- Labels use `htmlFor`/`id`; errors use `aria-describedby`; loading uses `role="status"`.
  Interactive targets are at least 48px (44px acceptable on mobile). Keep the focus outline.
- Respect reduced motion at CSS, `MotionConfig`, and component levels. Prefer `ScrollReveal`.
- Learning pages stay continuous reading experiences with `LearningContentRenderer`; keep steps
  expandable and labs' instruments. Do not reintroduce floating walkthrough chrome.

## Do not reintroduce

- Legacy layouts/components: `LandingLayout`, `StudentLayout`, `Navbar`, `Footer`, `RoomTopBar`,
  `PublicBottomNav`, `StudentBottomNav`, `GoCodeCarousel`, `CardGrid`, `OverlayManager`.
- `useNavInvert`/`data-nav-invert`, nav scroll-hide, bordered navbar link buttons, bottom navigation.
- `WalkthroughToolbar`, dual/floating walkthrough controls, skeleton components,
  `react-loading-skeleton`.
- `StudentNavPanel`, settings-mode student topbar variants, inline fullscreen walkthrough buttons.
- Fixed `h-dvh` on content sections, page-local gradients, heavy shadows, emoji icons.
- `zustand` or `@tanstack/react-query`.

## Validation and safety

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` after changes. App-UI changes
must pass `qyvora-local/no-legacy-app-style`; add newly migrated files to its target list.

Never create, switch to, or modify Git branches without explicit permission. Never touch, stage,
commit, or delete untracked user files. Work on the current branch only.

Historical frontend docs are preserved at
[`knowledge/qyvora-docs/archive/frontend-docs-2026-12-14/`](../../knowledge/qyvora-docs/archive/frontend-docs-2026-12-14/README.md).
They are evidence only; do not follow them as current instructions.
