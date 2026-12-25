# UI System v2

Source of truth for **the whole site**. Public pages, signed-in app pages, auth pages, admin pages, and profile pages share one rule set.

## Scope

Tokens live in `:root` in `src/styles/index.css`. There is no per-surface scope hook. `AppShell`, `AdminLayout`, public pages, and profile pages resolve the same typography, radii, weights, and layout rhythm. Legacy terminal-only chrome is retired.

This file governs visual system rules. `COMPONENT_CATALOG.md` lists components. `COMPONENT_IMPLEMENTATION_GUIDE.md` gives exact implementation rules. `PUBLIC_PAGE_CONTRACT.md` governs public page structure.

User-facing wording across all surfaces follows [QYVORA Content Style](CONTENT_STYLE.md).

## Navigation

`SiteTopbar` is the single bar for public and app surfaces: `--app-topbar-h` height, black surface, 1px bottom border, logo left, horizontal icon + label items, shared `NavDropdown` groups, and hide-on-scroll. `PublicNavigation` and `StudentDesktopTopbar` only supply items and the right cluster. `AvatarMenu` owns signed-in account actions. Public mobile uses `MobileMenu`; the student dashboard mobile uses the full-screen `StudentSidebar`. There is no bottom navigation.

Nav items sit on one horizontal row (leading icon, then label) and stretch to the full bar height. The active item is marked by an accent underline along the bar's bottom edge, not a filled or bordered button; icons stay muted until the item is active. Every class comes from `topbarStyles.ts` so public, dashboard, and admin bars stay identical.

`NavChild` is recursive: nested levels open as separate portal flyout panels beside their parent, flip left when viewport space runs out, and close one level at a time via ArrowLeft/Escape. Mobile renders the same hierarchy as nested expandable sections inside `MobileMenu`.

The bar hides on scroll down and returns on scroll up. It stays visible while a menu, dialog, or focused control is inside the bar. Reset the bar on route change. Never reintroduce navbar scroll-invert behavior.

### Brand lockup

`BrandLogo` is the one brand anchor in navigation chrome. It is a single component with two mutually exclusive halves that never render at the same time:

- Below `lg` (phones, iPads) it renders the **mark tile** — the single `Q` in `--color-on-accent` on the inverted `bg-accent` plate (`Logo variant="tile"`).
- At `lg` and up (desktop) it renders the **wordmark plate** — the full `QYVORA` wordmark in `--color-on-accent` on the same inverted `bg-accent` plate (`Logo variant="fullTile"`, cropped to the glyphs with `viewBox="350 415 880 140"`).

Never combine the mark and the wordmark in one line: a `Q` beside `QYVORA` reads as `QQYVORA`. Show one logo or the other. Keep the inverted accent plate on both halves — never ship a bare green mark or a bare green wordmark in the bar. Desktop topbars, the dashboard hero, and expanded rails show the wordmark plate; mobile topbars, the mobile drawer (`PublicNavigation`, `StudentSidebar`) and collapsed rails stay tile-only.

### Dropdowns and menus

Every navigation dropdown shares one panel language: `Menu` (used by `AvatarMenu` and the `NavDropdown` flyouts) plus the `TopbarSearch` and notifications panels all use `rounded-2xl border border-border bg-surface-raised shadow-[var(--elevation-raised)]`. Rows are `rounded-md`, at least 48px tall, and never use a background fill for state: on black surfaces `bg-surface`/`bg-surface-raised` hover fills are invisible. Hover and focus draw a 1px `border-border` outline (danger rows `border-danger/40`); the selected row is marked by accent text and an accent border, and row icons stay muted until hover. Trigger buttons (account, search, nav split) use the 48px control rhythm and reveal the same 1px border on hover instead of relying on a fill.

### Nav item artwork

- Nav items render as a single horizontal row. When an entity has a square logo asset (bootcamp, CP), pass `NavItem.image` / `NavChild.image` so `NavItemVisual` renders it with `object-contain`. Never stretch a wide service illustration into the 28px slot.
- Child items keep their `imageAlt` (accessibility test asserts it); parent triggers and decorative lockups use `alt=""` plus `aria-hidden`.
- Prefer the dedicated asset (`cp-emblem.webp`, `BOOTCAMP_BRANDING.*.logo`) over a `lucide-react` glyph when one exists.

## Background rule

Use only `#000000` backgrounds on v2 surfaces.

