# QYVORA Frontend — Agent Instructions

Operational rules for AI coding agents. Before writing any UI, read `src/styles/index.css` and look at existing implementations. Mirror what is already there — do not invent new patterns, tokens, or effects.

## UI System v2 — whole site (read first)

Every surface (`AppShell`, `AdminLayout`, public marketing, auth, admin, and profile pages) uses **App UI System v2** — read **[docs/APP-UI-SYSTEM.md](docs/APP-UI-SYSTEM.md)** before touching any UI. It overrides the legacy rules below everywhere:

- One global rule set in `:root` (`src/styles/index.css`) governs public and app surfaces; there is no per-surface scope hook.
- UI text is **Ubuntu** 400/500/700; JetBrains Mono is reserved for code, paths, IPs, tokens and terminal output.
- Headings are **700, sentence case** (not `font-black`, not uppercase). Overlines may be uppercase only at ≤12px.
- Radius: cards `rounded-2xl` (8px), controls `rounded-md` (6px), pills/avatars full.
- Use the v2 primitives (`Button`, `Card`, `SectionCard`, `StatStrip`, `Input`/`Field`/`Select`/`Textarea`, `Switch`/`Toggle`, `Badge`, `Menu`, `Avatar`, tabs, `OptionTile`) and `--app-*` layout vars; no page `max-w-*`.
- Default surfaces stay flat. Use only the four semantic accent card tones (`feature`, `hero`, `strip`, `header`) when their documented priority meaning fits; never add page-local or arbitrary gradients. No glow, hover scale, `backdrop-blur` panels, or `shadow-lg`/`shadow-2xl`.
- `qyvora-local/no-legacy-app-style` fails migrated files that reintroduce the legacy display type/chrome. Add each newly migrated file to its target list.

## Before You Start

1. Read `src/styles/index.css` tokens and component classes
2. Check `docs/UI-PATTERN-INVENTORY.md` for existing pattern implementations
3. Check `docs/UI-PRINCIPLES.md` for enforced rules
4. Read `docs/COMPONENT_IMPLEMENTATION_GUIDE.md` for cards, states, loaders, CP, and CTAs
5. For public work, read `docs/PUBLIC_PAGE_CONTRACT.md` and `docs/PRODUCT_PAGE_PATTERN.md`
6. Look at existing similar components before creating new ones
7. Historical docs are in `docs/archive/`; each file's first line names the active keeper docs.

## Design Rules

