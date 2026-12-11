# Component Implementation Guide

This guide defines exact UI implementation rules. `APP-UI-SYSTEM.md` remains the source of truth for the whole site.

## Buttons

Use `Button` for calls to action.

- A plain label stays on one line. `Button` truncates a long plain label by default.
- Set `wrap` only when a long label must stay visible. `wrap` lets the label use more than one line.
- Do not set `wrap` on short labels. Do not change line behavior with a local class.

## Cards

Use the shared card system. Do not hand-roll a card surface.

| Need | Component |
|---|---|
| Image/logo/artwork card | `MediaCard` |
| Text, feature, or editorial card | `ContentCard` |
| Person/team/leader card | `ProfileCard` |
| Pricing or instalment card | `PlanCard` |
| Cheat sheet/document/download card | `ResourceCard` |
| Inline CTA row | `CtaCard` |
| Metric tile | `StatCard` |
| Grouped metrics | `StatGroupCard` |
| Titled page module | `SectionCard` |
| Learning item | `LearningCard` |

Import recipes and slots from `@/shared/components/ui/card`:

```tsx
import { MediaCard, CardMeta } from '@/shared/components/ui/card';
```

Rules:

- Every card is full width inside its grid cell or section.
- Every card uses `rounded-2xl` and one 1px border on a black surface.
- Use `p-[var(--app-card-pad)]` for padding.
- Keep ordinary cards flat. Use the shared `Card` tone variants only when their feature/hero/strip/header priority meaning fits; do not hand-roll gradients. Do not add `shadow-lg`, `shadow-2xl`, glow, or hover scale.
- Do not nest card shells to create hierarchy. Use `CardBody`, `CardHeader`, `CardActions`, and `CardFooter` inside one card.
- Use `CardEyebrow` for the kicker, `CardTitle` for the heading, and `CardActions` for the footer action row.
- Keep the body organised: eyebrow, title, description, meta, action. Truncate or clamp variable text.
- Legacy `CardBase`, `CardMedia`, and `CardStat` are compatibility exports. Do not use them for new work.
- `qyvora-local/no-local-card-shell` rejects new feature-local card shells.

### Card media

- Use the `CardMedia` slot through `MediaCard`, or directly from `ui/card`.
- Use `aspect-[16/9]`. Never use `aspect-square` for lesson, course, bootcamp, product, service, or programme cards.
- Photography: `kind="photo"` and `object-cover`.
- Logos, marks, and official artwork: `kind="logo"` or `kind="artwork"` and `object-contain`.
- Logos/artwork render on the slanted layered `CardArtwork` backdrop. Pass `image`, `images`, or `mediaContent` so the identity has a real visual.
- Keep the media region stable when text length changes.
- Use `line-clamp-*` for variable card text in carousels.
- Pass `mediaBadge` for a status badge; pass `mediaProgress` for progress.

### Stat cards

- Use `StatCard` for a single metric and `StatGroupCard` for a divider group.
- Dashboard admin/student surfaces may use the established `StatCard` from `@/shared/components/dashboard`.
- Do not highlight more than one stat in a group.
- Accent is for emphasis or progress/success semantics only.

## Loading, skeleton, and empty states

Use the state hierarchy below. Pick one state for each region.

| Order | State | Use |
|---|---|---|
| 1 | Loader | The app or route is not ready. |
| 2 | Skeleton | A real page load is still fetching known blocks. |
| 3 | Empty | The request succeeded and returned no records. |
| 4 | Error | The request failed. |
| 5 | Partial | Some data loaded and some data failed. |

Rules:

- Loader wins over all other states.
- Skeleton wins over empty and error while the page load is active.
- Never show a skeleton for an empty list.
- Never show an empty state for a failed request.
- For partial data, render the loaded data. Mark the failed region with `ErrorState`.
- Keep each state in the same layout slot. Do not move surrounding content.

### Skeleton and shimmer