- `bg-canvas`, `bg-surface`, `bg-surface-raised`, and their `bg-bg` aliases resolve to `#000000`.
- Separate layers with one 1px border.
- Use spacing and borders to show hierarchy.
- Do not use another background color.
- Do not use arbitrary tinted fills such as `bg-accent/10` in new UI.
- Default cards stay flat. Four semantic card tones are the only gradient exception: `feature` marks an important feature, `hero` marks the primary objective or balance, `strip` marks a supporting horizontal panel, and `header` marks a section's lead panel. Each resolves through the shared gradient tokens below.
- Do not use page-local gradients, glow, blur panels, or dot-grid backgrounds in new UI.
- `DottedMapOverlay` is the one approved texture exception. Use it only on the regions listed in `BACKGROUNDS.md`.

Legacy light theme blocks remain in `index.css` for older surfaces. Do not use them for new v2 UI.

## Border tokens

| Token | Utility | Value | Use |
|---|---|---|---|
| `--border-subtle` | `border-border-subtle` | `rgba(255, 255, 255, 0.08)` | Quiet card and row borders. |
| `--border-default` | `border-border` | `rgba(255, 255, 255, 0.14)` | Default border. |
| `--border-strong` | `border-border-strong` | `rgba(255, 255, 255, 0.28)` | Emphasis borders. |
| `--app-border-input` | `qy-input` | `rgba(255, 255, 255, 0.24)` | Input borders. |

Use one border width: 1px. Use accent borders only for selection, focus, or active state.

## Color tokens

| Token | Utility | Value | Use |
|---|---|---|---|
| canvas | `bg-canvas` | `#000000` | Page background. |
| surface | `bg-surface` | `#000000` | Cards and panels. |
| surface-raised | `bg-surface-raised` | `#000000` | Menus and raised panels. |
| accent | `text-accent`, `border-accent`, `bg-accent` | `#06B66F` | Action, progress, success, and selection. |
| on-accent | `text-on-accent` | `#000000` | Text on accent fills. |
| text primary | `text-text-primary` | `#EEF0EE` | Main text. |
| text secondary | `text-text-secondary` | `rgba(238, 240, 238, 0.70)` | Body copy. |
| text muted | `text-text-muted` | `rgba(238, 240, 238, 0.40)` | Meta and labels. |
| text tertiary | `text-text-tertiary` | `rgba(238, 240, 238, 0.55)` | Quiet metadata. |
| danger | `text-danger` | `#f87171` | Destructive state. Pair with text or icon. |
| warning | `text-warning` | `#fbbf24` | Warning state. Pair with text or icon. |
| info | `text-info` | `#38bdf8` | Information state. Pair with text or icon. |
| success | `text-success` | `#06B66F` | Success state. |

Never use raw hexes in UI code. Keep the documented exceptions in `AGENTS.md`.

## Typography

| Role | Font | Rule |
|---|---|---|
| UI text | Ubuntu (`@fontsource/ubuntu`, 400/500/700) | Body, labels, buttons, and headings. |
| Code and identifiers | JetBrains Mono | Code blocks, paths, commands, IPs, tokens, and terminal output. |

Headings are weight **700** (`font-medium` in app scope; `font-black`/`extrabold` resolve to 700). h1–h6 are **sentence case**. Overlines and kickers may be uppercase only at **12px or smaller**. Never use `font-display`, `font-black`, or `tracking-widest`.

### Weight decision table

| Weight | Use | Do not use for |
|---|---|---|
| 400 | Body copy, descriptions, table cells, long reading text. | Headings. |
| 500 | Buttons, inputs, labels, meta text, short UI values. | Headings above h3. |
| 700 | All headings, key values, emphasis. | Body copy. |

Never use 600, 800, or 900. See `TYPOGRAPHY.md` for heading sizes.

## Radius

| Element | Class | Value |
|---|---|---|
| Cards, panels, dialogs | `rounded-2xl` | 8px |
| Inputs, buttons, rows, tabs, chips | `rounded-md` | 6px |
| Pills and avatars | `rounded-full` | full |

Never mix radius scales inside one component. Do not add `rounded-xl` or `rounded-3xl` in new code. Tailwind aliases may resolve old values, but new code must use the classes above.

## Spacing

