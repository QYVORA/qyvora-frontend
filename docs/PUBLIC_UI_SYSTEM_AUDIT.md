# Public UI System Audit

> Last updated: 2026-12-11. Routes and consumers were checked against `src/app/router.tsx`, feature pages, shared component implementations, imports, and available tests. This audit covers public marketing/content routes, tool documentation, legal/utility pages, public profiles, and unauthenticated auth routes. It does not cover student or admin pages.

## Route and shell inventory

The canonical route table remains [ROUTING.md](ROUTING.md). The public surface includes:

| Route family | Routes / examples | Shell and verified ownership |
|---|---|---|
| Public home and discovery | `/`, `/learn`, `/learn/hpb`, `/learn/qose`, `/learn/simulations`, `/learn/simulations/:slug`, `/courses/:courseId` | `PublicShell`; landing and learning compositions in `features/marketing`, with shared hero, card, learning-card, and CTA primitives where their contracts fit. |
| Products and services | `/tools`, `/tools/:slug`, `/services`, service detail routes, `/ai`, `/market`, `/cp`, `/chain` | `PublicShell`; feature-owned page compositions use shared `PublicHeroBand`, `MediaCard`/`ContentCard`, `Button`, and `FinalCtaCard` where appropriate. `ServiceDetailPage` is intentionally shared within the services feature. |
| Editorial and company | `/blog`, `/blog/:slug`, `/about`, `/about/team`, `/leaderboard`, `/contact`, `/faq`, `/resources`, `/changelog` | `PublicShell`; blog cards/post modules and page-specific layouts remain owned by marketing; shared card and page primitives provide common surfaces. |
| Legal and trust | `/terms`, `/privacy`, `/cookies`, `/security`, `/refund-policy`, `/accessibility`, `/acceptable-use`, `/credentials`, `/verify`, `/status`, `/status/:state`, `/sitemap` | `PublicShell`; legal pages share `LegalDocumentPage` and the generic `DocTocNav`; system status states share `SystemStatusPage`. The sitemap and payment result are utility layouts rather than marketing heroes. |
| Tool documentation | `/docs`, `/docs/tools/:slug` | Both are inside `PublicShell`. `/docs` uses `PublicHeroBand`, `CatalogCard`, search `Input`, and `FinalCtaCard`. Tool pages use `DocsPageNavigation` and `DocTocNav` within `ToolDocView`; public topbar, footer, consent, and PWA hosts remain the standard shell. |
| Public profile | `/:handle` (including `/@handle`) | `PublicShell`; profile feature page composes shared profile components. The route is public but user-specific and not indexable. |
| Unauthenticated account flows | `/login`, `/register`, `/auth/callback`, `/change-password` | Auth-owned `AuthFormLayout` and auth forms. These routes are intentionally outside `PublicShell` because the login/register shell has its own focused composition. They are included in this audit as guest-accessible pages. |

Static route behavior and metadata were checked in the router; detailed aliases, indexability and route ownership are in `ROUTING.md` and `src/shared/config/publicRoutes.ts`.

## Shared component ownership

| Component | Audit decision | Verified use and boundary |
|---|---|---|
| `SiteTopbar`, `PublicNavigation`, `MobileMenu`, `NavDropdown`, `PublicShell`, `PublicFooter` | Keep | Public routes use one site topbar and mobile menu. Public wrappers provide navigation data and public shell hosts; pages should not build replacement global navigation. |
| `PublicHeroBand` | Keep | Shared public page hero used by landing, catalog, service, tool, and content pages. Authored page-specific hero content belongs in the feature page. Reading headers can use document-specific headers. |
| `FinalCtaCard` | Keep | Shared public CTA treatment. Use only where a next action belongs; it does not replace page-specific actions or legal-document structure. |
| `CatalogCard` | Keep | Shared tool/resource catalogue composition; wraps the shared media-card recipe. It is appropriate for docs/tools discovery and tool catalogues, not every card that happens to contain a link. |
| `MediaCard`, `ContentCard`, `ResourceCard`, `PlanCard`, `ProfileCard`, `LearningCard`, `Card`, `Button`, `Input`, `Field`, `Badge` | Keep / prefer canonical exports | Verified public pages use shared UI primitives and recipes. Feature-owned cards such as `BlogCard`, `ProductCard`, service compositions, and learning mappings remain feature-specific because they add domain content or behavior. Do not move them to global `shared` solely because their shape is card-like. |
| `LegalDocumentPage` | Keep, marketing-feature shared | Multiple legal routes use the same reading structure. It belongs to legal content and reuses the generic `DocTocNav`; it is not a replacement for the global public shell. |
| `ServiceDetailPage` | Keep, marketing-feature shared | The public service detail routes share a real content and layout contract. Service-specific facts and actions remain in the service configuration/page data. |
| `DocTocNav` | Keep, global shared | Generic section jump navigation is used by legal pages. The contract is independent of tool registry data. Styling is aligned to v2 controls and tokens. |
| `DocsShell`, `DocsPageNavigation`, `DocBlocks`, and documentation block renderers | Relocate to marketing feature | These components consume the marketing tool registry and are used by the tool documentation routes. They live under `features/marketing/components/tools/`; they are reused across tool documentation pages, not global site primitives. |
| `ToolDocPage`, `ToolDocHero`, `ToolDocSection`, `ToolQuickStart` | Remove | Repository-wide source/import scan found no page, route, dynamic import, or test consumer. They were only re-exported from the shared tools barrel; the active route uses `ToolDocView`/`DocHeader`/`DocBlocks`. The `DocTocNav` section type was moved to its own module before removing `ToolDocPage`. |

