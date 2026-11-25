# Component Catalog

This is the approved list of shared primitives. Search this list and `src/shared/components` before creating a new component. Extend an existing primitive instead of adding a local duplicate.

State variants are mandatory unless the component is display-only.

## UI primitives (`src/shared/components/ui/`)

| Component | Path | Purpose | Required state variants |
|---|---|---|---|
| `Button` | `ui/Button.tsx` | Primary action control. | primary, secondary, ghost, danger-outline, danger-solid, disabled, loading, small/large, icon-only (with label) |
| `IconButton` | `ui/IconButton.tsx` | Square action control for dense toolbars. | default, active, disabled, danger, with accessible name |
| `TextLink` | `ui/TextLink.tsx` | Inline navigation link. | default, muted, external, disabled |
| `Input` | `ui/Input.tsx` | Single-line text control. | default, focus, error, disabled, with icon, with adornment |
| `Select` | `ui/Select.tsx` | Native select control. | default, focus, error, disabled |
| `Textarea` | `ui/Textarea.tsx` | Multi-line text control. | default, focus, error, disabled |
| `Checkbox` | `ui/Checkbox.tsx` | Boolean choice control. | unchecked, checked, indeterminate, disabled, error |
| `Switch` | `ui/Switch.tsx` | Compact boolean control. | unchecked, checked, disabled |
| `Toggle` | `ui/Toggle.tsx` | Labelled boolean with description. | unchecked, checked, disabled |
| `Field` / `FieldGrid` | `ui/Field.tsx` | Label, hint, error and field grid wrapper. | default, required, hint, error, disabled |
| `FormField` | `ui/FormField.tsx` | Legacy field wrapper for existing forms. | default, error |
| `OptionTile` | `ui/OptionTile.tsx` | Larger radio-style choice. | unselected, selected, disabled, with description |
| `Badge` | `ui/Badge.tsx` | Compact status or category marker. | default, accent, success, warning, danger, pill |
| `Avatar` | `ui/Avatar.tsx` | User identity image or identicon. | sizes 24/32/40/48/64, fallback, online |
| `Breadcrumb` | `ui/Breadcrumb.tsx` | Location trail. | default, current, ellipsis |
| `CardBase`, `Card`, `CardStat` | `ui/Card.tsx` | Surface containers and stat card. | default, nested, raised, selected, tone feature/hero/strip/header |
| `SectionCard` | `ui/SectionCard.tsx` | Titled card section with optional action. | default, loading, empty, with icon/action |
| `StatStrip` | `ui/StatStrip.tsx` | Row of labeled metrics. | default, accent cell, loading |
| `StatCounter` | `ui/StatCounter.tsx` | Animated number display. | default,Reduced-motion |
| `Progress` | `ui/Progress.tsx` | Linear progress indicator. | bar, strip, with label/value, complete |
| `EmptyState` | `ui/EmptyState.tsx` | No-data placeholder. | default, with action, compact |
| `ErrorState` | `ui/ErrorState.tsx` | Failure placeholder. | default, retry, inline |
| `InlineAlert` | `ui/InlineAlert.tsx` | In-page notice. | info, success, warning, danger, dismissible |
| `StatusIndicator` | `ui/StatusIndicator.tsx` | Dot and label status. | online, offline, pending, error |
| `RuleHeading` | `ui/RuleHeading.tsx` | Section heading with rule and optional action. | default, with action |
| `SectionHeader` | `ui/SectionHeader.tsx` | Standard page-section heading. | default, with action |
| `PageHeader` | `ui/PageHeader.tsx` | Page title block. | default, with actions |
| `SimpleHeading` | `ui/SimpleHeading.tsx` | Compact heading without extra chrome. | levels 1-4 |
| `UnderlineTabs` | `ui/UnderlineTabs.tsx` | Underline tab navigation. | default, selected, count, disabled |
| `SegmentedTabs` | `ui/SegmentedTabs.tsx` | Segmented tab navigation. | default, selected, disabled |
| `FilterTabs` | `ui/FilterTabs.tsx` | Filter tab strip. | default, selected, count |
| `Menu`, `MenuItem`, `MenuLabel`, `MenuSeparator` | `ui/Menu.tsx` | Account and action menus. | default, open, item icon, danger item, disabled item |
| `Dialog`, `DialogContent`, `DialogTrigger`, `DialogClose` | `ui/Dialog.tsx` | Desktop overlay. | open, closed, title, description, async-close pending |
| `ConfirmDialog` | `ui/Dialog.tsx` | Destructive confirmation. | default, pending, disabled |
| `BottomSheet`, `BottomSheetContent`, `BottomSheetClose` | `ui/BottomSheet.tsx` | Mobile overlay. | open, closed, title, description, scrollable |
| `Tooltip`, `TooltipProvider` | `ui/Tooltip.tsx` | Hover/focus hint. | default, open, placement |
| `FadeIn` | `ui/FadeIn.tsx` | Motion wrapper. | visible, reduced-motion |
| `BatchPagination` | `ui/BatchPagination.tsx` | Table pagination. | first, middle, last, disabled |
| `DottedMapOverlay` | `ui/DottedMapOverlay.tsx` | Decorative map overlay. | default, reduced-motion |
| `AuthImage` | `ui/AuthImage.tsx` | Auth illustration frame. | desktop, mobile |
| `PwaInstallButton` | `ui/PwaInstallButton.tsx` | PWA install action. | installable, installed, unsupported, iOS instructions |

## Layout (`src/shared/components/layout/`)