| Token | Value | Use |
|---|---|---|
| `--sp-1` | 4px | Tight gaps. |
| `--sp-2` | 8px | Icon and label gaps. |
| `--sp-3` | 12px | Small gaps. |
| `--sp-4` | 16px | Mobile card padding. |
| `--sp-5` | 24px | Default section gap. |
| `--sp-6` | 32px | Medium section gap. |
| `--sp-7` | 48px | Large section gap. |
| `--sp-8` | 64px | Extra-large section gap. |
| `--app-gutter` | 12 / 16 / 24 / 30px | Page gutter by breakpoint. |
| `--app-card-pad` | 16 / 20 / 24px | Card padding by breakpoint. |
| `--app-gap` | 24px | Gap between page sections. |
| `--tap-target-min` | 48px | Minimum interactive height. |

Use `px-[var(--app-gutter,12px)]` for page padding. Use `p-[var(--app-card-pad)]` for cards. Mobile touch targets may be 44px.

## Breakpoints

| Name | Value | Use |
|---|---|---|
| mobile | 360px | Minimum design width. |
| mobile-lg | 390px | Small phone validation. |
| sm | 640px | Gutters and card padding step. |
| tablet | 768px | Tablet validation. |
| desktop | 1024px | Desktop layouts and `TwoColumn`. |
| lg | 1280px | Wide gutters. |
| wide | 1440px | Wide validation. |
| ultra-wide | 1920px | Maximum validation. |

`--app-topbar-h` is 64px below 1024px and 80px at 1024px and above. Clear the topbar with `pt-[calc(var(--app-topbar-h)+env(safe-area-inset-top))]`.

## Z-index

Use tokens. Do not use raw z-index values.

| Token | Use |
|---|---|
| `--z-base` | Base layer. |
| `--z-content`, `--z-content-raised`, `--z-raised`, `--z-local` | Local content layers. |
| `--z-rail` | Secondary navigation rail. |
| `--z-nav` | Topbar. |
| `--z-nav-overlay` | Topbar logo and actions. |
| `--z-sheet-overlay` | Mobile drawer and BottomSheet overlay. |
| `--z-sheet` | Mobile drawer and BottomSheet content. |
| `--z-pwa` | PWA notice host. |
| `--z-community` | CommunityPopup. |
| `--z-consent` | ConsentBanner. |
| `--z-menu` | Dropdown menus. |
| `--z-tooltip` | Tooltips. |
| `--z-context` | Context menus. |
| `--z-dialog` | Dialog overlay. |
| `--z-dialog-content` | Dialog content. |
| `--z-nested-dialog`, `--z-nested-dialog-content` | Stacked dialogs. |
| `--z-toast` | Toasts. |
| `--z-tour` | Guided tour. |
| `--z-celebration` | Celebration overlay. |
| `--z-loader` | Page loader. |
| `--z-cursor` | Custom cursor. |

## Motion tokens

| Token | Value | Use |
|---|---|---|
| `--ease-smooth` | `cubic-bezier(0.22, 1, 0.36, 1)` | Standard transitions. |
| `--ease-spring` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances. |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Exits. |
| `--dur-instant` | `120ms` | Press feedback. |
| `--dur-fast` | `160ms` | Hover and focus. |
| `--dur-base` | `260ms` | State changes. |
| `--dur-slow` | `420ms` | Panels and drawers. |

Carousel easing is `[0.25, 0.46, 0.45, 0.94]`. Prefer `ScrollReveal` over hand-rolled reveals. New carousels use `useAutoPlay`, reduced-motion checks, ArrowLeft/ArrowRight, and `AnimatePresence mode="wait"`.

Respect reduced motion at three layers: CSS, `MotionConfig`, and `useReducedMotion()`.

## Primitives

Use shared primitives, not bespoke markup:

- `Button` — primary, secondary, ghost, danger-outline, danger-solid. Plain labels stay on one line. Use `wrap` for long labels.
- `Card` — shell only: `variant="default" | "nested" | "raised"`, `selected`, `to`/`href`/`onClick`, and `tone="feature" | "hero" | "strip" | "header"`.
- `MediaCard`, `ContentCard`, `ProfileCard`, `PlanCard`, `ResourceCard`, `CtaCard` — generic card recipes from `src/shared/components/ui/card/`.
- `StatCard`, `StatGroupCard` — metric cards from the same card system.
- `CardMedia`, `CardEyebrow`, `CardTitle`, `CardBody`, `CardHeader`, `CardFooter`, `CardMeta`, `CardActions` — card slots from `ui/card/`.
- `CardArtwork` — slanted layered artwork used by `CardMedia` and `LearningCard`.
- `SectionCard`, `StatStrip`, `RuleHeading` — section composition.
- `CardBase`, legacy `CardMedia`, `CardStat`, `Metric` — compatibility exports only. Do not use them for new UI.
- `Input`, `Textarea`, `Select`, `Field`, `FieldGrid` — forms.
- `Switch` and `Toggle` — boolean settings. `Switch` keeps a 44px hit area at all widths.
- `Badge`, `Avatar`, `Menu`/`MenuItem` — identity and menus. `Badge` has a leading icon slot.
- `ModalFooter` — dialog action slot.
- `UnderlineTabs`, `SegmentedTabs`, `OptionTile`, `Breadcrumb`, `Progress`.
- `EmptyState`, `ErrorState`, `InlineAlert`, `StatusIndicator`.

All cards are full width inside their grid cell or section. All cards use `rounded-2xl`. All card media uses `aspect-[16/9]`. Never use `aspect-square` for lesson, course, bootcamp, or product cards. Use `kind="photo"` with `object-cover` for photography; use `kind="logo"` or `kind="artwork"` with `object-contain` and the slanted `CardArtwork` backdrop for marks. Never put a programme, product, service, or learning identity on a flat generic icon when real artwork exists.

Every new card must import from `@/shared/components/ui/card` or use `LearningCard`, `SectionCard`, `StatStrip`, `InlineCard`, or `OptionTile`. Do not hand-roll (`rounded-2xl` + `border` + `bg-surface`) in a page or feature. `qyvora-local/no-local-card-shell` rejects local card shells; extend the shared system instead. `Card.tsx` and its legacy exports remain for compatibility only.

Most exports live in `src/shared/components/ui/index.ts`. Import card recipes and slots from `ui/card/`. Import `ModalFooter` from `ui/Dialog.tsx`. The DEV reference page is `/dashboard/ui-kit`.

## Calls to action

Use `Button` for every CTA.

- Keep plain labels on one line.
- Use `wrap` only for a long label that must stay visible.
- Give each CTA a live destination. `primaryHref="#"` is not allowed.
- Use `FinalCtaCard` from `src/shared/components/marketing/FinalCtaCard.tsx` for the final CTA.
- Every public page ends with exactly one `FinalCtaCard`, including nested tool docs and simulation detail routes. Place it directly before the footer, after the related-products section.

## Layout

- Content fills the viewport: `px-[var(--app-gutter,12px)]`. No page-level `max-w-*`.
- Vertical rhythm: `var(--app-gap,24px)` between page sections.
- Card padding: `var(--app-card-pad,16px)`.
- Dashboard hero height: `var(--app-hero-h,220px)` minimum.
- Sticky rails use `top-[calc(var(--app-topbar-offset,var(--app-topbar-h,80px))+24px)]`.
- Use `min-h-dvh` for content sections. Never use a fixed `h-dvh`.
- Use `wc-*` only for prose, code, and terminal content. See `TYPOGRAPHY.md`.
- Section descriptions under a heading use `max-w-prose` (Tailwind). Never `.wc-prose`: it is `margin-inline: auto`, which centers the description under a left-aligned heading. Left-align with `max-w-prose` instead.

### Gutters and rhythm

`src/styles/index.css` owns the measuring line.

| Variable | <640 | 640–1023 | 1024–1279 | ≥1280 |
|---|---|---|---|---|
| `--app-gutter` | 12px | 16px | 24px | 30px |
| `--app-card-pad` | 16px | 20px | 24px | 24px |
| `--app-topbar-h` | 64px | 64px | 80px | 80px |

`--app-gap` is 24px. `--app-topbar-offset` is published on `<html>` by `useScrollDirection`.

### TwoColumn

`TwoColumn` (`src/shared/components/layout/TwoColumn.tsx`) is the only page split. It is single-column below `lg` (1024px) and emits literal grid templates so Tailwind always generates them.

| Split | Template | Use |
|---|---|---|
| `dash` | `minmax(0,2fr) minmax(0,1fr)` | Dashboard main and rail. |
| `profile` | `minmax(0,4fr) minmax(0,7fr)` | Profile identity and content. |
| `rail` | `306px minmax(0,1fr)` | Settings section rail. |

Children must carry `min-w-0` and stack in DOM order. Do not add page-level `xl:grid-cols-12` splits.

## Gradient surfaces

