ARCHIVED. See docs/COMPONENT_CATALOG.md, docs/COMPONENT_IMPLEMENTATION_GUIDE.md.

# QYVORA UI — Component Documentation

**Purpose:** Single authoritative reference explaining every significant UI component in the QYVORA frontend — what it looks like, its props, and where/how it is used. This doc is written so that a human **or an AI agent** can immediately reconstruct any component's visual appearance and usage without reading the source.

**Source of truth:** the code. If this doc and the code disagree, the code wins. Read `src/styles/index.css` first — it defines every design token used below.

**Rules that apply to everything:**
- Dark terminal theme: bg `#000000` lifting through `bg-alt #080808 → bg-card #050505 → bg-elevated #0b0b0b`. Single accent `#06B66F`. Text `#EEF0EE` (70% = secondary, 40% = muted).
- Use design tokens as Tailwind utilities (`bg-bg-card`, `text-accent`, `border-border`). **Never raw hexes** except in flagged files (CodeBlock, Ide, topicMap).
- Cards `rounded-2xl`. Buttons/inputs/badges `rounded-xl`/`rounded-lg`. Never mix radius scales in one component.
- Buttons: always `<Button>`. Inputs: always `<Input>`. Page loading: centralized loader only (`docs/PAGE_LOADING_AND_SKELETON_REMOVAL.md`).
- All user-visible strings through i18n `useTranslation()`.
- All headings `font-black`; Space Grotesk applied globally (never add `font-display`). Body is JetBrains Mono.
- Reduced motion respected in 3 layers: CSS + `MotionConfig` + `useReducedMotion()`.

---