## Documentation page findings and fixes

The source confirmed that tool documentation previously bypassed `PublicShell`: desktop replaced the public topbar with a dashboard-style fixed rail and brand header; mobile rendered a second fixed docs topbar. This created a separate navigation system and removed the public footer and shell-level hosts from the tool pages. The rail also used `rounded-xl`, `rounded-lg`, `font-black`, and tinted active fills that conflict with the current v2 rules.

Tool docs now use the same `PublicShell` topbar and footer as other public pages. The former fixed left rail and second full-screen mobile menu have been removed: they duplicated global navigation and made tool/section discovery require several nested menu steps. Each document now has an in-flow tool selector grouped by registry domain, a direct link to the searchable `/docs` catalogue, and the existing shared `DocTocNav` for section jumps. This keeps cross-tool discovery and on-page navigation available without introducing another persistent navigation shell.

The old docs implementation lived under `src/shared` even though it depended on the marketing tool registry and served only tool docs. Shell, navigation, and block renderers now live together under `src/features/marketing/components/tools/`. These components remain reusable by the tool-doc pages while respecting global shared ownership.

Code, command, facts, stages, links, notes, tables, and headers were checked against the v2 typography and control rules. Copy/source actions now use shared `Button`; code display uses shared `CodeBlock`; ordinary labels use Ubuntu while paths, commands, versions, and identifiers use monospace. The shared `CodeBlock` surface was updated to the canonical radius/border and its copy action now uses `Button`.

## Findings by classification

| Classification | Verified outcome |
|---|---|
| Keep | The public shell, navigation system, shared hero, card recipes, catalog card, CTA card, legal page composition, service detail composition, and shared generic TOC have clear reuse contracts. |
| Improve | Tool docs had a persistent rail and a second mobile menu that differed from the public navigation pattern. The rail/menu were removed; pages now use an in-document selector and the shared section navigation. |
| Consolidate | Removed four unused shared tool-doc prototypes after verifying references. The active `ToolDocView` is the single renderer for the tool registry docs; `DocTocNav` remains the independent generic control for legal section links. |
| Relocate | Tool-doc-only renderers and shell moved from `shared` into the marketing tools feature because they depend on its registry. |
| Replace | The fixed desktop rail and docs-only full-screen mobile menu were replaced by in-document tool selection and section links. The shared public topbar remains the only global navigation. |
| Remove | `DocsSidebar` and `DocsMobileNav` were deleted after confirming `DocsShell` was their only consumer. `ToolDocPage`, `ToolDocHero`, `ToolDocSection`, and `ToolQuickStart` were also confirmed unused and removed from the source and shared barrel. |

## Responsive and accessibility review

Source inspection confirms that docs routes no longer render a fixed side rail or a second mobile menu. The tool selector uses the shared `Select`, groups options by tool domain, and navigates directly to the selected guide. The searchable docs catalogue remains one step away. Section links use shared `DocTocNav`, with 48px targets, focus styling, active-section state, and reduced-motion handling. Every section has scroll clearance below the shared topbar. The global public navigation continues to provide the skip link and mobile site menu.

Browser inspection covered `/docs/tools/anansi` at 390 × 844 and 1440 × 1000. Both captures show the shared public topbar and the in-flow selector with no fixed docs rail. The consent overlay obscured the lower document in both captures, so the rendered TOC links themselves were not visually inspected. A focused component test verifies that changing the selector navigates to the selected guide; section jumps, direct fragment refresh, tablet width, and interaction after consent dismissal remain to be checked in a browser.

## Remaining public-page work

- Four older editorial pages had hand-built bordered card shells despite an existing shared `Card`; those shells now compose the shared primitive and the card-shell lint allowlist no longer exempts them. Page-specific editorial content and screenshot semantics remain in their feature files.
- Auth route UI drift was addressed without changing auth state or redirects: the admin login now uses the auth form layout and shared card, auth hero typography follows the site heading rules, password controls meet the touch-target rule, and callback/change-password panels use the shared card. An unused reset-confirm form was removed only after a repository-wide import/route/test reference check.
- Public profile had nested `<main>` landmarks because `PublicShell` already owns the page landmark; the profile content wrapper is now a `<div>`. Three unused profile components and barrel exports were removed after searching source, route, test, and dynamic import references. Active profile compositions remain shared between student and public profile flows.
- A shared/core ownership lint guard now prevents the boundary from growing. Redirect config and site identity/schema types were moved to their correct app/shared owners. Existing tool registry, learning-data, public-nav catalog, and terminal/lab composition exceptions remain exact and documented in [Frontend Structure](FRONTEND_STRUCTURE.md); these require explicit domain adapters to migrate without changing metadata or learning behavior.
- Some feature pages still use the compatibility `Card` shell or hand-built page compositions. They are shared implementations rather than page-local duplicate primitives, but future edits should migrate to canonical card recipes when the content contract fits; avoid mechanical conversion that changes card semantics.
- Auth routes intentionally use `AuthFormLayout`; they do not use `PublicShell`. Keep that boundary documented and do not add a second public navbar to the focused auth split layout.
- Browser inspection covered tool documentation at mobile/desktop and student/admin sign-in forms at 390 × 844 and 1440 × 1000. Auth forms fit the mobile viewport and use the two-column shell at desktop. Tablet widths, editorial card pages, public profiles, consent-dismissed docs TOC interactions, and authenticated student/admin routes were not visually inspected in this pass; source review and passing tests do not establish those rendered behaviors.
- The in-flow selector was visually checked at mobile and desktop sizes. Tablet layout and browser interaction with the section links remain unverified; passing source checks and tests alone does not establish all responsive behavior.