Four gradient tokens exist: `--gradient-feature`, `--gradient-hero`, `--gradient-strip`, and `--gradient-header`. They use `--color-accent` blended with the active canvas and are intentionally restrained. Apply them through `Card tone="feature|hero|strip|header"` or an existing approved hero region. Keep ordinary cards flat. Never define a gradient in a page or add another gradient token without updating this system.

## Learning hero

`LearningHero` (`src/shared/components/learning/LearningHero.tsx`) is the shared lab, course, and bootcamp header rendered by `LearningWorkspaceShell`.

- Full-bleed band touching the topbar. No gap above it.
- Height 292px at ≥1024, 240px at 640–1023, auto with 220px minimum on mobile.
- `overflow: hidden`, `position: relative`, `background-image: var(--gradient-hero)`.
- One low-opacity `DottedMapOverlay` sits behind the badge and copy.
- Optional `.line-grid` overlay at ≤5% opacity.
- Slanted badge art uses `getLabBadgeAsset(id)` or the bootcamp asset.
- Badge art uses `object-fit: contain` and `pointer-events: none`.
- Mobile art sits bottom-right at ≈110% height and 0.18 opacity.
- `.learning-hero-shade` adds title contrast.

CSS classes live in `src/styles/index.css` (`learning-hero-band`, `learning-hero-art`, `learning-hero-shade`).

## Public hero band

`PublicHeroBand` (`src/shared/components/marketing/PublicHeroBand.tsx`) is the shared public-page header (`.hero-band.public-hero-band`).

- Lead with the kicker and the `h1`. Do not render a brand logo inside the copy stack — no hero logo, no lockup, no in-hero mark.
- The `kicker` is `text-xs font-bold uppercase tracking-[0.14em] text-accent`; status tags and meta sit under it, left-aligned with the title.
- One slanted artwork layer (`.hero-art`) sits behind the copy: `right: -4%`, `rotate(-12deg) scale(1.25)`, opacity `0.26` (mobile `0.18`), masked and `aria-hidden`. Every hero has this layer.
- The slanted layer renders **the page's own logo or group of logos** — a brand mark, an entity emblem (`cp-emblem.webp`, `chainLogo`, tool/simulation logos), or a group. It defaults to `QyvoraMark` when a page has none.
- Never place a plain photograph or illustration in the slanted layer. If a page's art is a photo (service artwork, header photos), do not pass it to the hero — the default `QyvoraMark` takes its place.
- Scale logos to fill the layer: pass them via `heroArt` / `heroArtSrc` only, never as a small fixed-size element in the copy stack.

## Loader rule

Use `PageLoadingProvider`, `PageRouteReady`, `usePageDataReady`, `PageReadySignal`, `DelayedPageLoader`, and `PageLoader` from `PageLoader.tsx`.

- Mount one loader at app level. Use `z-loader`.
- Use `role="status"` and `aria-live="polite"`.
- Delay first paint by `140ms`.
- Centre the accent `QyvoraMark` inside a single 1px `border-border-subtle` orbit ring; one accent dot rides the ring (`qyvora-loader-orbit`).
- The mark breathes (`qyvora-loader-mark`) while a thin accent bar sweeps below it (`qyvora-loader-bar`). No gradients, glow, or blur.
- Keep `Loading QYVORA` as screen-reader text only. Do not show loader text.
- Reduced motion: freeze the orbit, breathe, and sweep — static mark, dot, and bar. Do not fade the loader.
- Do not add a second progress bar.
- Do not add a route-level loader or a loading card over the page.

## Skeleton rule

Skeleton and shimmer are allowed only for actual page-loading states.

- Never show a skeleton for empty content.
- Never show a skeleton for optional data.
- Do not create page-specific skeleton layouts.
- Do not import `react-loading-skeleton`.
- Independent operations use a local status message or a small spinner.

## Empty and error states

Use this order: loader, skeleton, empty, error, partial.

- `EmptyState`: the request succeeded and returned no records.
- `ErrorState`: the request failed. Offer a retry when possible.
- `Partial`: render loaded data. Mark failed regions with `ErrorState`.
- Keep the state in the same layout slot. Do not move surrounding content.
- Do not use a spinner after the page is ready.

## Logo usage