- Status: implemented at `src/shared/components/ui/Skeleton.tsx` (not PLANNED).
- Use `Skeleton`, `SkeletonCard`, `SkeletonRow`, and `SkeletonTable` from `@/shared/components/ui`.
- Skeletons are `aria-hidden` by default. The opacity pulse is motion-safe only.
- Skeleton and shimmer are allowed only for actual page-loading states.
- Do not use skeleton placeholders for empty content.
- Do not use skeleton placeholders for optional data.
- Do not create page-specific skeleton layouts.
- Do not import `react-loading-skeleton`.
- Independent operations use a local status message or small spinner.

### Page loader

Use `PageLoadingProvider`, `PageRouteReady`, `usePageDataReady`, and `PageReadySignal` from `PageLoader.tsx`.

Exact loader rules:

- One loader only. Mount it once in `PageLoadingProvider`.
- Delay first paint by `140ms`. This avoids a flash on fast routes.
- Use `role="status"` and `aria-live="polite"`.
- Show the `QyvoraMark` on its own. Do not add a ring around the mark.
- Place one small circular spinner below the mark.
- Keep `Loading QYVORA` as screen-reader text only. Do not show loader text.
- Use `z-loader`.
- Reduced motion: show the mark immediately. Keep the small spinner static. Do not fade the loader.
- Do not add a second progress bar.
- Do not add a route-level loader.
- Do not add a loading card over the page.

`Progress` is for a known bounded task. Do not use it for page boot.

## Notices and popups

Use the smallest state that communicates the message. **Popups are not message surfaces.**

### Message policy

- Define one of the fixed types first: `info`, `success`, `warning`, `error`, `beta`, or `coming-soon`.
- Use `selectMessageSurface()` from `src/shared/messaging/messageEngine.ts` to get `{ surface, priority, reason }`.
- Allowed surfaces are `toast`, `inline`, `top-strip`, and `pwa-stack`. Lower priority numbers win.
- A requested popup is always rejected. `beta` and `coming-soon` are never toasts or popups.
- Use the policy's `dismissible` flag to decide whether a notice may be dismissed.

### Notice

Use `Notice` when the message belongs in the page.

- Use the fixed `type` prop; do not extend the type set locally.
- Use `role="alert"` for errors and `role="status"` for every other type.
- Keep `InlineAlert` for form, server, and side-effect errors that need the existing four-variant alert.
- Use a local `role="status"` line for a short action result.
- Use `ToastContext` only for transient feedback selected by the engine.
- Use `Badge` or `StatusIndicator` for a short status.
- Keep the user in the same reading position.

### TopStrip

Use `TopStrip` for slim, full-width new-feature notices.

- Render it inline in document flow. Never make it fixed, floating, or overlaid.
- Show the dismiss control only when `canDismissMessage(type)` allows it.
- Supply a translated `dismissLabel` whenever `onDismiss` is supplied.

### InlineCard

Use `InlineCard` for `beta` and `coming-soon` cards.

- Use `rounded-2xl` and the canonical flat card surface.
- Do not add fixed positioning, z-index, shadow, overlay chrome, a second card, or a popup.
- Keep optional actions inside the card body.

### Popup

Use a popup only when the user must make a decision.

- Use `DialogContent` on desktop.
- Use `BottomSheet` on mobile.
- Give every popup a title and `aria-describedby`.
- Keep the popup open until async work resolves.
- Use `ConfirmDialog` for destructive actions.
- Use `ModalFooter` from `ui/Dialog.tsx` for the dialog action row. It stacks actions on mobile and aligns them right from `sm`. Each child has a 44px minimum height.
- Route all popup gating through `usePopupManager`. Do not add a second overlay system.

`ConsentBanner`, `CommunityPopup`, and `PwaStatus` are separate product surfaces. Do not repurpose them as message surfaces.

## Domain components and CP

Use domain components for domain marks. Do not replace them with generic icons or text glyphs.