- **Dark theme, pure black**: canvas, surface, card, and elevated layers are all `#000000`; separate them with 1px subtle borders
- **Single accent**: `#06B66F` only. Never `#66B870`, never another green. On accent surfaces use `on-accent` (#000000)
- **Typography**: UI text is Ubuntu 400/500/700; JetBrains Mono is reserved for code, paths, IPs, tokens, and terminal output. Headings are 700 sentence case. Never add `font-display`, `font-black`, or `tracking-widest`
- **Never add**: purple/indigo or page-local gradients, emoji as icons, drop-shadow-on-everything, `shadow-lg`-heavy cards, `max-w-*` page containers, `backdrop-blur` panels, rounded-full gradient buttons
- **If not in codebase**: if an effect isn't in `index.css` or existing components, don't introduce it

## Token Usage

Use Tailwind utilities (`bg-bg`, `text-text-primary`, `border-border`, `text-accent`), never raw hexes. Acceptable hex exceptions: `CodeBlock.tsx` syntax colors, `Ide.tsx`/`IdeBlock.tsx` VS Code simulation, `topicMap.ts` data layer colors, SVG logo/avatar glyph artwork, `CourseBadge`/`LabBadge`/`HpbAvatars`/bootcamp icon glyphs, simulator & diagram palettes (`network/*`, `SimulatedTerminal`, `skillRegistry`, `labs.ts`, `bootcampStructure`, `devices.ts`, `trafficEngine`, `dottedMap`, admin chart palettes), third-party brand colors (Go `#00ADD8`, LinkedIn `#0A66C2`, WhatsApp `#25D366`), and the `<meta name="theme-color">` value. Brand components resolve accent via `var(--color-accent)` in their default `color` prop — never pass a raw `#06B66F` to `<Logo>`/`<QyvoraMark>`.

## Typography Sizing

Heading scale source of truth: **`docs/TYPOGRAPHY.md`** (canonical variants + rules). Canonical practice below.

| Element | Min Size |
|---------|----------|
| h1 | `text-3xl` (never smaller) |
| h2 | `text-lg` (compact bento) or `text-2xl`+ (standard), `text-3xl md:text-5xl lg:text-7xl` (split-screen sections) |
| h3 | `text-2xl md:text-3xl lg:text-4xl` |

h2 compact bento sections: **title only, no description**.

- **Kickers/eyebrows**: tiny uppercase accent text — use the type tokens (`text-kicker` / `text-tiny`, see `docs/TYPOGRAPHY.md`); legacy `text-[10px]`/`text-[9px]` accepted during migration. Never small headings (`h3`/`h4`).

## Layout Rules

- **No `max-w-*` on page-level containers**. Content fills viewport: `px-3 md:px-4 lg:px-6`
- **Navbar clearance**: public sections `pt-24 md:pt-28 lg:pt-32`; student topbar layouts `pt-[calc(6rem+env(safe-area-inset-top))] md:pt-[calc(7rem+env(safe-area-inset-top))]`; admin topbar layouts `pt-20 md:pt-24`; sidebar sections `py-12 sm:py-10 md:py-16 lg:py-20`
- **Content grows**: never `h-dvh` on content sections, always `min-h-dvh`. Center short content with an inner `my-auto` wrapper (collapses to top-align on overflow)
- **No strip-like sections**: every content section is a filled composition — header paired with substantive content (split layout, grid, or panel stack). Never ship a lone small card/banner centered in an otherwise empty viewport; if a section would be sparse, merge its content into an adjacent section or pair it with a complementary card
- **Width constraints**: use `wc-*` classes (`wc-prose`, `wc-cta`, `wc-code`, `wc-terminal`, `wc-diagram`, `wc-table`, `wc-media`, `wc-interactive`), never ad-hoc `max-w-*`. Section descriptions under a heading use Tailwind `max-w-prose`, never `.wc-prose` (it is `margin-inline: auto` and would center the copy under a left-aligned heading)
- **Kickers/eyebrows**: tiny uppercase accent text — use the type tokens (`text-kicker` / `text-tiny`, see `docs/TYPOGRAPHY.md`); legacy `text-[10px]`/`text-[9px]` accepted during migration. Never small headings (`h3`/`h4`).
- **No content into navbar**: split-screen sections on desktop must not let content bleed upward into the navbar clearance zone. If the left column has sparse content (e.g. kicker + title only), use `items-center` on the grid row so content vertically centers rather than stretching thin at the top with empty space above. This applies to all desktop split-screen sections — never `lg:items-start` when one column has sparse content
- **No content into adjacent sections**: on desktop, a split-screen section must not overflow downward into the next section. If content is tall, split into multiple sections rather than letting one section grow past expectations

## Component Rules

- **Search before creating**: before adding any new component, hook, or visual primitive, search `src/shared/components` and `docs/COMPONENT_CATALOG.md`. Reuse an approved shared component or extend it in place. Never add a local duplicate of a catalogued primitive.
- **Message policy**: define the message type before UI work. Follow `docs/MESSAGING_SYSTEM.md`. Use `request` and a response schema. Do not add identifier prefixes such as `REQ-`.
- **Cards**: always `rounded-2xl`. Never mix radius scales. Product cards: `aspect-[16/9]`, never `aspect-square`. Build every new card from the shared card system:
  - Generic: `MediaCard`, `ContentCard`, `ProfileCard`, `PlanCard`, `ResourceCard`, `CtaCard`, `StatCard`, `StatGroupCard` from `@/shared/components/ui/card`.
  - Learning: `LearningCard` from `@/shared/components/learning/LearningCard`.
  - Section/composition: `SectionCard`, `StatStrip`, `InlineCard`, `OptionTile`.
  - Legacy compatibility only: `CardBase`, `CardMedia`, `CardStat` from `ui/Card.tsx`. Do not use them for new work.
  - Never hand-roll a card shell (`rounded-2xl` + `border` + `bg-surface`) in a page or feature component. `qyvora-local/no-local-card-shell` enforces this.
  - Media contract: one `CardMedia` slot from `ui/card`, `aspect-[16/9]`, `kind="photo"` for photography (`object-cover`) and `kind="logo"`/`kind="artwork"` for marks (`object-contain` plus slanted layered backdrop). Every programme/product/service/card identity must render real artwork, not a generic icon.
  - Keep the body organised: eyebrow, title, description, meta, action. Footer uses `CardFooter`/`CardActions`; no nested card stack just to create hierarchy.
- **Learning Cards**: all learning items (labs, courses, bootcamp phases, lessons, related items) MUST use the canonical `LearningCard` component derived from the preferred Lab Card visual reference.
- **Related / suggestion cards**: public detail pages render them through `RelatedContentSection` (heading + `LearningCard` grid, no padding of its own); student pages through `RelatedContent`. Always pass real artwork (`image`, `backgroundArtworks`, or `id` for badge art) so the slanted `CardArtwork` treatment renders. `icon` is a fallback only. Order is fixed: related section, then one `FinalCtaCard`.
- **Buttons**: always use `<Button>` component for CTAs. Raw buttons need `.btn-primary`/`.btn-secondary`/`.btn-danger` classes (or a documented exception — see `docs/UI-PATTERN-INVENTORY.md` §2b-i: sim/tool/walkthrough interactives, canvas controls, input adornments, `role="switch"`/segmented controls, row-level action links, admin table actions). Never add ad-hoc glow drop-shadows to buttons.
- **Inputs**: always use `<Input>` component (`@/shared/components/ui/Input`). Standard style: `bg-bg-card border border-border rounded-md py-3 px-4 text-text-primary focus:border-accent outline-none font-mono text-sm`.
- **Loading**: page initialization uses the centralized `PageLoader` via `PageLoadingProvider`, `PageRouteReady`, and `usePageDataReady`; never create skeleton layouts or page-specific loading placeholders. Independent operations keep their own small spinner/status indicator. See `docs/PAGE_LOADING_AND_SKELETON_REMOVAL.md`.
- **Dialogs**: desktop use `DialogContent` (Radix), mobile use `BottomSheet`. Always pass `title`, `aria-labelledby`, and `aria-describedby`
- **Icons**: `lucide-react` only. Named imports. No emoji as icons
- **i18n**: all user-facing strings through `useTranslation()`
- **Walkthrough floating controls — removed**: fullscreen `LearningToolbar`, `WalkthroughScrollControls`, the scroll-to-top button, the walkthrough terminal launcher, and the floating Dobia widget are intentionally removed from all walkthrough pages. Do not reintroduce any floating toolbar/control chrome over walkthrough content. The fixed student sidebar is the single dashboard navigation component on every student page. Never mount `WalkthroughToolbar` in `StudentLayout`.
- **Walkthrough text styling**: all walkthrough/learning page text must match the blog page text styling. Body text: `text-sm md:text-base text-text-secondary font-mono leading-[2] md:leading-[2.2] mb-6 md:mb-8`. The walkthrough is inspired by the blog styling — clean, bold, well-spaced monospaced text. Never use `leading-relaxed` on walkthrough text — always `leading-[2] md:leading-[2.2]`. **Headings in walkthrough narrative text** (via `CodeBlockRenderer` markdown) must match blog heading components exactly:
  - h2 (blog `Heading`): `text-2xl md:text-4xl font-bold tracking-tight mb-6 md:mb-8 text-text-primary`
  - h3 (blog `SubHeading`): `text-xl md:text-2xl font-bold tracking-tight mb-5 md:mb-6 text-accent`
  - h4: `text-base md:text-lg font-bold tracking-tight mb-4 mt-4 text-text-primary`
  - All walkthrough headings: weight 700 and sentence case, as `docs/APP-UI-SYSTEM.md` requires. No `font-black`, no `font-display`, no `tracking-widest`, no uppercase, no `leading-snug`, no `max-w-none` on headings
  - Learning block renderers own the compact typography of their individual prose, code, and terminal blocks; do not wrap expanded step content in a nested card deck or artificial reading surface.
- **Walkthroughs are continuous reading experiences**: an expanded step renders its full content in document order with `LearningContentRenderer`. Do not add next/previous card navigation, one-card-at-a-time reveals, card progress indicators, or extra clicks between paragraphs and sections.
- **Steps remain expandable**: courses, bootcamp rooms, and labs use `LearningTaskAccordion` for step navigation. Keep step headings, completion state, lesson navigation, checkpoints, command copy, and lab instruments; only the embedded card-presentation layer was removed.
- **Labs keep their instruments**: `WalkthroughLayout` keeps the Lab Connection panel and `SimulationPanel` (terminal/simulations) alongside the continuous step content. Do not reintroduce `WalkthroughDeckNavContext` or a deck-specific step wrapper.
- **No scroll on content interaction**: never attach a click/scroll/submit handler to a container that wraps interactive walkthrough content (quizzes, flag inputs, copy buttons, links). A step card's root `onClick`/`onKeyDown` must ignore events originating from interactive elements — guard with `target.closest('button, a, input, textarea, select, [role="button"], label, [contenteditable="true"]')`. Interacting with a form/quiz/button must NEVER scroll the walkthrough to the step/page top (mobile users lose their position and work)
- **Walkthrough full-width text**: walkthrough content must NOT use `wc-prose` (max-width: 64rem) width constraints. Text should fill the full viewport width like blog pages (`max-w-none`). The `wc-prose` class is only for code blocks and terminals, not for reading text
- **CommandBlock compact**: walkthrough command blocks must use compact padding: `px-3 py-1.5` header, `px-3 py-2` content, `space-y-1.5` gaps. Never use `p-4` padding on command block content — it wastes vertical space when multiple blocks are stacked

## Accessibility (Mandatory)

- Interactive elements: `min-h-[48px]` (44px acceptable on mobile)
- `role="button"` on divs: must have `aria-label` AND handle Enter + Space
- Form inputs: `<label>` via `htmlFor/id`, errors via `aria-describedby`
- Dialogs: `DialogContent` with `aria-labelledby`, focus trap, Escape key
- Loading states: `role="status"` or `aria-live="polite"`
- Animations: respect `prefers-reduced-motion` (CSS + MotionConfig + component check)
- Focus-visible: global accent outline — don't suppress it
- Skip link: `<a href="#main-content">` in layouts

## Motion Rules

- **Reveal**: prefer `ScrollReveal` over hand-rolled `motion.div` reveals
- **Canonical easing**: `[0.22, 1, 0.36, 1]` (smooth) or `[0.16, 1, 0.3, 1]` (expo-out for landing reveals)
- **Carousel easing**: `[0.25, 0.46, 0.45, 0.94]`
- **Reduced motion**: three layers — CSS media query + `MotionConfig` + `useReducedMotion()` checks
- **New carousels**: use `useAutoPlay` hook, check `useReducedMotion()`, ArrowLeft/Right keyboard, `AnimatePresence mode="wait"`

## Architecture

- **Import alias**: `@/` everywhere. Avoid relative imports beyond one level
- **Dependency direction**: `core` -> `shared` -> `features` (never reverse)
- **Service boundaries**: learning content is owned by `qyvora-learning-content-api`. Frontend -> core backend -> content API only; the frontend never calls the content API directly and never holds service credentials. The backend is the sole authorized client; its lesson/lab proxy is implemented via `/api/student/learning/*`. Production learning routes render API blocks; local content constants are legacy/transitional and must not be imported by those routes.
- **React.memo**: use on heavy/presentational components. Lazy-load below-the-fold canvas
- **Z-index scale**: navbar `z-nav`, dialog overlay `z-dialog`, dialog content `z-dialog-content`, toast `z-toast`, page loader `z-loader`

## Z-Index Quick Reference

`z-sheet-overlay` mobile nav overlay / `z-nav` navbar / `z-nav-overlay` navbar logo / `z-sheet-overlay` BottomSheet overlay / `z-sheet` BottomSheet content / `z-pwa` PwaStatus host / `z-consent` ConsentBanner / `z-dialog` Dialog overlay / `z-dialog-content` dialog content / `z-tooltip` tooltip / `z-toast` toast / `z-loader` page loader

## PWA

- **Service**: `src/core/services/pwa.ts` is a framework-free singleton (worker registration, install prompt, update lifecycle, web push). React bindings live in `src/core/hooks/usePWA.ts` (`useInstallPrompt`, `useServiceWorkerUpdate`, `useOnlineStatus`) — components never touch the browser APIs directly
- **UI host**: `shared/components/layout/PwaStatus.tsx`, mounted once per shell (`PublicShell`, `AppShell`). It stacks the update-ready card, the `// OFFLINE` strip and `InstallBanner` (popup-manager priority `5`) in one `pointer-events-none` column. Add new PWA notices there, never as another floating element
- **Registration** happens in `src/app/main.tsx`, never in a shell. Dev skips it unless `VITE_ENABLE_SW_IN_DEV=true` (a worker caching Vite's module graph breaks HMR)
- **Never** let `public/sw.js` call `skipWaiting()` on install — updates are announced in-app and applied by `applyUpdate()` (posts `SKIP_WAITING`, reloads on `controllerchange`)
- `dist/sw.js` is stamped by `vite-plugin-sw-precache.ts` (`CACHE_VERSION` = hash of the precache list, `BUILD_ASSETS` = hashed entry graph). Route chunks stay runtime-cached on purpose (~15 MB total); do not widen the precache to all assets
- Manifest icons are PNG in `public/icons` (WebP manifest icons are not universally supported). Regenerate with `npm run icons:pwa`; the webp plugin is configured to skip that folder
- Details: **[docs/PWA.md](docs/PWA.md)**

## Do Not Reintroduce

- `useNavInvert` hook + `data-nav-invert` attributes
- `PublicBottomNav`, `StudentBottomNav`, `GoCodeCarousel`, `CardGrid` components
- Bottom navigation on any surface (mobile = shared topbar + hamburger `MobileMenu`)
- Skeleton components, skeleton layouts, or `react-loading-skeleton` imports
- Dual walkthrough toolbars (`WalkthroughToolbar`)
- A second overlay system (`OverlayManager` — overlay gating is `usePopupManager` only)
- Legacy layouts/components (`LandingLayout`, `StudentLayout`, `Navbar`, `Footer`, `RoomTopBar`)
- `font-display` utility class
- Fixed `lg:h-dvh` or `h-dvh` on content sections (always use `min-h-dvh`)
- Navbar scroll-hide/invert behavior
- `zustand` or `@tanstack/react-query` (installed but unused)
- `StudentNavPanel` hamburger dropdown (the horizontal student topbar + full-screen mobile sidebar are the only dashboard navigation)
- Settings-mode topbar variant in `StudentTopbar` (across the whole UI, incl. `tour-settings-nav`): settings pages use the standard dashboard topbar, never a Settings-mode topbar variant. Settings section navigation lives in-page on `SettingsPage`, not in the topbar. Do not reintroduce `isSettingsPage`/`settingsMatch`/`SETTINGS_SECTIONS` render variants in `StudentTopbar`.
- Inline fullscreen buttons on walkthrough pages (walkthrough fullscreen toolbars are removed — keep interactive controls inside page content/sidebar)
- Navbar link buttons with borders (borders only on badges and status indicators)
- Legacy app styling in migrated files: `font-display`, `font-black`, `tracking-widest`, `shadow-lg`/`shadow-2xl`, `rounded-3xl` (`qyvora-local/no-legacy-app-style`)

## Navigation

- One `SiteTopbar` serves public and app surfaces. `StudentDesktopTopbar` and `PublicNavigation` are thin wrappers that pass items + right cluster; do not build a second bar.
- Items render as icon-above-label (24px icon, 16px/500 sentence-case label). Groups use `NavDropdown` (same surface as the account menu).
- When an entity has a square logo asset (bootcamp, CP), set `NavItem.image`/`NavChild.image` so `NavItemVisual` renders it with `object-contain` instead of a `lucide-react` glyph. Child images keep their `imageAlt` (tests assert it); decorative lockups use `alt=""`. Never stretch a wide service illustration into the 28px slot.
- The bar hides on scroll down and returns on scroll up (`useScrollDirection`); it stays visible while a menu, dialog or focus is inside it.
- Mobile navigation is the hamburger + `MobileMenu` drawer. No bottom navigation anywhere.
- Logged-in account actions live in `AvatarMenu`; "Dashboard" appears only outside `/dashboard`.

## Layouts Reference

| Layout | Clearance | Notes |
|--------|-----------|-------|
| `PublicShell` | None (hero clears own space) | Public marketing + tool docs; owns `PublicNavigation` (shared `SiteTopbar`) + `PublicFooter`. Tool docs clear the navbar themselves (`ToolDocPage` `pt-24 md:pt-28 lg:pt-32`). |
| `AppShell` | `pt-[calc(var(--app-topbar-h)+env(safe-area-inset-top))]` | Shared `SiteTopbar` (`StudentDesktopTopbar` wrapper) + full-screen mobile sidebar; no desktop rail, no bottom nav |
| `AdminLayout` | `pt-20 md:pt-24` | Forced dark, `data-theme-persist="dark"` |
| `AuthFormLayout` | 2-col grid, `max-w-lg` form | Globe pinned bottom-right |

## Layout Stability

**Rule: Major layout containers must have stable, intentional dimensions.** Changes in child content must not cause unexpected resizing or movement of surrounding content. Dynamic content adapts within the established layout rather than redefining the layout geometry.

- **Carousels**: must maintain a stable viewport while slides change. Different slide content lengths must not cause the page or surrounding sections to jump. Use `relative w-full min-h-dvh flex flex-col` on carousel sections.
- **Full-section carousels** (Courses, Labs): `my-auto` on the padded wrapper, `overflow-x-clip` around the AnimatePresence slide region, and `line-clamp-*` on variable-length text where slides must not change section height.
- **Course/lab visuals**: treat SVG/course icons as first-class section visuals, not card content. They must have their own dedicated visual region with sufficient scale, preserved aspect ratio, and stable responsive geometry.
- **Split-screen heading pattern**: on desktop split-screen sections where the left column has sparse content (kicker + title + optional short description), use `items-center` on the grid row and `lg:justify-center` on the content column so the heading vertically centers against the right column. Reference: `ServiceDetailPage.tsx` — kicker as `<span className="text-tiny font-bold uppercase tracking-[0.12em] text-accent">`, title as `<h2 className="text-3xl md:text-5xl lg:text-7xl font-bold ...">`, description as `<p className="text-base sm:text-lg ...">`. Never use `lg:items-start` with sparse left columns — it wastes vertical space and breaks visual balance.
- **Carousel full-bleed**: DragMarquee carousels inside padded sections must break out of parent padding using negative margins (`-mx-3 md:-mx-4 lg:-mx-6`) on a wrapper div. Never let carousel cards get clipped at section edges. Landing section carousels already follow this pattern — public page carousels must match.
- **Section carousel pattern**: when replacing a `CoursesCarousel` or similar built carousel with a shared `Carousel` + inline card, use the blog-carousel card pattern: `Link` wrapping a card with `flex flex-col md:flex-row`, text left, visual right, `min-h-[340px] md:min-h-[280px]` for stable height, `line-clamp-*` on variable text. This keeps the section height predictable across different content lengths.

## Profile Pages

- **SVG logos, not icon packs**: on the profile pages (student `/dashboard/profile`, public `@/:username`) never use `lucide-react` icons (or custom `Icon*` glyphs) to represent achievements or completed rooms/bootcamp phases/labs/courses — use their dedicated SVG logo assets: `HpbAvatar` (bootcamp phases), `BootcampBadge` (bootcamp), `CpLogo` (CP), and the course icons from `COURSE_ICON_MAP`. The recent-activity feed (`ActivityTimeline`) must reuse those same SVGs
- **Compact, organised cards**: profile content and cards must stay compact and well organised — consistent `rounded-2xl` cards, tight `gap`s, aligned module headers, `line-clamp`/truncate on variable text. No oversized or sprawling card stacks
- **Two-column portfolio grid**: both profile pages (student `/dashboard/profile`, public `@/:username`) use a `lg:grid-cols-12` layout — identity card in a sticky left rail (`lg:col-span-4`, `lg:sticky lg:top-24`) and a main column (`lg:col-span-8`, `space-y-6`) holding Overview stats, achievements, activity, courses, labs, and trophies. Collapses to a single column on mobile
- **Hero cards are editable**: `ProfileIdentityBlock` (identicon, rank chip, bio, meta grid, socials incl. X, XP bar, actions) and `ProfileMetricsStrip` (Overview card with labeled stat tiles) are part of the profile re-design and may be restyled

## Admin Dashboard Rules

- **Same design language**: Admin uses the same tokens, components, and patterns as Student Dashboard and public site
- **Forced dark**: `data-theme-persist="dark"` on AdminLayout
- **Shared components**: Use `StatCard`, `DataTable`, `Button`, `Badge`, `Dialog`, `ConfirmDialog` — never create custom versions
- **Color tokens only**: Use `text-accent`, `text-red-400` (destructive), `text-text-muted` — never `emerald-500`, `blue-400`, `zinc-400`, `amber-400`
- **Touch targets**: All interactive elements `min-h-[48px]` (44px acceptable on mobile) — pagination buttons, icon buttons, table action buttons
- **i18n**: All user-facing strings through `useTranslation()` — no hardcoded English
- **Z-index**: `z-nav` topbar, `z-rail` secondary navigation, `z-dialog` dialog overlays

## API Data Safety

- **One request client**: all API reads go through `request` from `@/core/services/request`. Never import the default axios instance from `@/core/services/api` for data calls. Named helpers (`getAccessToken`, `hasAuthSessionHint`, `API_BASE_URL`) are fine.
- **Every endpoint needs a schema**: add a zod schema to `src/core/services/responseSchemas.ts`. `request` validates the response with `safeParse` and returns the schema's safe fallback when data is malformed.
- **Add an empty-data test**: for each new endpoint, mock `api` to return `{}`/`null` and assert the fallback shape reaches the component.
- **Never trust response shapes**: default every list to `[]` and every object to a safe shape. Derive render data through builders that guard missing fields; never hand raw/unknown data to a component.
- **No `any` / `as never` in production code**. `strict` is on. `@typescript-eslint/no-unnecessary-condition` and `no-non-null-assertion` are warnings — do not add new violations.
- **Dev empty mode**: append `?empty` to a GET URL to exercise fallbacks without the network (`import.meta.env.DEV` only).
- **Enforced**: `src/core/services/__tests__/apiDataSafety.test.ts` fails if a service or hook bypasses the validating client.

## Validation

After changes, run: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. App-UI changes must also pass `qyvora-local/no-legacy-app-style` (lint) and, when a new file joins the v2 system, be added to that rule's target list.
Never create, switch to, or modify Git branches without explicit permission from the user.
Always work on the current Git branch unless the user explicitly authorizes a branch change.