- Brand identity components: `Logo` (`variant="full" | "mark" | "tile" | "fullTile"`), `BrandLogo`, `QyvoraMark`, and `QyvoraLogotype`.
- **Choose the mark or the full wordmark — never both.** Navigation chrome uses `BrandLogo`, which swaps the mark tile (below `lg`) for the accented wordmark plate (at `lg+`). Standalone brand moments (footer, auth, certificates) use the plain `Logo` wordmark. Purpose-driven marks (`PageLoader`, `CommunityPopup`, `ChainLogo`, metric icons) stay `QyvoraMark`.
- The full wordmark always resolves through the tight glyph crop (`viewBox="350 415 880 140"`); never render the raw logotype viewBox.
- Brand components resolve accent from `var(--color-accent)`. Do not pass raw `#06B66F`.
- Use `object-contain` for logos and image marks.
- Use `object-cover` for media images.
- Do not draw a new QYVORA mark.
- Card artwork (slanted `CardArtwork` layers) and hero art use `object-contain`; only photographic covers use `object-cover`.

## Domain components and CP rule

Use domain components for domain marks.

| Domain | Component |
|---|---|
| CP | `CpLogo` |
| Course | `CourseBadge` or the course icon map |
| Lab | `LabBadge` or the lab icon set |
| Bootcamp | `BootcampBadge` or `HpbAvatar` |
| Streak | `StreakIcon` |
| Brand | `Logo`, `QyvoraMark`, `QyvoraLogotype` |

CP rule:

- `CP` always appears with the `CpLogo`.
- Use text only when the logo cannot fit.
- Do not add a new CP icon.
- Keep `object-contain` on `CpLogo`.

## Message types and policy rule

Message types:

| Type | Use | Surface |
|---|---|---|
| Notice | Message belongs in the page. | `InlineAlert` or local `role="status"`. |
| Feedback | Action result. | `ToastContext` or local status line. |
| Popup | User must decide. | `DialogContent` or `BottomSheet`. |
| Record | Contact, service request, or broadcast. | `ContactModal`, `ServiceRequestModal`, `InboxTab`, `BroadcastTab`. |

Message policy rule:

- Define the message type before you build the UI.
- Use the smallest surface that communicates the message.
- Route popup gating through `usePopupManager`. Do not add a second overlay system.
- Use `request` for all API reads and writes.
- Add a schema for every endpoint.
- Use `useTranslation()` for all user-facing text.
- Use sentence-case labels. Do not add prefixes such as `REQ-`.
- QYVORA AI is a beta download. Never show prices, plans, subscriptions, checkout, or enterprise offers.

See `MESSAGING_SYSTEM.md` for contact, inbox, and broadcast rules.

## Instant feedback rule

Give instant feedback for every user action.

- Show pressed or pending state in the same update as the click.
- Keep the user in the same reading position.
- Resolve pending state with success or error feedback.
- For async confirmation, keep the dialog open until the request resolves.
- Never leave a button silent after a click.

## Focus, keyboard, and form rules

- Interactive elements are at least 48px high. 44px is acceptable on mobile.
- `Switch` uses a 44px hit area at all widths. Keep that size.
- Use real `button` and `a` elements.
- `role="button"` on a div needs `aria-label` and Enter and Space handlers.
- Connect every input to a `<label>` with `htmlFor` and `id`.
- Connect errors with `aria-describedby`.
- Announce errors in a live region.
- Dialogs use `aria-labelledby`, `aria-describedby`, focus trap, and Escape.
- Keep the global focus-visible accent outline. Do not suppress it.
- Add `<a href="#main-content">` to every layout.

## Motion and effects

Flat by default. Semantic card gradients are reserved for the four priority tones. No glow, gradient beams, dot-grid washes, hover scale, heavy `shadow-lg`/`shadow-2xl`, or `backdrop-blur` panels. State changes use 1px border and color transitions. Accent text and borders mark the selected item. Respect `prefers-reduced-motion`.

## Accessibility

Unchanged and mandatory: touch targets, focus-visible accent outline, labelled inputs and errors, dialog labelling, skip link, and `role="status"` for async feedback.

## Lint guard

`qyvora-local/no-legacy-app-style` fails migrated files that reintroduce `font-display`, `font-black`, `tracking-widest`, `shadow-lg`, `shadow-2xl`, or `rounded-3xl`. The migrated-file allowlist lives in `eslint-plugins/qyvora-local/rules/no-legacy-app-style.cjs`. Add each newly migrated file there so the guard grows with the sweep.

`qyvora-local/no-arbitrary-color` and `no-status-palette` still apply.
