# Frontend Structure and Ownership

> Last updated: 2026-12-11. This guide defines where website code belongs. For visual rules, use [App UI System v2](APP-UI-SYSTEM.md); for approved shared UI, use [Component Catalog](COMPONENT_CATALOG.md).

## Architecture at a glance

```text
src/
├── app/       # Route table, app composition, providers
├── core/      # Framework-independent services and cross-cutting state
├── shared/    # UI and utilities reused across product domains
├── features/  # Auth, marketing, student, admin, and product domains
├── styles/    # Global tokens and primitive styles
└── test/      # Test setup and shared test helpers
```

`app` composes the application and selects feature pages. A feature may depend on `core` and `shared`; `core` and `shared` must not depend on feature modules. Feature-to-feature imports are a sign that ownership should be clarified: move truly domain-neutral code to `shared`/`core`, or make the consuming feature call an explicit public API. Avoid moving domain behavior into `shared` just to satisfy an import rule.

## Feature ownership and placement

Organize by product capability, then by code role. A feature folder owns the pages, components, hooks, data, services, types, and tests that implement that capability. Keep collaborators close to their owner instead of placing a feature-specific file directly in a broad category root.

```text
features/<domain>/<capability>/
├── pages/        # Route-level composition for the capability
├── components/   # Capability-owned UI and subcomponents
├── hooks/        # Capability-owned state/data hooks
├── data/         # Static/domain configuration and fixtures
├── services/     # Backend request functions
├── types/        # Domain types where they are shared by several files
└── __tests__/    # Tests close to the behavior they cover
```

Use only the folders a capability needs. A one-file page with no meaningful collaborators may remain in the domain's `pages/`. Once it owns a set of supporting components, hooks, or data, create a named capability folder and keep that group together. Keep a clear route page filename such as `WalletPage.tsx`; avoid ambiguous `index.tsx` for route entry points. A barrel is useful only when it defines a deliberate public API, not as a reflexive extra layer.

Current examples in this repository:

```text
features/
├── admin/
│   ├── components/dashboard/  # Admin dashboard tabs and access panel
│   ├── layouts/               # Admin shell/layout
│   └── pages/                 # Admin route pages
├── auth/                      # Authentication flows, forms, and auth-only layout
├── marketing/
│   ├── landing/                # Landing page, its blocks, hooks, and data
│   ├── components/             # Contact, services, tools, and other public UI
│   ├── content/                # Public product/content configuration
│   └── pages/public/           # Public route pages
└── student/
    ├── dashboard/              # Student dashboard page, components, hooks, data
    ├── economy/                # CP wallet and marketplace capabilities
    │   ├── wallet/             # Wallet page and wallet-specific components
    │   └── pages/              # Economy route pages without a larger submodule
    ├── overview/               # Overview state consumed across student surfaces
    ├── profile/                # Profile page and profile-owned components
    ├── settings/               # Settings page and settings data
    └── components/             # Student-wide components (e.g. navigation/onboarding)
```

This map is illustrative, not an exhaustive file listing. Follow the nearest capability owner; do not create empty folders to match the template.

## Shared UI: when and where

`src/shared/components/ui/` contains visual primitives with stable, domain-neutral contracts: buttons, inputs, dialogs, badges, cards, tabs, and similar building blocks. The catalog is the source of truth for what exists and its supported props/variants.

Reuse a primitive when its purpose and contract fit. For example, a dashboard metric may use the shared `StatCard`; a domain-specific card can compose that primitive and add its own data and behavior. A shared card shell does not make every card the same component. Student dashboard cards should remain dashboard-owned when their content or interactions are dashboard-specific; use the shared card primitive for consistent surface and behavior. Wallet-specific balance and transaction views belong to the wallet capability while using shared primitives where applicable.

Promote a component only when it has a clear domain-neutral responsibility and a real reuse case. Similar appearance alone is insufficient. Keep domain-specific composition, labels, data mapping, and actions in the owning feature. Do not make shared components import feature data or feature services.

Other shared ownership:

- `shared/components/layout/`: layouts used across multiple domains, not a page-specific shell.
- `shared/components/brand/`, `backgrounds/`, and `icons/`: domain-neutral brand visuals.
- `shared/hooks/` and `shared/utils/`: pure reusable behavior with no domain ownership.
- `core/services/`: app-wide infrastructure such as validated API requests, auth/session, and browser integrations.
- Cross-surface identity integrations used by features and shared UI belong in `core/services/` (for example, GitHub OAuth URL builders/navigation), not in one consuming feature.
- `features/<domain>/layouts/`: layouts owned by one domain, such as admin.

## Naming, tests, and imports

- Use `@/` aliases for project imports. Keep relative imports within a small local component folder only.
- Components and pages use descriptive PascalCase filenames; hooks use `useThing.ts`; data/config/utilities use descriptive camelCase names. Capability folders use kebab-case.
- Name a component for the role it performs, not its styling. Keep props explicit and variants finite and documented.
- Co-locate tests with the module they cover, normally in `__tests__/` beside the page/component/hook. Shared primitive tests live with that primitive.
- Keep route pages as composition: fetch/coordinate at the appropriate hook/service boundary and delegate distinct UI to owned components. Do not put unrelated capabilities in one component file.
- API reads/writes go through `request` and have response schemas, as described in [API Integration](API_INTEGRATION.md) and `AGENTS.md`.
- Do not create compatibility re-export files unless existing external imports require a migration bridge; update callers and remove dead bridges only after reference checks.

## Documentation ownership

- `docs/README.md` is the current documentation index and reading order.
- `docs/APP-UI-SYSTEM.md`, `docs/COMPONENT_CATALOG.md`, and `docs/COMPONENT_IMPLEMENTATION_GUIDE.md` own visual standards and shared UI contracts.
- `docs/FRONTEND_STRUCTURE.md` owns website-wide directory and code-ownership rules.
- `docs/DASHBOARD_TREE.md` and `docs/PRIVATE_DASHBOARD_UI_SYSTEM.md` cover private route/layout inventory and dashboard-specific component usage.
- Topic-specific documents own their domain details. Update the owning guide when an implementation changes.
- `docs/archive/` and `docs/audits/` hold historical records; they are not active standards unless linked from a current keeper document.
- Keep the repository root for project entry points and active contributor instructions. Put point-in-time reviews in `docs/audits/`, plans in `docs/plans/`, and superseded material in `docs/archive/`, preserving any useful context and updating links.

## Current migration note

Some older files still use broad `features/<domain>/components` or `pages` groupings. A source scan before the final boundary fixes found 48 imports from `src/shared`/`src/core` into feature modules (including test imports); main remaining clusters are:

- `shared/seo`, public navigation/footer, and redirect config consume marketing route/product catalogs.
- `shared/learning`, achievement constants, and breadcrumb/curriculum utilities consume student learning data and types.
- Auth-only `AuthFormLayout` has been moved to `features/auth/layouts`.
- Session-wide terminal cleanup has been moved behind `core/services/terminalStorage`; terminal-specific read/write helpers stay in the student terminal module.

Before moving the remaining clusters, settle ownership: public site catalogs may need a dedicated content/config owner; learning data shared by student routes and generic renderers needs an explicit learning-domain API. These decisions are recorded rather than guessed because they change who owns domain data. Re-run the import scan after each migration. The recent dashboard, economy/wallet, profile, settings, landing, admin dashboard, auth layout, terminal storage boundary, and OAuth service placements are examples of completed structure work, not evidence that the entire tree has been migrated.
