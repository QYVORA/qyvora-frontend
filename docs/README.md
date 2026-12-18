# QYVORA Frontend Documentation

> Last updated: 2026-12-14

This is the active entry point for frontend work. Start with the short reading order below; use topic
files only when your task needs them. Code and tests are implementation truth.

## Authority order

1. Verified code and tests.
2. [QYVORA-FE-STD-001](../../../knowledge/qyvora-docs/09-technical/cross-project/standards/QYVORA-FRONTEND-ARCHITECTURE-AND-DESIGN-SYSTEM.md) — cross-product architecture, capability map, UI vocabulary, and AI context.
3. [`AGENTS.md`](../AGENTS.md) — repo-local operational rules.
4. Active keepers below — repo-local implementation detail.
5. Archive — historical evidence, never current guidance.

## Reading order

1. [`AGENTS.md`](../AGENTS.md) — mandatory operational rules.
2. [`FRONTEND_STRUCTURE.md`](FRONTEND_STRUCTURE.md) — folder placement, ownership, dependency direction.
3. [`APP-UI-SYSTEM.md`](APP-UI-SYSTEM.md) — site-wide v2 visual system and UI source of truth.
4. [`COMPONENT_CATALOG.md`](COMPONENT_CATALOG.md) — shared components and intended use.
5. [`COMPONENT_IMPLEMENTATION_GUIDE.md`](COMPONENT_IMPLEMENTATION_GUIDE.md) — cards, states, loaders, CP, CTAs.
6. [`PUBLIC_PAGE_CONTRACT.md`](PUBLIC_PAGE_CONTRACT.md) — public page shape and metadata.
7. [`DASHBOARD_TREE.md`](DASHBOARD_TREE.md) — private routes, shells, and ownership.
8. [`MESSAGING_SYSTEM.md`](MESSAGING_SYSTEM.md) — contact, service request, inbox, broadcast rules.
9. [`TYPOGRAPHY.md`](TYPOGRAPHY.md) — canonical type scale and reading-text rules.
10. [`UI-PATTERN-INVENTORY.md`](UI-PATTERN-INVENTORY.md) — existing implementations to reuse.

## Task-specific keepers

| Work area | Start here |
|---|---|
| Public route and component ownership | [`PUBLIC_UI_SYSTEM_AUDIT.md`](PUBLIC_UI_SYSTEM_AUDIT.md) |
| Product pages and beta downloads | [`PRODUCT_PAGE_PATTERN.md`](PRODUCT_PAGE_PATTERN.md) |
| Dashboard components | [`PRIVATE_DASHBOARD_UI_SYSTEM.md`](PRIVATE_DASHBOARD_UI_SYSTEM.md) |
| Marketing map and content taxonomy | [`MARKETING_MAP.md`](MARKETING_MAP.md), [`PUBLIC_CONTENT_TAXONOMY.md`](PUBLIC_CONTENT_TAXONOMY.md) |
| New feature checklist | [`NEW_FEATURE_RULE.md`](NEW_FEATURE_RULE.md) |
| Buttons and utility pages | [`BUTTON_SYSTEM.md`](BUTTON_SYSTEM.md), [`SYSTEM_STATUS_PAGES.md`](SYSTEM_STATUS_PAGES.md) |
| Learning content and status | [`LEARNING_CONTENT_ARCHITECTURE.md`](LEARNING_CONTENT_ARCHITECTURE.md), [`LEARNING_V2_STATUS.md`](LEARNING_V2_STATUS.md) |
| API boundaries | [`API_INTEGRATION.md`](API_INTEGRATION.md), [`ARCHITECTURE.md`](ARCHITECTURE.md) |
| PWA, SEO, testing, deployment | `PWA.md`, `SEO.md`, `TESTING.md`, `DEPLOYMENT.md` in this folder |
| Current priorities and known issues | [`ROADMAP.md`](ROADMAP.md), [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md) |

## Historical material

Superseded frontend reports, audits, and work prompts were moved to
[`knowledge/qyvora-docs/archive/frontend-docs-2026-12-14/`](../../../knowledge/qyvora-docs/archive/frontend-docs-2026-12-14/README.md)
on 2026-12-14. Their preserved relative links reflect their original location. Do not use them as
implementation instructions.

`docs/plans/` remains in the repository for implementation plans that are not current standards.
The landing pathway artwork prompt files remain at the repository documentation root.
