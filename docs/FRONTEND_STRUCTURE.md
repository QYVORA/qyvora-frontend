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

### Enforced ownership boundary

`qyvora-local/no-feature-imports-from-shared` runs as an error in the root ESLint configuration. It prevents `src/shared` and `src/core` production modules from importing feature modules, including static imports, re-exports, and literal dynamic imports. Test files are exempt so tests can exercise integration contracts. Legacy dependencies are recorded as exact source-file/import pairs in the rule; do not add an exception to silence a finding until the owning domain and runtime behavior have been inspected. Prefer moving neutral identity/config/types to `shared` or `core`, or moving feature behavior to an explicit feature-owned adapter. Remove each exception when its dependency is migrated.

The current exact exception list is temporary debt, not an approved target architecture. Its remaining clusters are tool-specific SEO enrichment, public navigation/product catalogs, student learning metadata consumed by shared renderers/utilities, and terminal/lab composition consumed by shared learning layouts. Keep a narrow list and review it when changing any listed file. The rule has focused regression tests in `eslint-plugins/qyvora-local/tests/` and is run by `npm test`.

## Documentation ownership

- `docs/README.md` is the current documentation index and reading order.
- `docs/APP-UI-SYSTEM.md`, `docs/COMPONENT_CATALOG.md`, and `docs/COMPONENT_IMPLEMENTATION_GUIDE.md` own visual standards and shared UI contracts.
- `docs/FRONTEND_STRUCTURE.md` owns website-wide directory and code-ownership rules.
- `docs/DASHBOARD_TREE.md` and `docs/PRIVATE_DASHBOARD_UI_SYSTEM.md` cover private route/layout inventory and dashboard-specific component usage.
- Topic-specific documents own their domain details. Update the owning guide when an implementation changes.
- Historical frontend records are preserved in [`knowledge/qyvora-docs/archive/frontend-docs-2026-12-14/`](../../../knowledge/qyvora-docs/archive/frontend-docs-2026-12-14/README.md); they are evidence only, not active standards.
- Keep the repository root for project entry points and active contributor instructions. Put implementation plans in `docs/plans/`; put point-in-time reviews and superseded material in the knowledge archive, preserving context and updating links.

## Current migration note

Feature folders still have some broad `components` and `pages` groupings. New capability work should follow the feature-placement rules above, and existing groups should be reorganized when a concrete ownership or discoverability issue is found rather than mechanically moving files.

The source boundary is now enforced by ESLint with exact legacy exceptions. Redirect configuration was moved into `src/app/publicRedirects.ts`, where route composition belongs. Brand identity used by shared metadata and global chrome lives in `src/shared/config/siteIdentity.ts`; marketing-only contact-page copy remains in marketing configuration. Schema builders use shared structural input contracts, so their core helpers no longer depend on feature types.

Remaining exceptions are intentionally not bulk-migrated: tool SEO enrichment reads the marketing tool registry; public navigation reads marketing product/tool registries; shared learning renderers and helpers consume student-owned learning data; and walkthrough layout composes student terminal/lab behavior. These are behavior-bearing dependencies. Before removing an exception, define a feature-owned adapter or a stable domain-neutral contract, update all consumers, and validate route output. The rule’s exact allowlist is the authoritative live inventory; this paragraph records the groups and rationale, not a second list that can drift.

Session-wide terminal cleanup is behind `core/services/terminalStorage`; terminal-specific read/write helpers remain in the student terminal module. Dashboard, economy/wallet, profile, settings, landing, admin dashboard, auth layout, and OAuth placements are ongoing structure examples, not evidence that every legacy folder has been migrated.
