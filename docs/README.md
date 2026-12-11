# QYVORA Frontend Documentation

> Last updated: 2026-12-11

Start here. Read the documents in this order before you change UI.

## Reading order

1. **[AGENTS.md](../AGENTS.md)** - Operational rules for agents and the do-not-reintroduce list.
2. **[FRONTEND_STRUCTURE.md](FRONTEND_STRUCTURE.md)** - Website-wide code ownership, folder placement, and dependency rules.
3. **[APP-UI-SYSTEM.md](APP-UI-SYSTEM.md)** - Site-wide v2 visual system. This is the UI source of truth.
4. **[COMPONENT_CATALOG.md](COMPONENT_CATALOG.md)** - Shared components and their intended use.
5. **[PUBLIC_UI_SYSTEM_AUDIT.md](PUBLIC_UI_SYSTEM_AUDIT.md)** - Verified public route and component ownership audit, including tool documentation.
6. **[COMPONENT_IMPLEMENTATION_GUIDE.md](COMPONENT_IMPLEMENTATION_GUIDE.md)** - Exact rules for cards, interaction states, loaders, CP, and CTAs.
7. **[PUBLIC_PAGE_CONTRACT.md](PUBLIC_PAGE_CONTRACT.md)** - Required shape and metadata for every public page.
8. **[PRODUCT_PAGE_PATTERN.md](PRODUCT_PAGE_PATTERN.md)** - Reusable pattern for product pages and beta downloads.
9. **[MESSAGING_SYSTEM.md](MESSAGING_SYSTEM.md)** - Contact, service request, inbox, and broadcast rules.
10. **[DASHBOARD_TREE.md](DASHBOARD_TREE.md)** - Private route inventory, shells, and ownership.
11. **[PRIVATE_DASHBOARD_UI_SYSTEM.md](PRIVATE_DASHBOARD_UI_SYSTEM.md)** - Dashboard component audit, catalogue, and reuse rules.
12. **[MARKETING_MAP.md](MARKETING_MAP.md)** - Public route groups and product message rules.
13. **[NEW_FEATURE_RULE.md](NEW_FEATURE_RULE.md)** - Pre-write checklist for new features.
14. **[TYPOGRAPHY.md](TYPOGRAPHY.md)** - Canonical type sizes and reading-text rules.
15. **[UI-PRINCIPLES.md](UI-PRINCIPLES.md)** - Supporting summary of enforced UI rules.
16. **[UI-PATTERN-INVENTORY.md](UI-PATTERN-INVENTORY.md)** - Existing pattern implementations in code.
17. **[BUTTON_SYSTEM.md](BUTTON_SYSTEM.md)** - Button size, spacing, state, and exception rules.
18. **[SYSTEM_STATUS_PAGES.md](SYSTEM_STATUS_PAGES.md)** - Config-driven error and utility page rules.
19. **[PUBLIC_CONTENT_TAXONOMY.md](PUBLIC_CONTENT_TAXONOMY.md)** - Resource, tool, blog, and beta classification rules.

## Project status

- **[ROADMAP.md](ROADMAP.md)** - Live product roadmap and current priorities.
- **[KNOWN_ISSUES.md](KNOWN_ISSUES.md)** - Open issues a developer should know before touching related code.

## Precedence

`APP-UI-SYSTEM.md` wins for visual rules. `AGENTS.md` wins for operational rules. Code wins when a document is stale. Update the document after the code change.

## Other documentation

Use the topic files in this folder for architecture, API, auth, routing, learning systems, PWA, SEO, testing, and deployment. Start with the reading order above for UI work.

- **[SUBDOMAIN-HANDOFF.md](SUBDOMAIN-HANDOFF.md)** - Current Cloudflare/Netlify state, frontend host routing, pushed commit, live route verification, and deferred staging steps.

Two subfolders hold work that is no longer part of the live documentation set:

- [`archive/`](archive/) - superseded design, component, learning, session, and one-off fix/audit reports. Each archived file starts with an `ARCHIVED. See ...` line naming its current keeper docs.
- [`audits/`](audits/) - point-in-time audit and remediation reports that were reconciled against the code and then retired. Each starts with an `ARCHIVED. See ...` line naming its current keeper docs.
- [`plans/`](plans/) - active or historical implementation plans that are not the current architecture/UI standard.
- [`archive/work-prompts/`](archive/work-prompts/) - retained one-off prompts from completed work; these are not implementation requirements.

Landing pathway artwork prompts live in `LANDING_PATHWAY_LEARN_IMAGE_PROMPT.md`, `LANDING_PATHWAY_PRACTICE_IMAGE_PROMPT.md`, and `LANDING_PATHWAY_WORK_IMAGE_PROMPT.md`.