| Domain | Component rule |
|---|---|
| CP | Use `CpLogo` with every CP label. |
| Course | Use the course icon map or `CourseBadge`. |
| Lab | Use `LabBadge` or the lab icon set. |
| Bootcamp | Use `BootcampBadge` or `HpbAvatar`. |
| Streak | Use `StreakIcon`. |
| QYVORA brand | Use `Logo`, `QyvoraMark`, or `QyvoraLogotype`. |

CP rule:

- Write `CP` with the `CpLogo` every time.
- Use text only when the logo cannot fit.
- Keep `object-contain` on `CpLogo`.
- Do not pass a raw hex color to a brand component. Let it resolve `var(--color-accent)`.
- Do not add a CP icon of your own.

Premium Lab rule:

- Scenario unlock prices live in `src/core/services/labPricing.ts`. Server catalogue prices remain authoritative at purchase time; `PREMIUM_LAB_PRICES` is the client fallback and the source for discovery labels.
- Lab discovery cards show `Premium`, the lowest scenario unlock price, and an `Unlock lab` action. Actual unlocking stays on the scenario or lab walkthrough surface.
- Derive premium state and prices with `isPremiumLab`, `getPremiumLabStartingPrice`, and `getPremiumLabScenarioPrice`. Do not hardcode price literals in pages.

## Page hero

Use `PublicHeroBand` for every public marketing or content hero. It is full width, clears the navbar itself, renders the default `QyvoraMark` lockup, and keeps the kicker, `h1`, description, metadata, and actions in one left-aligned stack. Use a plain page or programme kicker (`Learn`, `Blog`, `Services`) instead of `QYVORA · Page`. Pass `mark`, `heroArt`, or `heroArtSrc` only for programme/product identities. `PageHero` is legacy and is limited to excluded surfaces. Never add a page `max-w-*`.

## Final CTA

`FinalCtaCard` from `src/shared/components/marketing/FinalCtaCard.tsx` owns the final CTA. Do not hand-roll a final CTA card.

Defaults for `FinalCtaCard`:

- Width: one centered `wc-cta` wrapper. No page `max-w-*`.
- Surface: one `Card`. No nested cards.
- Kicker: optional. Sentence-case title stays outside the kicker.
- Title: required. Sentence case. Weight 700.
- Description: optional. One short sentence.
- Primary CTA: required. One `Button`. Use `primaryHref` for links. Use `onPrimaryClick` for dialog actions. Keep the label on one line unless it needs `wrap`.
- Destination: `primaryHref` must be a live route, an `http(s)` URL, `mailto:`, or `tel:`. `primaryHref="#"` is not allowed.
- Secondary CTA: omitted by default.
- Media: the shared `final-cta-dobia` scene is the default for every public page. A specific approved scene can be passed through `background` when the page has a verified reason.
- Background: one image, one `bg-canvas/70` scrim, `min-h-[360px] md:min-h-[400px]`, and generous vertical padding. Do not add another scrim or overlay.
- Badge or icon: none by default.
- Alignment: left for the compact variant. The background variant centers from `md`.
- Padding: `var(--app-card-pad)` for the compact variant. The background variant owns its own padding.
- Radius: `rounded-2xl`.

Placement:

- Use one final CTA per public page.
- Place it after Related products.
- Place it before the footer.
- Do not place it above primary content.
- Do not place it inside another section.
- Do not add another width constraint; the component owns `wc-cta`.

## CTA destinations

- One primary CTA per page section.
- Every CTA must have a working destination.
- A CTA may open a route, a dialog, or a download.
- `primaryHref="#"` is not allowed. Use a live route or URL.
- Do not use an empty string, `javascript:`, or a disabled link as a destination.
- Use `Button` for CTAs. Use `Link` for text navigation.
- Label CTAs with an action. Avoid vague labels such as "Learn more".

## Forms and feedback