## Table of contents
1. [Design tokens & base classes](#1-design-tokens--base-classes)
2. [Core UI primitives (`ui/`)](#2-core-ui-primitives)
3. [Dashboard primitives (`dashboard/`)](#3-dashboard-primitives)
4. [Learning primitives (`learning/`)](#4-learning-primitives)
5. [Collections & carousels](#5-collections--carousels)
6. [Overlay / popup components](#6-overlay--popup-components)
7. [Layout & shell components](#7-layout--shell-components)
8. [Profile components (`profile/`)](#8-profile-components)
9. [Leaderboard components](#9-leaderboard-components)
10. [Brand / badge / decorative components](#10-brand--badge--decorative-components)
11. [Marketing landing sections](#11-marketing-landing-sections)
12. [Full pages & page-level composite components](#12-full-pages--page-level-composite-components)
13. [Student experience components](#13-student-experience-components)
14. [Component matrix (who uses what)](#14-component-matrix-who-uses-what)
15. [Dead / unused components to avoid](#15-dead--unused-components-to-avoid)

---

## 1. Design tokens & base classes

**Config:** Tailwind v4, configured entirely in `src/styles/index.css` `@theme` (no `tailwind.config.*`). Breakpoints = defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536). Import alias `@/` → `src`.

### 1a. Color tokens → Tailwind utilities

| Token | Dark value | Utility form | Used for |
|---|---|---|---|
| `--color-bg` | `#000000` | `bg-bg` | page background |
| `--color-bg-alt` | `#080808` | `bg-bg-alt` | alternating snap sections |
| `--color-bg-card` | `#050505` | `bg-bg-card` | cards, inputs, surfaces |
| `--color-bg-elevated` | `#0b0b0b` | `bg-bg-elevated` | btn-secondary, raised chips |
| `--color-accent` | `#06B66F` | `bg/text/border-accent` | the ONLY accent |
| `--color-on-accent` | `#000000` | `text/bg/border-on-accent` | text ON accent surfaces |
| `--color-accent-dim` | `rgba(6,182,111,.05)` | `bg-accent-dim` | hover tint |
| `--color-accent-glow` | `rgba(6,182,111,.12)` | `shadow-[0_0_12px_var(--color-accent-glow)]` | glow | 
| `--color-text-primary` | `#EEF0EE` | `text-text-primary` | headings/body |
| `--color-text-secondary` | `rgba(238,240,238,.70)` | `text-text-secondary` | body copy |
| `--color-text-muted` | `rgba(238,240,238,.40)` | `text-text-muted` | labels/meta |
| `--color-border` | `rgba(171,181,192,.18)` | `border-border` (+`/20/30/50`) | separators |
| `--color-border-strong` | `rgba(6,182,111,.26)` | `border-border-strong` | strong accent |
| `--color-danger` | `#f87171` | `text/bg-danger` (red-400) | errors/destructive |
| `--color-warning` | `#fbbf24` | `text-warning` (amber-400) | warnings |
| `--color-info` | `#38bdf8` | `text-info` (sky-400) | info |
| `--color-success` | `#06B66F` | `text-success` | success |
| `--color-difficulty-beginner` | `#38bdf8` | `text-difficulty-beginner` | beginner |
| `--color-difficulty-intermediate` | `#fbbf24` | `text-difficulty-intermediate` | intermediate |
| `--color-difficulty-advanced` | `#f87171` | `text-difficulty-advanced` | advanced |

Light theme lives in `[data-theme="light"]` (green-tinted greys, never pure white). Admin is forced dark via `[data-theme-persist="dark"]`.

### 1b. Motion / type tokens

| Token | Value | Notes |
|---|---|---|
| `--ease-smooth` | `cubic-bezier(0.22,1,0.36,1)` | canonical |
| `--dur-fast` | `160ms` | |
| `--dur-base` | `260ms` | |
| `--dur-slow` | `420ms` | |
| `--text-kicker` | 10px (`text-kicker`) | micro eyebrow |
| `--text-tiny` | 9px (`text-tiny`) | micro label |
| `--text-overline` | 8px (`text-overline`) | micro |
| `--text-micro` | 7px (`text-micro`) | micro |

Fonts: `--font-mono` JetBrains Mono (`font-mono`), `--font-display` Space Grotesk (`font-display` — discouraged, auto-applied to h1–h6).

### 1c. Reusable CSS classes (in `index.css`)

| Class | Purpose / looks |
|---|---|
| `.btn-primary` | `bg-accent text-on-accent font-black uppercase tracking-[0.08em] rounded-xl px-7 py-3 border-2 border-on-accent hover:brightness-110 active:scale-95` |
| `.btn-secondary` | `bg-bg-elevated text-accent font-black uppercase rounded-xl px-7 py-3 border border-border hover:bg-bg-card active:scale-95` |
| `.btn-danger` | `bg-danger/10 text-danger font-black uppercase rounded-xl px-7 py-3 border border-danger/40 hover:bg-danger/20 active:scale-95` |
| `.card-accent` | `rounded-2xl border border-accent/50` (hover `accent/55`) |
| `.card-qyvora` | `bg-transparent rounded-2xl overflow-hidden` + dot-grid `::after`, hover scale 1.01 |
| `.terminal-card` | `rounded-2xl overflow-hidden` + top 1px shimmer `::before`; used for dialog content, code blocks |
| `.badge-beginner/-intermediate/-advanced/-accent/-muted` | pill: `text / border-X/30 / bg-X/10`, `font-black uppercase tracking-widest` |
| `.dot-grid` | 24px radial accent dot texture |
| `.line-grid` | 40px repeating vertical lines |
| `.glass-effect` | `backdrop-blur-md` (navbar/menu only) |
| `.snap-section` | `scroll-snap-align:start` (desktop); content uses `min-h-dvh` |
| `.wc-prose` | `max-width:64rem` |
| `.wc-cta` | `max-width:64rem` |
| `.wc-code` / `.wc-terminal` / `.wc-table` | `max-width:56rem` |
| `.wc-diagram` / `.wc-interactive` | `max-width:52rem` |
| `.wc-media` | `max-width:40rem` |

**Micro-typography convention:** kickers/labels = `text-kicker font-black uppercase tracking-[0.3em] text-accent` (or `text-tiny`). Body reading text = `text-sm md:text-base text-text-secondary font-mono leading-[2] md:leading-[2.2]` — **never `leading-relaxed`**. Micro labels frequently use `text-[9px]`/`text-[10px]` during migration.

**Z-index scale (authoritative):** dropdowns `z-menu` · mobile nav `z-sheet-overlay` · navbar `z-nav` · navbar logo `z-nav-overlay` · BottomSheet overlay/content `z-sheet-overlay/z-sheet` · install banner `z-pwa` · consent `z-consent` · tooltip `z-tooltip` · dialog overlay/content `z-dialog/z-dialog-content` · stacked dialogs `z-nested-dialog/z-nested-dialog-content` · context menu `z-context` · toast `z-toast` · page loader `z-loader` · spotlight tour `z-tour`.

**Touch targets:** interactive elements `min-h-[48px]` (44px acceptable on mobile), enforced globally by CSS for buttons/inputs/selects/textarea/`role=button`.

**Icon system:** `lucide-react` named imports ONLY (no emoji icons). Custom glyphs live in `@/shared/components/icons` (`IconTerminal`, `IconCode`, `IconNetwork`, `IconArrowRight`, `IconX`, `IconCheck`, `IconMarketplace`, brand icons, etc.).

---

## 2. Core UI primitives

Location: `src/shared/components/ui/` (barrel `index.ts`).

### 2.1 `Button` — default export
`src/shared/components/ui/Button.tsx`

**Purpose:** The ONLY CTA/button primitive. All buttons must use it (or raw `.btn-primary`/`.btn-secondary`/`.btn-danger`).

**Props:**
```ts
{ variant?: 'primary'|'secondary'|'danger'|'ghost'; size?: 'sm'|'md'|'lg';
  icon?: ReactNode; loading?: boolean; to?: string; href?: string; external?: boolean;
  ...React.ButtonHTMLAttributes }
```
- `primary`: `bg-accent text-on-accent font-black border-2 border-on-accent hover:brightness-110 active:scale-95`
- `secondary`: `bg-bg-elevated text-accent font-black border border-border hover:bg-bg-card active:scale-95`
- `danger`: `bg-danger/10 text-danger font-black border border-danger/40 hover:bg-danger/20`
- `ghost`: transparent, `text-text-secondary`, hover `bg-bg-elevated`
- sizes: `sm px-4 py-2.5 text-xs` · `md px-7 py-3 text-sm` · `lg px-8 py-3.5 text-sm`
- **Shape:** `inline-flex items-center justify-center gap-2 rounded-xl uppercase tracking-[0.08em] font-black`, transition filter/transform/bg/color/shadow `--dur-base --ease-smooth`, `disabled:opacity-50`. `loading` shows a `Loader2 animate-spin` and sets `aria-busy`. Polymorphic: renders `<Link>` if `to`, `<a>` if `href` (external opens new tab), else `<button>`.

**Used in:** ContactModal, ServiceRequestModal, EditModal, SettingsPage, EmptyState, ErrorBoundary, admin pages, and every CTA across the app.

### 2.2 `Input` — default export
`src/shared/components/ui/Input.tsx`

**Props:** `{ icon?: ReactNode; error?: string|boolean; ...React.InputHTMLAttributes }`

**Shape:** wrapper `relative w-full`; optional leading icon `absolute left-3.5 text-text-muted`; the input itself `w-full bg-bg-card border rounded-xl py-3 font-mono text-sm`, icon mode `pl-12`, `error` → `border-danger/60 focus:border-danger` + string error shows `role="alert" p text-xs text-danger`; else `border-border focus:border-accent`. `aria-invalid` set. No focus ring — focus is `border-accent` only.

**Used in:** all forms (auth, profile edit, settings, contact, etc.) via parent form components.

### 2.3 `CardBase` / `CardMedia` / `CardStat` — named exports
`src/shared/components/ui/Card.tsx`

**⚠️ Legacy:** exported and documented but NOT used anywhere outside `Card.tsx`. Superseded by `LearningCard`. Referenced for completeness only.

- `CardBase`: `terminal-card group relative flex flex-col overflow-hidden rounded-2xl border bg-bg-card` + `boxShadow var(--card-shimmer)`; `active` → `border-accent/60`, `muted` → dim; polymorphic Link/a/role-button.
- `CardMedia`: `CardBase` + top cover (`aspect-video` default, `group-hover:scale-[1.03]`), optional badges + 3px accent progress bar, body `p-4`.
- `CardStat`: `icon | value | label` row; icon in `rounded-xl border`, value `font-mono text-2xl font-black`, label `text-[11px] uppercase tracking-widest text-text-muted`.

### 2.4 `Dialog` / `DialogContent` / `ConfirmDialog` — named exports
`src/shared/components/ui/Dialog.tsx` (Radix)

**Props:**
```ts
DialogContent: extends Radix.DialogContent { title: string; description?: string; hideClose?: boolean; maxWidth?: string (default 'max-w-xl') }
ConfirmDialog: { open; onOpenChange; title; description; confirmLabel?; cancelLabel?; destructive?: boolean; onConfirm }
```

**Shape:** Portal → overlay `fixed inset-0 z-dialog bg-black/70` → content `z-dialog-content centered terminal-card bg-bg-card border border-border rounded-2xl`, max-width dynamic (`max-w-sm`…`max-w-7xl`), sticky header `px-5 py-4 border-b backdrop-blur-md` (only navbar/menu, so use carefully) with `RadixDialog.Title` + `IconX` close (`min-h-[44px] min-w-[44px]`), scrollable body, `aria-describedby="dialog-description"`, Radix slide/zoom animations.

**Used in:** ContactModal, ServiceRequestModal, ToolInstallModal, QuizModal, QuizGateModal, ReportIssueModal, StepJumpMenu, EditModal, UsernameChangeModal, StudentOnboardingModal, ShareProfile, admin tabs (Broadcast, Inbox).

### 2.5 `BottomSheet` / `BottomSheetContent` — named exports
`src/shared/components/ui/BottomSheet.tsx` (Radix)

**Purpose:** Mobile-only dialog. **Props:** `BottomSheetContent = { ariaLabel: string }`.

**Shape:** overlay `fixed inset-0 z-sheet-overlay md:hidden bg-black/70`; content `fixed bottom-0 z-sheet md:hidden terminal-card bg-bg-card border-t rounded-t-2xl max-h-[82svh]`, slide-from-bottom, `sr-only` title = ariaLabel.

**Used in:** `MobileNotificationsSheet` (admin + student) only.

### 2.6 `Badge` — default export
`src/shared/components/ui/Badge.tsx`

**Props:** `{ variant?: 'default'|'accent'|'success'|'warning'|'danger'|'info'; size?: 'sm'|'md' }`

**Shape:** `inline-flex items-center rounded-lg font-black uppercase tracking-widest border`. Variants: `default` `bg-bg-elevated text-text-muted border-border/40`; `accent` `bg-accent/10 text-accent border-accent/20`; others `bg-X/10 text-X border-X/20`. Sizes: `sm px-2 py-0.5 text-[9px]` · `md px-2.5 py-1 text-[10px]`.

**Used in:** DailyMissionCard, WeeklyOperationCard, admin IncidentsTab.

### 2.7 `PageLoader` / centralized loading — default + named exports
`src/shared/components/PageLoader.tsx`

**Named exports:** `PageLoadingProvider`, `usePageDataReady`, `PageRouteReady`, `PageReadySignal`, `DelayedPageLoader`. Default export: visual `PageLoader`.

**Usage:** `PageLoadingProvider` is mounted once under `BrowserRouter`; `Wrap`/router guards register route readiness with `PageRouteReady` and `usePageDataReady(...)`. Pages never render skeleton layouts. Independent operations may use their own small spinner/status indicator. See `docs/PAGE_LOADING_AND_SKELETON_REMOVAL.md`.

### 2.8 `Tooltip` / `TooltipProvider` — named exports
`src/shared/components/ui/Tooltip.tsx` (Radix)

**Props:** `{ content; children; side?; sideOffset?=6; delayDuration?=400; disabled?; className? }`

**Shape:** Provider at app root. Content `terminal-card z-tooltip px-2.5 py-1.5 rounded-lg bg-bg-card border-border/50 shadow-lg text-[11px] font-bold uppercase tracking-widest font-mono` + `Arrow fill-border`. Trigger wrapped in `<span class="inline-flex">` so disabled buttons work. `disabled` renders children bare.

**Used in:** admin UsersTab; Provider mounted in `src/app/main.tsx`.

### 2.9 Other `ui/` primitives

- **`FadeIn`** (default): `motion.div` opacity fade-in (mount-time), respects reduced motion. Props `{children, className?, duration?=0.3}`. Used on all student pages.
- **`ErrorState`** (default): `flex items-start gap-3 p-4 rounded-2xl border border-danger/30 bg-danger/5` with `Dobia` mascot (angry/confused) + title/message in `text-danger`. Props `{message, title?, icon?, className?, severity?, bare?}`. `bare` = centered mascot only. Used across admin + student + marketing.
- **`FilterTabs`** (default): `role="tablist" flex gap-2 flex-wrap`; buttons `min-h-[44px] rounded-xl font-black uppercase tracking-wider`; active `bg-accent text-on-accent`, idle `bg-bg-card border-border text-text-muted`. Props `{tabs, activeKey, onChange, size?, className?}`. Used in Leaderboard period filter.
- **`AuthImage`** (named): fetches auth-gated `/uploads/bootcamps/` blobs through axios (Bearer + 401 refresh), fallback for guests, flat neutral loading box. Props `extends ImgHTMLAttributes {src?, fallback?}`. Used in market/bootcamp imagery.
- **`StatCounter`** (default): count-up number. **DEAD — no usages.**
- **`DottedMapOverlay`** (default): `absolute inset-0 pointer-events-none` accent dotted world map. Props `{opacity?=.24, className?}`. Used in LandingLabs/Pillars/Services + ServiceDetailPage.
- **`SimpleHeading`** (default): **canonical dynamic section heading** — a huge `<h2>` (`font-black tracking-tight leading-[1.06]`, `compact text-3xl→5xl`, standard `text-4xl→7xl`) split into accent+primary spans, so a section heading fills/dominates its split-screen area instead of reading as a small strip. Props `{text, align?, compact?, accentWords?, accentPlacement?, accentText?, kicker?, description?, variant?, className?}`. `accentWords`/`accentPlacement` split by word count; `accentText` renders a verbatim accent phrase (for i18n two-key `title`+`titleAccent` pairs); `kicker` renders the uppercase eyebrow above; `description` renders muted mono text below (wrapped in a `space-y-4` block when kicker/description present). Now the standard for all split-screen section headings: used in `/cp` (all `compact`), ServicesPage, ServiceDetailPage, SimulationsPage, SimulationPage, and the landing sections (Market, Blogs, OpenSourceTools, Leaderboard, Team), plus TermsContentSection.
- **`BatchPagination`** (default): centered prev/next + dot pagination, `min-h-[44px] min-w-[44px]`, returns null if `totalPages<=1`. Used in BlogsPage, LeaderboardPage, MarketPage.

---

## 3. Dashboard primitives

Location: `src/shared/components/dashboard/`. `index.ts` adds surface namespaces and preserves the existing flat named exports.

| Surface | Barrel | Exports |
|---|---|---|
| `dashboard/root` | `dashboard/root/index.ts` | `StatCard`, `DataTable`, `SyncIndicator` |
| `dashboard/student` | `dashboard/student/index.ts` | `StatCard` |
| `dashboard/admin` | `dashboard/admin/index.ts` | `StatCard`, `DataTable`, `SyncIndicator` |

Import the smallest surface that fits; flat named exports remain supported. Shared strings live in `dashboard/useTranslation.ts`. There is no `dashboard/PageHeader` or `dashboard/EmptyState`: use `ui/PageHeader` and `ui/EmptyState`.

### 3.1 `StatCard` — default
`src/shared/components/dashboard/StatCard.tsx`

**Props:** `{ icon?; label; value; trend?: {direction:'up'|'down'|'flat'; value; label?}; accent?; layout?: 'stack'|'row'; onClick?; href?; ...HTMLAttributes }`.

**Shape:** flat `rounded-2xl border border-border-subtle bg-surface` card. Label uses `text-kicker`; value is mono and tabular, with `text-accent` when `accent`. Trend uses `TrendingUp`/`TrendingDown`/`Minus`. Interactive variants render `Button` with `min-h-[48px]`; links render an anchor through `Button`. No `loading` prop — page readiness uses the centralized `PageLoader`.

**Used in:** student DashboardPage (Rank / CP / Streak / Rooms), admin Overview/Security/Users/cp-analytics.

### 3.2 `DataTable` + `Column` — default + type
`src/shared/components/dashboard/DataTable.tsx`

**Props:** `{ data: T[]; columns: Column<T>[]; keyExtractor; searchable?; searchPlaceholder?; searchFilter?; pageSize?=25; emptyIcon?; emptyTitle?; emptyAction?; mobileCard?; minWidth?='min-w-[640px]' }`. `Column<T> = { key; header; render; sortable?; hideOnMobile?; className?; headerClassName? }`.

**Shape:** `Input` search; desktop `<table>` with `aria-sort` on sortable headers and accessible `Button` sort controls; rows use subtle border dividers; `Select` page size and `Button` pagination; `role="status"` result/page counts; `mobileCard` fallback; dashed empty state. Controls are `rounded-md` with `min-h-[48px]`. Initial loading uses `PageLoader`; refresh states use `role="status"`.

**Used in:** admin Overview/Security/Users/ZeroDayMarket.

### 3.3 `SyncIndicator` — default
`src/shared/components/dashboard/SyncIndicator.tsx`

**Props:** `{ lastSync: string | null; error?: string; onRetry? }`.

**Shape:** flat `rounded-md` status row with `role="status" aria-live="polite"`, `RefreshCw`, danger text on error, and a secondary `Button` retry. Used in AdminDashboardPage.

---

## 4. Learning primitives

Location: `src/shared/components/learning/` (barrel `index.ts`).

### 4.1 `LearningCard` + `DifficultyBadge` — default + named
`src/shared/components/learning/LearningCard.tsx`

**THE canonical learning/course/lab/product card.** Rule: every learning item (labs, courses, bootcamp phases, lessons, products, resources) MUST use this.

**Props (broad):**
```ts
{ id?; type?: 'lab'|'course'|'bootcamp'|'lesson'|'product'|'resource'; title; description?; to?; href?; external?; onClick?;
  difficulty?; badge?; badgeText?; accentColor?; cpReward?; duration?; lessonsCount?; modulesCount?; progress?;
  image?; imageAlt?; icon?; tags?; actionLabel?; actionIcon?; isActionDisabled?; isActionLoading?; onActionClick?;
  owned?; isFree?; price?; view?: 'grid'|'expanded'; className?; muted?; active? }
```

**GRID view (default):** `rounded-2xl border bg-bg-card card-accent p-4 md:p-5 h-full min-h-[220px] justify-between`; `aspect-[16/9]` cover with `Owned`/`Free` chips + `group-hover/card:scale-105`; difficulty/owned/free/tags header; title `text-sm→lg font-black group-hover:text-accent`; description `line-clamp-3 font-mono`; accent progress bar; footer `border-t` with metadata (CP/duration/lessons/modules/price) + action pill (`bg-accent text-on-accent` + arrow/spinner or `price` CTA).

**EXPANDED (list) view:** `p-4 md:p-5`, horizontal header grid, `line-clamp-2` description, progress bar, same footer. Polymorphic Link/a/button/div.

**`DifficultyBadge {difficulty}`:** `inline-flex px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border` + Star icon; classes `badge-beginner/-intermediate/-advanced` (fallback `badge-accent`).

**Used in:** CourseCard, LabCard, DashboardPage, labs LabCard, MyCoursesPage, RelatedContent.

### 4.2 `LearningNav`
`.../learning/LearningNav.tsx`

**Props:** `{ currentStep; totalSteps; isLastStep; isComplete?; completing?; onPrev?; onNext?; onComplete?; nextLabel?; nextLabelMobile?; completeLabel?; finishContent?; className?; leading? }`

**Shape:** prev/next/complete stepper row with `btn-secondary` (`min-h-[44px]`) / `btn-primary`, step counter `N / total`, `Loader2` spinner when `completing`, optional `finishContent`. **Used in:** BootcampRoomPage, CourseLessonPage.

### 4.3 `LearningToolbar`
`.../learning/LearningToolbar.tsx`

**Props:** `{ actions: {id; icon; label; onClick; active?; variant?}[]; className? }`

**Shape:** Desktop → fixed right sidebar `hidden lg:flex fixed right-6 z-rail` with `h-11 w-11` icon buttons (accent-active). Mobile → floating FAB `fixed right-4 bottom-20 z-nav` + expandable panel (AnimatePresence). Zero actions → null. **The fullscreen toggle lives here** (via `useRoomSession`), never inline. **Used in:** BootcampRoomPage, CourseLessonPage, LabPage.

### 4.4 `StepRenderer` / `StepNumberHeader`
- `StepRenderer` (default): wraps one step as `<section class="relative w-full border-t border-border/10 py-12 md:py-16">` composing `StepNumberHeader` + children + `afterContent` + optional `StepNotes` + footer. Props `{stepNumber, title, isActive?, isCompleted?, statusLabel?, badges?, backUrl?, backLabel?, onBack?, children, headerAction?, afterContent?, footer?, notesStorageKey?, className?}`. Used in StepCard, CourseLessonPage.
- `StepNumberHeader` (default): back link/button + step square `h-12 w-12 rounded-xl border font-mono text-lg font-black` — active `bg-accent text-on-accent`, completed `bg-accent-dim border-accent/20 text-accent` + `IconCheck`, else `bg-bg-elevated text-text-muted`; uppercase `tracking-[0.25em]` title + statusLabel.

### 4.5 `LearningAccordion`
`.../learning/LearningAccordion.tsx`

**Props:** `{ items: {id; title; subtitle?; description; difficulty?; meta?; body?; onStart?; startLabel?; locked?; cpCost?; onUnlock?}[]; className?; defaultOpen? }`

**Shape:** Desktop (md+) → horizontal expandable strip `rounded-xl border border-border/50 bg-bg-card` with numbered gutter (`01`), difficulty badge, lock icon, chevron, height animation; `StartButton`/`Unlock for N CP`. Mobile → stacked always-expanded `terminal-card` cards. **Used in:** all 5 lab pages.

### 4.6 `LabPage`
`.../learning/LabPage.tsx`

Generic lab page shell. **Props:** `{ title; accentWord; description?; villain?; activeScenario; listingContent; walkthroughContent; celebrationShow; celebrationTitle?; celebrationCp?; relatedContent?; noIndex? }`. **Shape:** SEO + LabCelebration + LearningToolbar(fullscreen when `activeScenario`) + `LearningWorkspaceShell` (listing) else `walkthroughContent` on `bg-bg-alt`. **Used in:** KillChain/Osint/Password/Privesc/SqlInjection labs.

### 4.7 `TerminalWrapper`
`.../learning/TerminalWrapper.tsx`

**Props:** `{ open; onOpenChange; context?; initialCommands?; mode?: 'modal'|'inline'|'raw'; title? }`. Wraps `TerminalShell`. `modal` → Radix dialog (`z-dialog/z-dialog-content`, fullscreen `inset-2`); `inline` → `<div class="wc-terminal">`; `raw` → bare shell. **Used in:** SimulationPage, Ide, AppShell, NetworksPage, TerminalToolPage.

### 4.8 `LearningFilterStrip`
`.../learning/LearningFilterStrip.tsx`

**Props:** `{ filters: {id; label; count?}[]; activeFilter: string; onFilterChange: (id) => void }`. `rounded-xl border border-border-subtle bg-surface p-1.5` chip strip; each chip `min-h-[44px]`, mobile spans half the strip (`flex-1 basis-[calc(50%-4px)]`, 2-up), `sm+` returns to natural-width `flex-1` stretching one row. Active chip `bg-accent text-on-accent`, `aria-pressed`. Returns null when no filters. **Used in:** catalogue + student discovery pages (MyCourses, BootcampCourse, Labs).

### 4.9 `LearningCatalogue`
`.../learning/LearningCatalogue.tsx`

**Props:** `{ items: (LearningCardProps & {key})[]; className?; gridClassName?; showFilter?=true; showSearch?=false; searchPlaceholder?; filterLabel?(id)=>string; renderItem?(item)=>ReactNode; emptyTitle?; emptyDescription? }`. Shared catalogue for public AND signed-in discovery: derives beginner/intermediate/advanced difficulty counts from items (first `-` segment), renders `LearningFilterStrip` + optional search input + filtered `role="status"` result count + responsive `LearningCard` grid (`mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3`), or an empty state card. `renderItem` lets owners inject signed-in state (e.g. completion-aware `LabCard`); progress/owned/price states pass through to `LearningCard` otherwise. **Used in:** public CoursesPage, public LabsPage, signed-in LabsPage. **Boundary:** `MyCoursesPage` stays bespoke — its filter tabs are enrollment-state (All/In Progress/Completed), it renders a locked-courses grid + purchase modal + ScrollReveal, and thus is an entitlement workspace, not a discovery catalogue.

### 4.10 `LearningDetailShell`
`.../learning/LearningDetailShell.tsx`

**Props:** `{ backTo; backLabel; kicker; title; description?; metadata?; actions?; children; relatedTitle?; related? }`. Detail-page scaffold: ghost back link + `PageHeader` (kicker/title/description/metadata/actions) + children; optional `related` renders a titled `type-h2` tail section with `grid gap-4 md:grid-cols-2 lg:grid-cols-4`. **Used in:** removed with the per-phase public routes.

---

## 5. Collections & carousels

### 5.1 `CardCollection` + `ViewToggle` — `card-collection/`
- `CardCollection` (default): grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6` or expanded `flex flex-col gap-3 md:gap-4`; each item in `motion.div layout`. Props `{items, renderItem, keyOf, view, className?, gridClassName?, expandedClassName?}`. Used in BlogsPage, MarketPage.
- `ViewToggle` (default): `role="group" inline-flex rounded-xl border border-border/50 bg-bg-card p-1` with `LayoutGrid`/`Rows3` icon buttons `w-7 h-7 rounded-lg`, active `bg-accent text-on-accent`. Props `{value:'grid'|'expanded', onChange, className?, label?}`.

### 5.2 `Carousel` — `carousel/`
`src/shared/components/carousel/Carousel.tsx`

**Props:** `{ slides: T[] (T extends {id:string}); renderCard; className?; autoPlayInterval?=5000; showArrows? }`.

**Shape:** auto-advancing deck via `useAutoPlay` (off on reduced-motion/single slide), `useSwipeNav`, ArrowLeft/Right keyboard, `AnimatePresence mode="wait"` directional x-slide ease `[0.25,0.46,0.45,0.94]` .4s; container `overflow-hidden rounded-2xl border bg-accent-dim`; floating round arrows `w-9 h-9 rounded-full border bg-bg-card`. Returns null on empty. **Used in:** CyberCoinPage (STARTER_COURSES deck).

### 5.3 `DragMarquee` — `carousel/` (not in barrel)
`src/shared/components/carousel/DragMarquee.tsx`

**Props:** `{ children; speed?=26; reverse?; className?; trackClassName? }`. Infinite rAF marquee, content doubled (`aria-hidden`/`inert`), pointer-drag with fling, pauses offscreen/tab-hidden, reduced-motion → static `overflow-x-auto no-scrollbar`. **Used in:** LandingCourses, LandingLabs, LandingOpenSourceTools, LandingSimulations, LandingTeam, CyberCoinPage.

---

## 6. Overlay / popup components

All popups coordinate through `usePopupManager` (priority queue; lower number = shown first). Priorities: onboarding `0` · consent-banner `1` · onboarding-tour `2` · community `3` · install `5`. Popups release their slot when they can't show.

| Component | File | Priority | Behavior / looks |
|---|---|---|---|
| `StudentOnboardingModal` | `features/student/components/StudentOnboardingModal.tsx` | `0` | 4-step Radix Dialog guiding to bootcamp; server-state authoritative; on dismiss triggers tour. |
| `StudentTour` (spotlight) | `features/student/components/StudentTour.tsx` | `2` | Post-onboarding guided tour; see §13.1. |
| `ConsentBanner` | `shared/components/ConsentBanner.tsx` | `1` | cookie consent popup. |
| `CommunityPopup` | `shared/components/CommunityPopup.tsx` | `3` | Compact WhatsApp CTA (`sm:w-[360px]`, no image panel); appears once the visitor scrolls 60% of the page or dwells 45s; public only; dismissed permanently via `qyvora_community_dismissed`/`qyvora_community_joined`. |
| `InstallBanner` | `shared/components/layout/InstallBanner.tsx` | `5` | PWA install prompt (iOS shows share-sheet instructions); hosted by `PwaStatus`. |
| `PwaStatus` | `shared/components/layout/PwaStatus.tsx` | — | Single fixed column (`z-pwa`) hosting the PWA notices: update-ready card, `// OFFLINE` strip and `InstallBanner`. Mounted in `PublicShell` + `AppShell`. |
| `CelebrationModal` | `shared/components/CelebrationModal.tsx` | — | reward celebration dialog (CP/badge/CTA). Wrapped by `LabCelebration`. |
| `ErrorBoundary` | `shared/components/ErrorBoundary.tsx` | — | Dobia mascot + Try Again / Refresh / Dashboard. |
| `ScrollToTop` | `shared/components/ScrollToTop.tsx` | — | route-change scroll; floating `ArrowUp` button removed. |
| `PageLoader` | `shared/components/PageLoader.tsx` | — | full-screen `z-loader`, 180ms delay via `DelayedPageLoader`. |
| `Toast` | `core/contexts/ToastContext` | `z-toast` | global toasts. |

---

## 7. Layout & shell components

Location: `src/shared/components/layout/`.

### 7.1 `PublicNavigation` — default (`React.memo`)
`src/shared/components/layout/PublicNavigation.tsx`

Public navigation. `fixed inset-x-0 top-0 z-nav h-[80px]`; inner `w-full px-3 md:px-4 lg:px-6 flex justify-between`; logo/actions `z-nav-overlay`; mobile drawer `z-sheet-overlay` (scroll-locked, Escape closes, focus moves into panel); five flat links (Learn, Tools, Research, Services, About) — no borders on links; one contextual CTA + `LanguageSwitcher`. Skip link `#main-content`.

### 7.2 `PublicFooter` — default
`src/shared/components/layout/PublicFooter.tsx`

Outer `px-3 py-10 md:px-4 md:py-20 lg:px-6` (no max-width), 4-col grid (Learning/Platform/Community/Company), social links from `socialLinks.ts`, logo + `LanguageSwitcher`. Last snap area on landing pages.

### 7.3 `AuthFormLayout` — default
`src/shared/components/layout/AuthFormLayout.tsx`

Auth page shell: 2-col grid, `max-w-lg` form, globe pinned bottom-right.

### 7.4 Hero / section primitives (shared)
- **`HeroBlock`** (`features/marketing/components/landing/blocks/HeroBlock.tsx`): landing hero — `min-h-dvh`, single column `justify-center`, kicker + `type-display` title with accent `block` span, primary + ghost CTA. Backed by the generated background art (`hero-desktop`/`hero-mobile.webp`, `object-cover`, no scrim) with the root pinned `data-theme-persist="dark"`. No canvas, no globe, no marquee.
- **`PageHeader`** (`shared/components/ui/PageHeader.tsx`): shared page/section title primitive (title + back/nav + CTAs), replaced the former `StudentHeroSection`/`PublicHeroSection`. There is no `dashboard/PageHeader`.
- **`ScrollReveal`** (default, canonical reveal): `useInView({once:true, amount:0.1})`, `scale:0.95`, skips on reduced-motion/mobile. Props `{direction, delay, amount, scale, staggerChildren}`.
- **`SEO`** (default): head meta/title/og per page.
- **`RelatedContent` / `RelatedContentSection`** (default): related-item list/grid (snap variant), built from data, uses LearningCard-style cards. The mixed cross-type block ("Continue This Topic") was removed from the bootcamp room walkthrough — rooms no longer surface it; it survives on lab landing/listing views only.
- **`CodeBlock`** (default): code display. Languages `go|sh|text`; syntax palette (keywords `#c678dd`, strings `#e5c07b`, numbers `#d19a66`, types `#56b6c2`, builtins `#61afef`, commands `text-accent`); container `wc-code overflow-hidden rounded-xl border border-border/30 bg-bg`; copy button.
- **`Dobia`** (default): mascot with expressions (`angry`, `confused`) + sizes.
- **`Identicon`** (default): jdenticon SVG avatar (`aspect-square overflow-hidden bg-black`; caller owns border, e.g. `rounded-xl border-2 border-accent`).
- **`LanguageSwitcher`** (default): i18n dropdown grouped by African region; sets `document.documentElement.lang/dir`.
- **`ShareProfile`**, **`HandleSuggestions`**, **`PreferencesApplier`**, **`AdaptiveMode`**, **`CourseIconBackground`**, **`ToolDocumentationSection`** — shared helpers/components (see §10 for the decorative ones).

---

## 8. Profile components

Location: `src/shared/components/profile/`. Used in `PublicProfilePage` + student `ProfilePage`.

Two are **frozen — never modify**: `ProfileMetricsStrip`, `ProfileIdentityBlock`.

| Component | Exports | Looks | Notes |
|---|---|---|---|
| `ModuleHeader` | default | standard section header: `px-5 py-4 border-b border-border/50`; icon `w-8 h-8 rounded-lg` (`bg-accent/10` default); title `text-xs font-black uppercase tracking-widest text-text-muted`; trailing slot. Props `{icon, iconClassName?, title, trailing?}`. | used inside all profile cards |
| `ProfileMetricsStrip` | default | `grid grid-cols-2 sm:3 lg:6 overflow-hidden rounded-2xl border border-border/50 bg-bg-card`; cells `min-h-18 border-b border-r border-border/20 px-4 py-4`; icon + `font-mono text-xl font-black tabular-nums` value. Props `{metrics}`. | FROZEN |
| `ProfileIdentityBlock` | default | 2-col: square `Identicon` (`aspect-square rounded-2xl border-2 border-accent bg-black`) + info card (`rounded-2xl border-border/50 bg-bg-card` with `h-1 bg-accent` bar); name + `@handle` + rank; bio `line-clamp-2`; meta; social buttons; XP bar (animated accent fill); actions + share. | FROZEN |
| `CoursesModule` / `LabsModule` / `TrophyCabinet` / `AchievementsSection` | default | each = `ModuleHeader` + grid of SVG-logo tiles (`rounded-xl border border-border/50 bg-bg-card p-4 hover:scale-[1.02]`) with rarity styles; uses SVG logos (HpbAvatar/BootcampBadge/CpLogo/CourseBadge/XO...) NOT lucide (per rules). | |
| `ActivityTimeline` | default | `rounded-2xl border bg-bg-card`; vertical line `left-[15px] w-px bg-border/30`; icon dots or SVG logos per event; relative timestamps; staggered motion. | |
| `ContributionCalendar` | default | GitHub-style SVG heatmap `52×7`, cells tinted `bg-accent/5→bg-accent`, today `stroke-accent`, tooltips, legend. Props `{activityDates, totalDays?=365}`. | |
| `AchievementCard` | types/constants only | file holds `Achievement` type + `RARITY_STYLES`, `TYPE_ICONS`, `TYPE_COLORS` (no component). | imported by AchievementsSection |

---

## 9. Leaderboard components

Location: `src/shared/components/leaderboard/` (barrel `index.ts`).

- **`LeaderboardRow`** (default): `<Link to={/@handle}>`, grid `grid-cols-[36px_1fr] md:[48px_1fr_140px_100px_80px]`; rank `Medal` with `TOP_THREE_COLORS` (top-3) or number; operator block = `Identicon` + handle + `BootcampBadge` + "You" chip; desktop rank badge / CP / streak; current-user row `border-accent/40 bg-accent-dim/10`.
- **`PodiumCard`** (default): vertical podium card `rounded-2xl border + glow + bg-bg-card p-6 md:p-8 h-full`; rank medal/crown; `Identicon`; handle + badge; org; CP. **⚠ Uses some raw color chips (text-gray-300, text-amber-600) — audit debt.**
- **`RankBadge`** (default): `<span class="text-[10px] font-black uppercase tracking-widest {RANK_COLORS[label]}">`. Used internally by LeaderboardRow.
- **`useLeaderboard`** (data hook): returns `{entries, loading, loadingMore, error, total, hasMore, fetchLeaderboard, loadMore, ...}`; fetches `/public/leaderboard`.

---

## 10. Brand / badge / decorative components

- **`Logo` / `QyvoraLogotype` / `QyvoraMark`** — `shared/components/brand/`: site logo/wordmark/mark. `Logo` has `size` ("xl" etc.) + `variant` ("mark") props.
- **`CpLogo`** — `shared/components/CpLogo.tsx`: CyberPoints coin SVG glyph. Used in CP badges, stat icons, market pricing, profile.
- **`ChainLogo`**, **`HpbAvatar`** (bootcamp phase avatar), **`BootcampBadge`** (completion badge `.webp` when completed), **`LabBadge`**, **`CourseBadge`** (category ring colors), **`StreakIcon`** (`getStreakLevel(days)`), **`AthenaBoxes`** (animated accent glyph), **`HpbAvatar`** sub-avatars (`AdyeiwaaAvatar`, `AwariAvatar`, `MawusiAvatar`, `NiiAvatar`, `TeteAvatar`).

**Course / lab icon map:** `src/shared/components/icons/course-icons/` (`BurpSuite101Icon`, `LinuxTerminal101Icon`, …, barrel `index.ts`), referenced via `COURSE_ICON_MAP`.

---

## 11. Marketing landing sections

Location: `src/features/marketing/components/landing/blocks/`. Each is a self-contained section composition, ordered in `src/features/marketing/pages/LandingPage/index.tsx`.

| Block | File | Purpose / composition |
|---|---|---|
| `HeroBlock` | `HeroBlock.tsx` | landing hero: `min-h-dvh`, single column, kicker + `type-display` title (accent span) + primary/ghost CTA. Generated background art (desktop/mobile scenes, no scrim), root pinned `data-theme-persist="dark"`. No canvas, no globe, no marquee. |
| `PathBlock` | `PathBlock.tsx` | learning path presentation. |
| `ProofBlock` | `ProofBlock.tsx` | proof / stats statement. |
| `FeaturedLearningBlock` | `FeaturedLearningBlock.tsx` | featured courses/labs; squad-patrol band art behind the grid, root pinned `data-theme-persist="dark"`. |
| `ToolsResearchBlock` | `ToolsResearchBlock.tsx` | open-source tools + research. |
| `FinalCtaBlock` | `FinalCtaBlock.tsx` | closing CTA card; Dobia sign-off background art (replaced the dotted-map overlay), card pinned `data-theme-persist="dark"`. |

Shared landing helpers/types live in `landing/helpers.ts` + `landing/types.ts`.

Composition primitives also in `src/features/marketing/components/`: `LabsCarousel`, `ContactModal`, `ServiceRequestModal`, `ToolInstallModal` (exports `openToolInstall`), and tool-page chemistry (`ToolSourceSection`, `ToolSectionHeader` with `text-kicker` + `text-3xl md:text-5xl lg:text-7xl font-black` title, `ToolModulesSection`).

---

## 12. Full pages & page-level composite components

### Public pages (`src/features/marketing/pages/`)
- **`LandingPage`** (`.../LandingPage/index.tsx`): composes all landing sections.
- **`MarketPage`**: hero + `ProductCard` grid (`CourseCollection` wrapper). `/zero-day-market`.
- **`CyberCoinPage`**: CP economy explainer. `/cp`.
- **`HpbPage`**: the single public bootcamp page — phase summary cards + `Rooms by phase` disclosure. `/hpb`.
- **`LearnPage`**: public learning hub with tabbed panels; `?tab=courses|labs|bootcamp|simulations|cp`. `/learn`.
- **`SimulationsPage` / `SimulationPage`**: simulation catalogue and detail. `/simulations`, `/simulations/:slug`.
  Both render from `features/marketing/data/simulationsData.ts` (single source of truth).
- **`TeamPage` / `ServicesPage` / `ServiceDetailPage` / `BasicPentestPage` / `EmployeeBootcampPage` / `StandardPentestPage`**: team + services.
- **`SimulationsPage` / `SimulationPage`**: sim demos (`/simulations/terminal|ide|network-visualizer`).
- **Open-source tool pages**: `AnansiPage`, `Toha3eePage`, `ShakaPage`, `NzingaPage`, `JabariPage`, `AksumPage` — composed from `ToolDoc*` + `Tool*Section` with data from `anansiData.ts` etc.
- **`PublicProfilePage`**: profile → `ProfileIdentityBlock` + `ProfileMetricsStrip` + modules + `ActivityTimeline` + `ContributionCalendar`.
- **`BlogsPage`** + `BlogPostPage` (+ 8 blog content components): blog listing (grid/expanded + `CardCollection`) and post rendering with blog-styled headings.
- **Pub cards:** `CourseCard`, `LabCard`, `ProductCard`, `BlogCard`, `RoomSection` (in `.../public/cards/`).

### Card wrapping (marketing)
- `CourseCard`: wraps `LearningCard` `type="course"` + `CourseBadge`, duration `${min}min`, `cpReward={cpCost}`, action "Start Course".
- `LabCard`: wraps `LearningCard` `type="lab"`, `to={lab.route}`.
- `ProductCard`: market product; `AuthImage` cover, `CpLogo` price, "Intelligence Asset" tag; grid/expanded; logged-in vs login CTA.
- `BlogCard`: link card with tags/author/readTime, `Read ›` CTA.

---

## 13. Student experience components

Location: `src/features/student/`. Shell = `AppShell` (clearance `pt-20 md:pt-24`, desktop rail `lg:pl-[264px]`), `StudentTopbar` (fixed, transparent, no scroll-hide; navigation lives in the sidebar rail + mobile bottom nav — no topbar back button, even on learning pages), `StudentNavPanel`.

### 13.1 `StudentTour` + `SpotlightTour` (the onboarding/tour pair)
- **`StudentTour`** (`features/student/components/StudentTour.tsx`): post-onboarding guided tour. Steps: welcome → nav → learning → cp → profile → done, each resolved via `[data-tour-id]` selectors on the live DOM. Auto-triggers via `usePopupManager('onboarding-tour', 2)` or the "Take a Tour" replay button (`qyvora:start-tutorial`). Completing calls `POST /profile/onboarding/complete` only for fresh users. `getTarget` maps responsive selectors (prefers on-screen elements among `tour-cp-desktop|tour-cp-dashboard|tour-cp-mobile`, etc.).
- **`SpotlightTour`** (`shared/components/tour/SpotlightTour.tsx`): the engine. Renders via portal to body at `z-tour`. Highlights target with `border-2 border-accent rounded-2xl` + mask `boxShadow 0 0 0 9999px rgba(0,0,0,.72)` + accent glow; tour card `bg-bg-card border border-border/50 rounded-2xl p-5 shadow-2xl`, desktop auto-placed around target (with arrow), mobile bottom sheet with grab handle; Skip/Back/Next/Finish; Escape closes; fixed-element targets scroll to top; re-measures on scroll/resize; reduced-motion respected. No target → full `bg-black/70` dim overlay. Props `{open, steps, onClose, getTarget?, labels?, zIndex?=600}`.

### 13.2 Onboarding modal
`StudentOnboardingModal` — 4-step Radix Dialog (Welcome → First Mission → Why Start Here → Register for Bootcamp); `usePopupManager('onboarding', 0)`; server-state authoritative (`onboardingCompletedAt`/`onboardingSkippedAt`); completion navigates to bootcamp.

### 13.3 Student dashboard (`features/student/components/dashboard/`)
`DashboardHero` (mission-control hero), `DailyMissionCard`, `WeeklyOperationCard`, `WeekActivity`, `ActiveDeployments`, `CpEarnHint`, `ProgressionPanel`, `SkillMatrix` (+`SkillRadarChart`, `SkillStats`). Dashboard page composes: welcome hero (`data-tour-id="tour-hero"`) → nav `SectionButton`s (incl. `tour-learning` bootcamps button + replay) → stats `StatCard` row (incl. CP `tour-cp-dashboard`) → skill matrix → section content (conditional).

### 13.4 Bootcamp room & course (`features/student/components/bootcamp-*`, `learning`)
- **bootcamp-course/**: `PhaseHeroSection`, `PhaseSection`, `RoomCard` (supports canvas doodle annotation → localStorage `card_doodle_*`).
- **bootcamp-room/**: `RoomSidebar`, `StepCard` (keyboard nav Arrow/Enter/Space), `StepJumpMenu`, `StepImage`, `CopyButton`, `ImageLightbox` (portal + scroll-lock, wheel zoom 1–5x, drag pan), `QuizModal`, `QuizGateModal`, `ReportIssueModal` (`POST /student/report-issue`, type `bootcamp_room`), `RoomCompletionCelebration`. Room framing (header title/stats/progress) uses the shared `LearningWorkspaceShell` from `BootcampRoomPage`.
- **learning/**: `LearningFilterStrip` (shared — difficulty/count chip strip), `LearningCatalogue` (shared — filter strip + count + responsive `LearningCard` grid + empty state), `LearningDetailShell` (shared — back link + `PageHeader` + children + optional related section).

### 13.5 Simulations (`features/student/components/simulations/`)
- **`SimulationContext`** exports 4 nested contexts: `SimulationProvider`, `useSimulation`, `useDiscovery` (persists `qyvora_discovered_ips`, listens `qyvora:ip-discovered`), `useNetworkProfile`, `useBrowserSim`.
- **`SimulationPanel`** `{simulations:[{type,content,breakout?}], defaultHeight?}`: tabbed panel, expandable `fixed inset-4 z-dialog`.
- Individual simulators (named): `BrowserSimulation`, `HttpInspector`, `EmailClient`, `PacketViewer`, `FileExplorer`, `LogViewer`, `SqlConsole`, `ApiExplorer`, `PasswordCracker`, `NetworkTopology`, `OsintDashboard`, `TimelineInvestigation`, `ProgressiveHints`. Data: `networkProfiles.ts`, `labSimulationContent.tsx`.

### 13.6 Tools (`features/student/components/tools/`)
- **`SimulatedTerminal`**: `TerminalShell` (named, export `clearTerminalStorage`), engine (`state`, `streaming`, `commands`), contexts (`bootcampContent`, `courseContent`, `labContent`), KALI palette consts (`#0c0c0c`, `#06B66F`); Tab completion, Ctrl+U/E/K/A/W/R, history, streaming, persistence `qyvora_terminal_lines`/`qyvora_terminal_state`, dispatches `qyvora:ip-discovered`.
- **`Ide`**: VS Code-style editor sim (`IdeBlock`, hex syntax colors).
- **`NetworkBuilder`** + **`network/`**: full network topology builder (`DeviceNode`, `NetworkEdge`, `packetEngine`, `trafficEngine`, `topologyStore`, `useSmartConnection`, `useTrafficSimulation`, `ContextMenu`, `DeviceLeds`, `DeviceHoverCard`, `ConnectionMediumModal`).
- **`ToolChooserModal`**: "Open in Panel" vs "Open Fullscreen".

---

## 14. Component matrix (who uses what)

| Area | Primary components used |
|---|---|
| **Student dashboard** | `StatCard`, `SectionButton` (local), `DashboardHero`, `DailyMissionCard`, `WeeklyOperationCard`, `WeekActivity`, `ActiveDeployments`, `CpEarnHint`, `ProgressionPanel`, `SkillMatrix`, `LearningCard`, `FadeIn`, `ErrorState`, `StudentOnboardingModal`, `StudentTour` |
| **Admin** | `StatCard`, `DataTable`, `PageLoader`, `ErrorState`, `Badge`, `Tooltip`, `Dialog`/`ConfirmDialog`, `SyncIndicator`, `AuthImage`, `BottomSheet` |
| **Marketing landing** | `ScrollReveal`, `Carousel`, `DragMarquee`, `LearningCard`/`CourseCard`/`LabCard`, `FilterTabs`, `LeaderboardRow`, `ErrorState`, `PageLoader` |
| **Public collections** | `CardCollection`, `ViewToggle`, `BatchPagination`, `Carousel`, `LearningCard` wrappers |
| **Courses/labs/bootcamp learning** | `LearningToolbar`, `LearningNav`, `StepRenderer`, `StepNumberHeader`, `LearningAccordion`, `LabPage`, `TerminalWrapper`, `LearningCard`, `LearningCatalogue`, `LearningFilterStrip`, `LearningDetailShell` |
| **Student profile** | `ProfileIdentityBlock`, `ProfileMetricsStrip`, `ModuleHeader`, `CoursesModule`, `LabsModule`, `TrophyCabinet`, `AchievementsSection`, `ActivityTimeline`, `ContributionCalendar` |
| **Public profile** | same profile set + `ShareProfile` |
| **Auth** | `AuthFormLayout`, `Input`, `Button`, `PasswordInput`, `AuthHero`, `AuthImage` |
| **Leaderboard** | `LeaderboardRow`, `PodiumCard`, `RankBadge`, `FilterTabs`, `BatchPagination`, `useLeaderboard` |

---

## 15. Dead / unused components to avoid

These exist but have **no active usage** — don't build on them, and prefer the canonical alternatives:

| Component | Status | Prefer instead |
|---|---|---|
| `CardBase` / `CardMedia` / `CardStat` | exported, unused outside `Card.tsx` | `LearningCard` |
| `StatCounter` | exported, zero usages | `useCountUp` directly or `StatCard` |
| `RankBadge` | only used internally by `LeaderboardRow` | — |
| `DragMarquee` | **not** re-exported from `carousel/index.ts` barrel (inconsistent) | import from its file |

**Audit debt to eventually fix:** `PodiumCard`, `AchievementCard`/`AchievementsSection`, `ActivityTimeline` use some raw Tailwind color names (`text-gray-300`, `text-amber-600`, `text-purple-400`); these should move to semantic tokens per the ESLint `qyvora-local/no-status-palette` + `no-arbitrary-color` rules. Also the `wc-*` widths in this doc come from live `index.css` (authoritative); some older docs list different values.

---

## How to use this document

1. **Choose a component** – find it in the Table of Contents or the matrix (§14). Read its section for the exact class string + props.
2. **Reuse, don't reinvent** – if a primitive exists (`Button`, `Input`, `Dialog`, `BottomSheet`, `Badge`, `LearningCard`, `ScrollReveal`, `Carousel`) use it, and use the centralized `PageLoader` for page initialization. The AGENTS.md rules forbid introducing new patterns.
3. **Match the visual language** – cards `rounded-2xl`, buttons `btn-*`, accent-only green `#06B66F`, `font-black uppercase tracking` micro-labels, `min-h` touch targets, token utilities only.
4. **Mirror existing implementations** – when unsure, open the file this doc points to and copy its structure.