| Component | Path | Purpose | Required state variants |
|---|---|---|---|
| `SiteTopbar` | `layout/SiteTopbar.tsx` | Shared public/app topbar. | default, scrolled, menu-open |
| `PublicNavigation`, `StudentDesktopTopbar` | `layout/PublicNavigation.tsx` | Thin topbar wrappers. | default, active item |
| `MobileMenu` | `layout/MobileMenu.tsx` | Hamburger drawer. | open, closed, active item |
| `AvatarMenu` | `layout/AvatarMenu.tsx` | Signed-in account menu. | default, open, menu items |
| `NavDropdown` | `layout/NavDropdown.tsx` | Topbar group menu. | closed, open |
| `PublicFooter` | `layout/PublicFooter.tsx` | Public footer. | default, mobile |
| `PwaStatus` | `layout/PwaStatus.tsx` | Single PWA notice column. | update-ready, offline, install banner |
| `AuthFormLayout` | `layout/AuthFormLayout.tsx` | Two-column auth shell. | desktop, mobile |
| `PageBody` | `layout/PageBody.tsx` | Main content wrapper. | default, with sidebar |
| `PublicContainer` | `layout/PublicContainer.tsx` | Legacy public wrapper; do not use in new pages. | default |
| `TwoColumn` | `layout/TwoColumn.tsx` | Profile-style split layout. | profile, default, stacked |

## Learning and content (`src/shared/components/`)

| Component | Path | Purpose | Required state variants |
|---|---|---|---|
| `LearningCard` | `learning/LearningCard.tsx` | Canonical lab/course/lesson card. | default, selected, complete, locked, loading |
| `LearningTaskAccordion` | `learning/LearningTaskAccordion.tsx` | Continuous step accordion. | collapsed, expanded, complete, locked |
| `LearningAccordion` | `learning/LearningAccordion.tsx` | Legacy accordion; use `LearningTaskAccordion` in new pages. | collapsed, expanded |
| `CodeBlock` | `CodeBlock.tsx` | Shared code block. | light, dark, copyable, collapsed |
| `CodeBlockRenderer` | `courses/markdown/CodeBlockRenderer.tsx` | Markdown code renderer. | code, shell, terminal, inline |
| `InlineCode` | `courses/markdown/InlineCode.tsx` | Shared inline code text. | default, light |
| `Heading`, `SubHeading` | `courses/markdown/typography.tsx` | Canonical blog/walkthrough headings. | h2, h3, h4 |
| `OutputBlock` | `blog/OutputBlock.tsx` | Terminal output display. | default, scrollable |
| `Terminal` | `blog/Terminal.tsx` | Terminal surface. | default, command, output |
| `Diagram` | `diagrams/Diagram.tsx` | Shared diagram renderer. | default, loading, error |
| `StatCard` | `dashboard/StatCard.tsx` | Admin/stat dashboard card. | default, loading, trend |
| `DataTable` | `dashboard/DataTable.tsx` | Table with sorting and actions. | default, loading, empty, error, selected |
| `NotificationList` | `notifications/NotificationList.tsx` | Notification feed. | default, unread, empty |
| `PageLoader` | `PageLoader.tsx` | Centralized page loader. | visible, hidden |
| `SEO` | `SEO.tsx` | Page head metadata. | default, noindex |
| `ScrollReveal` | `ScrollReveal.tsx` | Approved reveal wrapper. | visible, reduced-motion |

## Messaging and overlays (`src/shared/components/`)

| Component | Path | Purpose | Required state variants |
|---|---|---|---|
| `ConsentBanner` | `ConsentBanner.tsx` | Cookie consent surface. | hidden, visible, preferences |
| `CommunityPopup` | `CommunityPopup.tsx` | Community invitation. | hidden, visible, dismissed |
| `CelebrationModal` | `CelebrationModal.tsx` | Achievement celebration. | hidden, visible |
| `ShareProfile` | `ShareProfile.tsx` | Profile share actions. | closed, open, copied |
| `HandleSuggestions` | `HandleSuggestions.tsx` | Username suggestions. | default, loading, empty |
| `SpotlightTour` | `tour/SpotlightTour.tsx` | Guided tour overlay. | open, closed, reduced-motion |
| `ToastContext` | `src/core/contexts/ToastContext.tsx` | Transient feedback. | success, error, info, warning |

## Profile and brand

| Component | Path | Purpose | Required state variants |
|---|---|---|---|
| `ProfileAvatar` | `profile/ProfileAvatar.tsx` | Profile identity image. | default, fallback, editable |
| `ProfileIdentityBlock` | `profile/ProfileIdentityBlock.tsx` | Editable profile identity card. | view, editing, saving |
| `ProfileMetricsStrip` | `profile/ProfileMetricsStrip.tsx` | Overview stat strip. | default, loading |
| `SocialLinks` | `profile/SocialLinks.tsx` | Canonical social link list. | default, editable, empty |
| `ActivityTimeline` | `profile/ActivityTimeline.tsx` | Recent activity feed. | default, empty, loading |
| `Logo`, `QyvoraMark`, `QyvoraLogotype` | `brand/` | QYVORA brand marks. | default, monochrome, size variants |
| `CourseBadge`, `LabBadge`, `HpbAvatar`, `BootcampBadge` | root shared components | Program and achievement SVGs. | default, locked, complete |
| `StreakIcon` | `StreakIcon.tsx` | Streak glyph. | active, inactive |

## Do not duplicate

Do not add local copies of any component above. If a page needs a variant, add a prop to the shared component or create a documented exception in `docs/UI-PATTERN-INVENTORY.md`.