- Give instant feedback for every user action.
- Show pressed or pending state in the same update as the click.
- Resolve pending state with success or error feedback.
- Keep form controls usable while a background request runs, unless the request changes the form.
- Use `Field` with `htmlFor` and `id`.
- Connect errors with `aria-describedby`.
- Announce errors in a live region.
- Keep focus visible. Use the global accent outline.
- Respect reduced motion at CSS, MotionConfig, and component level.

## Interaction states

Use these states for every applicable primitive and keep the layout stable in each one.

- **Buttons:** `Button` or `.btn-*` variants only. Plain labels stay on one line. Use `wrap` for a long label that must stay visible. Hover changes brightness or background only; never `active:scale-95`, glow, or ad-hoc shadows. Disabled uses `opacity-50 pointer-events-none` (or `disabled:*`) without removing focus styling. Loading keeps the label visible, shows a spinner (`Loader2 animate-spin`), and blocks repeat clicks. The global focus-visible accent outline remains.
- **Badges:** use the `icon` prop for a leading icon. `Badge` gives the icon a shared 12px slot. Do not add a local icon wrapper.
- **Switches:** `Switch` uses a 44px by 44px button hit area. The track stays 40px by 22px. `Toggle` composes `Switch`. Do not shrink the hit area.
- **Inputs:** use `Input` with `bg-bg-card border border-border rounded-md py-3 px-4 text-text-primary font-mono text-sm`; focus `focus:border-accent`, placeholder `placeholder:text-text-muted`, errors via `aria-describedby`, disabled `opacity-60 cursor-not-allowed`.
- **Cards:** `rounded-2xl border` on black surfaces. Hover may shift border or text color only. Selected state uses an accent border or indicator only; no glow or shadow selection styling. Muted or locked cards use `opacity-60 cursor-default` with no hover accent. Page initialization uses the centralized `PageLoader`, never a card skeleton.
- **Dialogs and sheets:** desktop uses `DialogContent`, mobile uses `BottomSheet`. Always supply `title`, `aria-labelledby`, and `aria-describedby`; keep focus trap and Escape behavior. Loading inside uses `role="status"` or `aria-live="polite"`.
- **Rows:** hover changes border or text only; selected rows use an accent indicator only. Row-level actions use `Button`-style links with `min-h-[48px]` (44px mobile).
- **Accordions:** header button has `aria-expanded` and `aria-controls`; the panel has `role="region"`. Only the header toggles. Interactive body content (forms, commands, links) must never scroll or toggle the accordion; guard container handlers against interactive targets.
- **Data flow:** centralized page loader → error (`ErrorState`) → empty (`EmptyState`) → data. Independent operations may use a local spinner or status indicator.
- **Accessibility:** `min-h-[48px]` targets (44px mobile); `role="button"` divs need `aria-label` plus Enter/Space handling; labels via `htmlFor`/`id`; loading regions use `role="status"` or `aria-live="polite"`; motion respects `prefers-reduced-motion`. Full rules: `ACCESSIBILITY.md`.

## Messaging

Read `MESSAGING_SYSTEM.md` before you add a contact, service, inbox, or broadcast surface.

Message policy:

- Define the message type before you build the UI and select the surface with `selectMessageSurface()`.
- Use `Field`, `Input`, `Textarea`, `Select`, `Button`, and `InlineAlert` for forms and records.
- Popups are not message surfaces.
- Use `request` for all API reads and writes.
- Add a response schema for every endpoint.
- Use `useTranslation()` for all user-facing text.
- Use sentence-case labels.
- Do not add identifier prefixes such as `REQ-`.

## QYVORA AI BETA

- QYVORA AI is a public beta download.
- Show it as a download notice. Do not show it as a plan card.
- The words "paid", "price", "plan", "subscription", "checkout", and "enterprise" are forbidden on QYVORA AI surfaces.
- Use one primary CTA: download.
- Link it from public navigation, the human sitemap, and related product sections.
