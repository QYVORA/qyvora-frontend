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
| Tool documentation | `/docs`, `/docs/tools/:slug` | Both are now inside `PublicShell`. `/docs` uses `PublicHeroBand`, `CatalogCard`, search `Input`, and `FinalCtaCard`. Tool pages add the feature-owned docs navigation and `ToolDocView`; public topbar, mobile global menu, footer, consent, and PWA hosts remain the standard shell. |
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
| `DocsShell`, `DocsSidebar`, `DocsMobileNav`, `DocBlocks`, and documentation block renderers | Relocate to marketing feature | These components consume the marketing tool registry and are used by the tool documentation routes. They now live under `features/marketing/components/tools/`; they are shared across documentation pages, not global site primitives. |
| `ToolDocPage`, `ToolDocHero`, `ToolDocSection`, `ToolQuickStart` | Remove | Repository-wide source/import scan found no page, route, dynamic import, or test consumer. They were only re-exported from the shared tools barrel; the active route uses `ToolDocView`/`DocHeader`/`DocBlocks`. The `DocTocNav` section type was moved to its own module before removing `ToolDocPage`. |

## Documentation page findings and fixes

The source confirmed that tool documentation previously bypassed `PublicShell`: desktop replaced the public topbar with a dashboard-style fixed rail and brand header; mobile rendered a second fixed docs topbar. This created a separate navigation system and removed the public footer and shell-level hosts from the tool pages. The rail also used `rounded-xl`, `rounded-lg`, `font-black`, and tinted active fills that conflict with the current v2 rules.

The docs routes now nest under `PublicShell`. The site topbar and footer stay consistent with other public pages. The docs-only sidebar remains because searching the tool collection and jumping between a document's sections are useful, distinct tasks. Its logo header was removed because the global topbar already owns site identity; rows, states, typography, borders, and radii now use the shared tokens. On mobile, the global site menu stays in the topbar and the docs-specific tool/section menu is an in-content `Button` opening the shared `MobileMenu`. Active document sections are nested under the active tool for mobile navigation.

The old docs implementation lived under `src/shared` even though it depended on the marketing tool registry and served only tool docs. Shell, navigation, and block renderers now live together under `src/features/marketing/components/tools/`. These components remain reusable by the tool-doc pages while respecting global shared ownership.

Code, command, facts, stages, links, notes, tables, and headers were checked against the v2 typography and control rules. Copy/source actions now use shared `Button`; code display uses shared `CodeBlock`; ordinary labels use Ubuntu while paths, commands, versions, and identifiers use monospace. The shared `CodeBlock` surface was updated to the canonical radius/border and its copy action now uses `Button`.

## Findings by classification

| Classification | Verified outcome |
|---|---|
| Keep | The public shell, navigation system, shared hero, card recipes, catalog card, CTA card, legal page composition, service detail composition, and shared generic TOC have clear reuse contracts. |
| Improve | Tool docs had a shell and visual language separate from the site. Their routing, rail, mobile navigation, document controls, and code surface were aligned with the current shared system while retaining document-specific navigation. |
| Consolidate | Removed four unused shared tool-doc prototypes after verifying references. The active `ToolDocView` is the single renderer for the tool registry docs; `DocTocNav` remains the independent generic control for legal section links. |
| Relocate | Tool-doc-only renderers and shell moved from `shared` into the marketing tools feature because they depend on its registry. |
| Replace | The docs-specific fixed mobile header was replaced by the shared public topbar plus an in-content docs navigation control. The dashboard-like brand header on the rail was removed. |
| Remove | `ToolDocPage`, `ToolDocHero`, `ToolDocSection`, and `ToolQuickStart` were confirmed unused and removed from the source and shared barrel. No public route, import, dynamic import, or test referenced them. |

## Responsive and accessibility review

Source inspection confirmed the desktop rail appears at `lg`, begins below the shared topbar, and offsets document content by its collapsed/expanded width. The rail keeps a search field, active-tool section links, keyboard-focus styling, `aria-current`, and a collapse control. Mobile uses the shared full-screen `MobileMenu` and 48px shared `Button`; tool and section navigation remain available without a second fixed header. The shared public navigation provides the global skip link and the mobile site menu.

Browser inspection was performed on `/docs/tools/anansi` at a 390 × 844 mobile viewport. The shared public header rendered, and the document content fit the viewport width in the captured view. The consent panel covered lower content, so the mobile docs navigation and the remaining page were not visually assessed. Tablet and desktop layouts, scroll behavior with the auto-hiding public topbar, and actual touch behavior remain unverified. Validate the docs index and one long tool document at 360px, 768px, 1024px, and 1440px.

## Remaining public-page work

- Some older feature pages still use the compatibility `Card` shell or hand-built page compositions. They are shared implementations rather than page-local duplicate primitives, but future edits should migrate to the canonical card recipes when the content contract fits; avoid mechanical conversion that changes card semantics.
- The website-wide import scan still has feature data imported from `shared` for public SEO/navigation and shared learning renderers. The ownership decisions are listed in [Frontend Structure](FRONTEND_STRUCTURE.md); resolve those before claiming the full shared/feature boundary is clean.
- Auth routes intentionally use `AuthFormLayout`; they do not use `PublicShell`. Keep that boundary documented and do not add a second public navbar to the focused auth split layout.
- Only one mobile screenshot was inspected; it does not establish visual correctness at tablet or desktop sizes. Passing source checks and tests does not establish behavior at those viewports.
