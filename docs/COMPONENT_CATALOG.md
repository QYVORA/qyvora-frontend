# Component Catalog

This is the shared component inventory. Search this file and `src/shared/components` before you create a component. Reuse an existing component. Extend it in place when needed.

Inventory source: `src/shared/components` and the tool documentation renderers under `src/features/marketing/components/tools`. Tests and barrel files are not listed.

Rules:

- Do not add a local copy of a listed component.
- Use the card system (`MediaCard`, `ContentCard`, `ProfileCard`, `PlanCard`, `ResourceCard`, `CtaCard`, `StatCard`, `StatGroupCard`), `SectionCard`, and `LearningCard` for surfaces. Never hand-roll a card shell.
- Use `Button` for calls to action.
- Use `CardEyebrow`, `CardTitle`, `CardBody`, `CardHeader`, `CardFooter`, `CardMeta`, `CardActions`, and `ModalFooter` for shared layout slots.
- Use `Input`, `Field`, `Select`, and `Textarea` for forms.
- Use the PLANNED list only for planning. Do not import PLANNED components.

Paths below are relative to `src/shared/components` unless they start with `src/`.
The four layout slots are not in `ui/index.ts`. Import each slot from its
source file.

## Primitives

| Component | Path | Intended use |
|---|---|---|
| `Button` | `ui/Button.tsx` | Primary, secondary, ghost, and danger actions. Plain labels stay on one line. `wrap` shows a long label on more than one line. |
| `IconButton` | `ui/IconButton.tsx` | Square icon action with an accessible name. |
| `TextLink` | `ui/TextLink.tsx` | Inline text navigation. |
| `Input` | `ui/Input.tsx` | Single-line text input. |
| `Select` | `ui/Select.tsx` | Native select control. |
| `Textarea` | `ui/Textarea.tsx` | Multi-line text input. |
| `Checkbox` | `ui/Checkbox.tsx` | Single or grouped boolean choice. |
| `Switch` | `ui/Switch.tsx` | Compact boolean control with a 44px hit area. |
| `Toggle` | `ui/Toggle.tsx` | Labelled switch with description. |
| `Field`, `FieldGrid` | `ui/Field.tsx` | Label, hint, error, and field layout. |
| `OptionTile` | `ui/OptionTile.tsx` | Large radio-style choice. |
| `Badge` | `ui/Badge.tsx` | Status or category marker. `icon` adds a leading icon in the shared slot. |
| `ReadinessBadge` | `ui/ReadinessBadge.tsx` | Readiness status marker. |
| `Avatar` | `ui/Avatar.tsx` | User image or identicon. |
| `Breadcrumb` | `ui/Breadcrumb.tsx` | Location trail. |
| `Card` | `ui/Card.tsx` | Shared card shell. Use directly only when composing a new shared recipe. Optional `tone` variants express priority: `hero` for the primary objective/balance, `feature` for a notable feature, `strip` for supporting horizontal panels, and `header` for a section lead. Default cards stay flat. |
| `MediaCard` | `ui/card/cards.tsx` | Image, logo, or artwork card. Use `kind="photo"` for covers and `kind="logo"`/`kind="artwork"` for slanted layered marks. |
| `ContentCard` | `ui/card/cards.tsx` | Text, feature, editorial, or taxonomy card. |
| `ProfileCard` | `ui/card/cards.tsx` | Team, leader, or person card. |
| `PlanCard` | `ui/card/cards.tsx` | Pricing, tuition, or instalment card. |
| `ResourceCard` | `ui/card/cards.tsx` | Cheat sheet, document, or download card. |
| `CtaCard` | `ui/card/cards.tsx` | Inline CTA row inside page content. Supports `to` and `backgroundImage` (flat canvas scrim) for promo strips. |
| `StatCard`, `StatGroupCard` | `ui/card/cards.tsx` | Metric tile and grouped metric card (`StatGroupCard` delegates to `StatStrip`). |
| `CardMedia` | `ui/card/CardMedia.tsx` | Shared media slot with 16:9, photo/logo/artwork modes, badge, and progress. |
| `CardArtwork` | `ui/card/CardArtwork.tsx` | Slanted layered artwork used by media cards and `LearningCard`. |
| `CardEyebrow`, `CardTitle`, `CardBody`, `CardActions` | `ui/card/CardSlots.tsx` | Card typography and layout slots. |
| `CardHeader`, `CardFooter`, `CardMeta` | `ui/Card.tsx` | Shared card layout slots. |
| `CardBase`, legacy `CardMedia`, `CardStat`, `Metric` | `ui/Card.tsx` | Compatibility only. Do not use for new UI. |
| `SectionCard` | `ui/SectionCard.tsx` | Titled section surface. |
| `StatStrip` | `ui/StatStrip.tsx` | Row of metrics. |
| `CompactStatCard` | `ui/CompactStatCard.tsx` | Dense dashboard metric card. |
| `StatCounter` | `ui/StatCounter.tsx` | Animated number display. |
| `Progress` | `ui/Progress.tsx` | Known bounded progress. Use `size="strip"` for a 4px bar. |
| `UnderlineTabs` | `ui/UnderlineTabs.tsx` | Underline tab navigation. |
| `SegmentedTabs` | `ui/SegmentedTabs.tsx` | Segmented tab navigation. |
| `FilterTabs` | `ui/FilterTabs.tsx` | Filter tab strip with ARIA tablist and keyboard arrow navigation. |
| `FilterBar` | `ui/FilterBar.tsx` | Unified collection filter bar combining `FilterTabs` (with optional overflow), `Input` search, right control slot, and live count. |
| `Carousel` | `ui/Carousel.tsx` | Accessible swipeable/keyboard-navigable carousel (`showcase` 1-up feature slide and `cards` responsive paged grid). |
| `Menu`, `MenuItem`, `MenuLabel`, `MenuSeparator` | `ui/Menu.tsx` | Account and action menus. |
| `Dialog`, `DialogContent`, `DialogTrigger`, `DialogClose` | `ui/Dialog.tsx` | Desktop overlay. |
| `ModalFooter` | `ui/Dialog.tsx` | Shared dialog action slot. Import from the source file. |
| `ConfirmDialog` | `ui/Dialog.tsx` | Destructive confirmation. |
| `BottomSheet`, `BottomSheetContent`, `BottomSheetClose` | `ui/BottomSheet.tsx` | Mobile overlay. |
| `Tooltip`, `TooltipProvider` | `ui/Tooltip.tsx` | Hover and focus hints. |
| `BatchPagination` | `ui/BatchPagination.tsx` | Table pagination. |
| `AuthImage` | `ui/AuthImage.tsx` | Auth illustration frame. |
| `DottedMapOverlay` | `ui/DottedMapOverlay.tsx` | Approved map texture for profile, learning, dashboard hero, blog CTA, and certificate preview surfaces. |
| `PwaInstallButton` | `ui/PwaInstallButton.tsx` | PWA install action. |
| `CookiePreferencesButton` | `ui/CookiePreferencesButton.tsx` | Cookie preference action. |
| `SimpleHeading` | `ui/SimpleHeading.tsx` | Compact heading. |
| `SectionHeader` | `ui/SectionHeader.tsx` | Standard section heading. |
| `PageHeader` | `ui/PageHeader.tsx` | Page title block. Uses the `type-h1` token. |
| `PageHero` | `ui/PageHero.tsx` | Full-width public page hero with one `h1` and no width wrapper. Legacy; use `PublicHeroBand` for new public pages. |
| `RuleHeading` | `ui/RuleHeading.tsx` | Heading with rule and optional action. |
| `FadeIn` | `ui/FadeIn.tsx` | Approved small fade wrapper. |
| `Skeleton`, `SkeletonCard`, `SkeletonRow`, `SkeletonTable` | `ui/Skeleton.tsx` | Loading placeholders for real page loads. |
| `Notice` | `ui/Notice.tsx` | Inline notice using the fixed message policy type set. |
| `InlineCard` | `ui/InlineCard.tsx` | `beta` and `coming-soon` card. Flat `rounded-2xl` surface with no popup chrome. |

## Layout

| Component | Path | Intended use |
|---|---|---|
| `SiteTopbar` | `layout/SiteTopbar.tsx` | Single shared topbar for public and app surfaces. |
| `PublicNavigation` | `layout/PublicNavigation.tsx` | Public topbar wrapper. |
| `MobileMenu` | `layout/MobileMenu.tsx` | Shared hamburger drawer; renders recursive nav levels as nested expandable sections. |
| `AvatarMenu` | `layout/AvatarMenu.tsx` | Signed-in account menu. |
| `NavDropdown` | `layout/NavDropdown.tsx` | Topbar group menu; recursive `NavChild` levels render as cascading flyout panels. |
| `PublicFooter` | `layout/PublicFooter.tsx` | Public footer. |
| `AuthFormLayout` | `layout/AuthFormLayout.tsx` | Two-column auth shell. |
| `PageBody` | `layout/PageBody.tsx` | Main content wrapper for app pages. |
| `TopStrip` | `layout/TopStrip.tsx` | Slim, full-width, inline new-feature notice. Dismisses only when policy allows. |
| `PwaStatus` | `layout/PwaStatus.tsx` | Single PWA notice column. |
| `InstallBanner` | `layout/InstallBanner.tsx` | PWA install notice inside `PwaStatus`. |
| `TwoColumn` | `layout/TwoColumn.tsx` | Only approved page split. |
| `PublicContainer` | `layout/PublicContainer.tsx` | Legacy public wrapper. Do not use in new pages. |
| `ScrollToTop` | `ScrollToTop.tsx` | Legacy scroll helper. Do not mount in walkthroughs. |
| `AdaptiveMode` | `AdaptiveMode.tsx` | Adaptive display preference helper. |

## Brand and domain marks

| Component | Path | Intended use |
|---|---|---|
| `Logo`, `QyvoraLogo` | `brand/Logo.tsx` | QYVORA wordmark and mark. Default color is `var(--color-accent)`. Use `purpose` for the documented navigation and loader instances. |
| `QyvoraMark` | `brand/QyvoraMark.tsx` | QYVORA mark only. Use `purpose` for the documented inline marks. |
| `QyvoraLogotype` | `brand/QyvoraLogotype.tsx` | QYVORA wordmark only. |
| `CpLogo` | `CpLogo.tsx` | Cyber Points mark. Use it with every CP label. |
| `CourseBadge` | `CourseBadge.tsx` | Course SVG badge. |
| `LabBadge` | `LabBadge.tsx` | Lab SVG badge. |
| `HpbAvatar` | `HpbAvatar.tsx` | HPB phase avatar. |
| `BootcampBadge` | `BootcampBadge.tsx` | Bootcamp achievement artwork. Uses the HPB completion badge when available, otherwise the certification badge. |
| `BOOTCAMP_BRANDING` | `src/shared/constants/bootcampBranding.ts` | Programme logo for navigation, cards, and headers; certification badge for certificates; completion badge for earned achievements. Keep these asset roles distinct. |
| `StreakIcon` | `StreakIcon.tsx` | Streak glyph. |
| `ChainLogo` | `ChainLogo.tsx` | Chain brand mark. |
| `Identicon` | `Identicon.tsx` | User identicon fallback. |
| `CourseIconBackground` | `CourseIconBackground.tsx` | Course visual background. |
| Brand social icons | `icons/Brand*Icon.tsx` | Approved third-party social marks. |
| Compliance icons | `icons/Compliance*Icon.tsx` | Compliance and region marks. |
| Course icons | `icons/course-icons/*.tsx` | Course-specific SVG marks. |
| Lab icons | `icons/lab-icons/index.tsx` | Lab-specific SVG marks. |
| HPB avatars | `hpb/*Avatar.tsx` | Named HPB character avatars. |

Brand `purpose` values are a closed set. They replace ad-hoc `h-*`/`w-*` sizing for these instances and resolve color from `var(--color-accent)` or `var(--color-on-accent)`.

| Component | `purpose` | Intended use | Result |
|---|---|---|---|
| `Logo` | `navigation` | Topbar and navigation identity. | Accent tile with an `on-accent` mark. |
| `QyvoraMark` | `loader` | Centralized page loader. | Accent mark above the small spinner. |
| `QyvoraMark` | `community` | CommunityPopup heading mark. | 24px accent mark. |
| `QyvoraMark` | `metric` | Inline profile metric icon. | 16px accent mark. |

Omitting `purpose` keeps the existing `size`, `variant`, and `className` behavior. Do not add another purpose value or a tiny custom mark class for these contexts.

## Domain value primitives

| Component | Path | Intended use |
|---|---|---|
| `CpAmount` | `domain/CpAmount.tsx` | CP value. Full keeps the official CP logo; compact is the text-only fallback when the logo cannot fit. |
| `StreakCount` | `domain/StreakCount.tsx` | Streak value with a small lucide flame. |
| `PhaseTag` | `domain/PhaseTag.tsx` | Bootcamp phase chip using existing tokens only. |
| `ProgrammeMark` | `domain/ProgrammeMark.tsx` | Framed dedicated programme SVG mark. Pass the programme SVG asset, not a generic icon. |
| `ToolMark` | `domain/ToolMark.tsx` | Small tool logo or library fallback for documentation navigation. |
| `DifficultyBadge` | `domain/DifficultyBadge.tsx` | Difficulty marker. `LearningCard` re-exports it for compatibility. |

## Learning and content

| Component | Path | Intended use |
|---|---|---|
| `LearningCard` | `learning/LearningCard.tsx` | Canonical lab, course, lesson, room, and related-item card. Use `lessonsCount` for courses or `roomsCount` for bootcamp phases. Premium Labs pass `isPremium`, `price`, and `accessLabel` so discovery shows the starting CP unlock price. |
| `LearningTaskAccordion` | `learning/LearningTaskAccordion.tsx` | Expandable learning steps. |
| `LearningAccordion` | `learning/LearningAccordion.tsx` | Legacy accordion. Use `LearningTaskAccordion` in new work. |
| `LearningCatalogue` | `learning/LearningCatalogue.tsx` | Learning catalogue grid. |
| `LearningCurriculumTree` | `learning/LearningCurriculumTree.tsx` | Curriculum tree. |
| `LearningDetailShell` | `learning/LearningDetailShell.tsx` | Learning detail page shell. |
| `LearningHero` | `learning/LearningHero.tsx` | Shared lab, course, and bootcamp hero. |
| `LearningNav` | `learning/LearningNav.tsx` | Learning navigation. |
| `LearningWorkspaceShell` | `learning/LearningWorkspaceShell.tsx` | Learning workspace shell. |
| `LabPage` | `learning/LabPage.tsx` | Lab page composition. |
| `FocusedStepList` | `learning/FocusedStepList.tsx` | Continuous focused step list. |
| `StepRenderer` | `learning/StepRenderer.tsx` | Renders a learning step. |
| `StepNumberHeader` | `learning/StepNumberHeader.tsx` | Numbered step header. |
| `TerminalWrapper` | `learning/TerminalWrapper.tsx` | Terminal frame for learning content. |
| `LearningFilterStrip` | `learning/LearningFilterStrip.tsx` | Learning filter row. |
| `CurriculumBottomSheet` | `learning/CurriculumBottomSheet.tsx` | Mobile curriculum sheet. |
| `CommandExplanation` | `learning/CommandExplanation.tsx` | Command explanation block. |
| `LearningPathDiagram` | `learning/LearningPathDiagram.tsx` | Learning path diagram. |
| `WalkthroughLayout` | `walkthrough/WalkthroughLayout.tsx` | Lab walkthrough layout with instruments. |
| `WalkthroughStep` | `walkthrough/WalkthroughStep.tsx` | Single walkthrough step. |
| `CommandBlock`, `FlagInput`, `StepComplete` | `walkthrough/StepParts.tsx` | Walkthrough command, flag, and completion parts. |
| `CodeBlock` | `CodeBlock.tsx` | Shared code display. |
| `CodeBlockRenderer` | `courses/markdown/CodeBlockRenderer.tsx` | Markdown learning content renderer. |
| `FencedCodeBlock` | `courses/markdown/FencedCodeBlock.tsx` | Fenced code renderer. |
| `InlineCode` | `courses/markdown/InlineCode.tsx` | Inline code renderer. |
| `CodeSurface` | `courses/markdown/CodeSurface.tsx` | Code surface. |
| `TerminalSurface` | `courses/markdown/TerminalSurface.tsx` | Terminal surface. |
| `ShellCode` | `courses/markdown/ShellCode.tsx` | Shell code renderer. |
| `Heading`, `SubHeading` | `courses/markdown/typography.tsx` | Blog and walkthrough headings. |
| `InlineQuiz` | `courses/InlineQuiz.tsx` | Inline lesson quiz. |
| `CodePlayground` | `courses/CodePlayground.tsx` | Lesson code playground. |
| `OutputBlock` | `blog/OutputBlock.tsx` | Blog terminal output. |
| `IdeBlock` | `blog/IdeBlock.tsx` | Blog IDE sample. |
| `Terminal` | `blog/Terminal.tsx` | Blog terminal surface. |
| `Diagram` | `diagrams/Diagram.tsx` | Shared diagram renderer. |
| `FlowDiagram` | `diagrams/FlowDiagram.tsx` | Flow diagram. |
| `KillChainDiagram` | `diagrams/KillChainDiagram.tsx` | Kill-chain diagram. |
| `DiagramFrame` | `diagrams/DiagramFrame.tsx` | Diagram frame. |
| `ReactFlowRenderer` | `diagrams/renderers/ReactFlowRenderer.tsx` | React Flow renderer. |
| `DiagramControls`, `DiagramLegend` | `diagrams/controls/*.tsx` | Diagram controls and legend. |
| Diagram nodes | `diagrams/nodes/*.tsx` | Node shapes for diagrams. |
| Diagram edges | `diagrams/edges/*.tsx` | Edge shapes for diagrams. |
| `PracticalExamPanel` | `exams/PracticalExamPanel.tsx` | Practical exam panel. |
| `CpCatalogItemCard` | `cp/CpCatalogItemCard.tsx` | CP catalog item. Uses `CpLogo`. |
| `CpPurchaseButton` | `cp/CpPurchaseButton.tsx` | CP purchase action. Uses `CpLogo`. |

## Dashboard and profile

For private route ownership, dashboard-specific contracts, responsive behavior,
and the audit disposition of similarly named metric components, see
[PRIVATE_DASHBOARD_UI_SYSTEM.md](PRIVATE_DASHBOARD_UI_SYSTEM.md).

| Component | Path | Intended use |
|---|---|---|
| `dashboard/root` | `dashboard/root/index.ts` | Canonical shared dashboard surface: `StatCard`, `DataTable`, `SyncIndicator`. |
| `dashboard/student` | `dashboard/student/index.ts` | Student dashboard surface: `StatCard`. |
| `dashboard/admin` | `dashboard/admin/index.ts` | Admin dashboard surface: `StatCard`, `DataTable`, `SyncIndicator`. |
| `StatCard` | `dashboard/StatCard.tsx` | v2 stat card for admin and student dashboards. |
| `DataTable` | `dashboard/DataTable.tsx` | v2 sortable data table with `aria-sort`, search and pagination. |
| `SyncIndicator` | `dashboard/SyncIndicator.tsx` | v2 sync status indicator with retry action. |
| `useTranslation` | `dashboard/useTranslation.ts` | Shared dashboard strings for the three primitives. |
| `NotificationList` | `notifications/NotificationList.tsx` | Notification feed. |
| `PodiumCard` | `leaderboard/PodiumCard.tsx` | Leaderboard podium card. |
| `RankBadge` | `leaderboard/RankBadge.tsx` | Leaderboard rank marker. |
| `LeaderboardRow` | `leaderboard/LeaderboardRow.tsx` | Leaderboard row. |
| `CardCollection` | `card-collection/CardCollection.tsx` | Card and row view switcher. |
| `ViewToggle` | `card-collection/ViewToggle.tsx` | Card and row view control. |
| `ProfileAvatar` | `profile/ProfileAvatar.tsx` | Profile avatar. |
| `ProfileIdentityBlock` | `profile/ProfileIdentityBlock.tsx` | Editable profile identity card. |
| `ProfileMetricsStrip` | `profile/ProfileMetricsStrip.tsx` | Profile overview metrics. |
| `ProfileHeader` | `profile/ProfileHeader.tsx` | Profile header. |
| `ProfileBanner` | `profile/ProfileBanner.tsx` | Profile banner. |
| `ProfileLayout` | `profile/ProfileLayout.tsx` | Profile page layout. |
| `ProfileCPBalance` | `profile/ProfileCPBalance.tsx` | CP balance. Uses `CpLogo`. |
| `ProfileEditForm` | `profile/ProfileEditForm.tsx` | Profile edit form. |
| `ProfileVisibilityControls` | `profile/ProfileVisibilityControls.tsx` | Profile visibility settings. |
| `ProfileEmptyState` | `profile/ProfileEmptyState.tsx` | Profile empty state. |
| `ProfileRank` | `profile/ProfileRank.tsx` | Profile rank display. |
| `RankInsignia` | `profile/RankInsignia.tsx` | Rank insignia. |
| `RankLevelCard` | `profile/RankLevelCard.tsx` | Rank level card. |
| `SocialLinks` | `profile/SocialLinks.tsx` | Canonical social links. |
| `SocialAccountConnection` | `profile/SocialAccountConnection.tsx` | Social account connection row. |
| `GithubConnectionCard` | `profile/GithubConnectionCard.tsx` | GitHub connection card. |
| `PortfolioLink` | `profile/PortfolioLink.tsx` | Portfolio link row. |
| `ActivityTimeline` | `profile/ActivityTimeline.tsx` | Recent activity feed. |
| `AchievementsSection` | `profile/AchievementsSection.tsx` | Achievements section. |
| `AchievementCard` | `profile/AchievementCard.tsx` | Achievement card. |
| `AchievementBadge` | `profile/AchievementBadge.tsx` | Achievement badge. |
| `AchievementDetails` | `profile/AchievementDetails.tsx` | Achievement details. |
| `TrophyCabinet` | `profile/TrophyCabinet.tsx` | Trophy collection. |
| `CoursesModule` | `profile/CoursesModule.tsx` | Profile courses module. |
| `LabsModule` | `profile/LabsModule.tsx` | Profile labs module. |
| `CertificatesModule` | `profile/CertificatesModule.tsx` | Profile certificates module. |
| `ContributionCalendar` | `profile/ContributionCalendar.tsx` | Contribution calendar. |
| `ModuleHeader` | `profile/ModuleHeader.tsx` | Profile module heading. |
| `CertificateFrame` | `certificates/CertificateFrame.tsx` | Certificate frame. |
| `CertificateRenderer` | `certificates/CertificateRenderer.tsx` | Certificate renderer. |
| `CertificateClaimCard` | `certificates/CertificateClaimCard.tsx` | Certificate claim action. |
| `CertificateExportActions` | `certificates/CertificateExportActions.tsx` | Certificate export actions. |

## Marketing helpers

Shared marketing helpers are small. Most marketing pages use feature components under `src/features/marketing`.

| Component | Path | Intended use |
|---|---|---|
| `ScenarioCard` | `ScenarioCard.tsx` | Scenario or use-case card. |
| `RelatedContent` | `RelatedContent.tsx` | Student-side related courses, labs, and HPB rooms. Renders `LearningCard` with `id` so official badge art fills the slanted media. |
| `RelatedContentSection` | `marketing/RelatedContentSection.tsx` | Public related/suggestion block (simulation details, service tiers, bootcamps, blog posts). Owns `SectionHeader` + `LearningCard` grid, no padding of its own. Pass `image` or `artworks` for slanted artwork. |
| `FaqAccordion` | `marketing/FaqAccordion.tsx` | Shared accessible `<details>` FAQ accordion built on `Card`. Used by `FaqPage` and `BootcampPageTemplate`. |
| `TypewriterText` | `TypewriterText.tsx` | Small typed text effect. Use only where approved. |
| `CourseIconBackground` | `CourseIconBackground.tsx` | Course visual background. |
| `AthenaBoxes` | `AthenaBoxes.tsx` | Decorative loader boxes. Loader use only. |
| `FinalCtaCard` | `marketing/FinalCtaCard.tsx` | Single final-CTA owner (supports primary/secondary actions or custom `children` enrolment panels). `background` shows the shared scene. |
| `MarqueeStrip` | `marketing/MarqueeStrip.tsx` | Seamless infinite horizontal marquee with edge fade and `prefers-reduced-motion` duplicate suppression. |
| `TeamMemberCard` | `src/features/marketing/components/team/TeamMemberCard.tsx` | Shared team/leadership `ProfileCard` wrapper used by `AboutPage`, `TeamPage`, and `LeadershipPage`. |
| `PublicHeroBand` | `marketing/PublicHeroBand.tsx` | Full-bleed public hero for all public content pages. Left-aligned kicker, `h1`, description, metadata, stats, and actions. Defaults to the `QyvoraMark` lockup and decorative art; pass `mark`, `heroArt`, or `heroArtSrc` for programme/product identities. |
| `BootcampPageTemplate` | `src/features/marketing/components/bootcamp/BootcampPageTemplate.tsx` | One seven-section public page shape for HPB and QOSE. Do not build bespoke bootcamp pages. |
| `ServiceDetailPage` | `src/features/marketing/components/services/ServiceDetailPage.tsx` | Shared seven-section v2 template for all `/services/:slug` pages. |
| `LegalDocumentPage` | `src/features/marketing/pages/legal/LegalDocumentPage.tsx` | Shared reading layout for all public legal/policy pages (`/terms`, `/privacy`, `/cookies`, `/security`, `/refund-policy`, `/accessibility`, `/acceptable-use`). |
| `QoseEnrolmentPanel` | `src/features/marketing/components/bootcamp/QoseEnrolmentPanel.tsx` | QOSE tuition, dates, and registration block. Use only inside `BootcampPageTemplate`. |

## Messaging and feedback

| Component | Path | Intended use |
|---|---|---|
| `ConsentBanner` | `ConsentBanner.tsx` | Cookie consent notice. |
| `CommunityPopup` | `CommunityPopup.tsx` | Community invitation popup. |
| `CelebrationModal` | `CelebrationModal.tsx` | Achievement celebration. |
| `LabCelebration` | `LabCelebration.tsx` | Lab completion celebration. |
| `ShareProfile` | `ShareProfile.tsx` | Profile share actions. |
| `HandleSuggestions` | `HandleSuggestions.tsx` | Username suggestions. |
| `SpotlightTour` | `tour/SpotlightTour.tsx` | Guided tour overlay. |
| `InlineAlert` | `ui/InlineAlert.tsx` | In-page notice. |
| `StatusIndicator` | `ui/StatusIndicator.tsx` | Dot and label status. |
| `ErrorState` | `ui/ErrorState.tsx` | Inline error state. |
| `EmptyState` | `ui/EmptyState.tsx` | Inline empty state. |
| `Dobia` | `Dobia.tsx` | Mascot for state illustrations. |
| Dobia expressions | `dobia/Dobia*.tsx` | Mascot expressions such as idle, thinking, and error. |
| `ToastContext` | `src/core/contexts/ToastContext.tsx` | Transient action feedback. Path is outside `shared/components`. |

Popups are not message surfaces. Use `DialogContent` or `BottomSheet` for decisions, and route popup gating through `usePopupManager`.

## Messaging engine

| Export | Path | Intended use |
|---|---|---|
| `MESSAGE_TYPES`, `MESSAGE_SURFACES` | `src/shared/messaging/messagePolicy.ts` | Closed type and surface sets. |
| `MESSAGE_POLICIES`, `getMessagePolicy`, `canDismissMessage` | `src/shared/messaging/messagePolicy.ts` | Scores, defaults, allowed surfaces, and dismissal rules. |
| `selectMessageSurface` | `src/shared/messaging/messageEngine.ts` | Pure surface selection from a message descriptor. |
| `index` | `src/shared/messaging/index.ts` | Barrel for policy and engine exports. |

## State and page system

| Component | Path | Intended use |
|---|---|---|
| `PageLoadingProvider` | `PageLoader.tsx` | Owns page readiness gates. |
| `DelayedPageLoader` | `PageLoader.tsx` | Shows the page loader after 140ms. |
| `PageLoader` | `PageLoader.tsx` | Single full-screen page loader. |
| `PageRouteReady` | `PageLoader.tsx` | Registers route readiness. |
| `usePageDataReady` | `PageLoader.tsx` | Registers data readiness. |
| `PageReadySignal` | `PageLoader.tsx` | Releases the loader for error fallbacks. |
| `ErrorBoundary` | `ErrorBoundary.tsx` | Route and subtree error fallback. |
| `SEO` | `SEO.tsx` | Page head metadata. |
| `ScrollReveal` | `ScrollReveal.tsx` | Approved scroll reveal. |
| `PreferencesApplier` | `PreferencesApplier.tsx` | Applies display preferences. |
| `CustomCursor` | `cursor/CustomCursor.tsx` | Fine-pointer custom cursor. |

## Tool and documentation components

| Component | Path | Intended use |
|---|---|---|
| `DocTocNav` | `tools/DocTocNav.tsx` | Tool documentation table of contents. |
| `ImmersiveToolShell` | `tools/ImmersiveToolShell.tsx` | Immersive tool shell. |
| `DocHeader` | `features/marketing/components/tools/DocHeader.tsx` | Tool documentation heading, actions and registry facts. |
| `DocsPageNavigation` | `features/marketing/components/tools/docs/DocsPageNavigation.tsx` | In-document tool selector and link to the searchable docs catalogue; composes shared `Select`, `Button`, and `DocTocNav`. |
| `DocPager` | `features/marketing/components/tools/DocPager.tsx` | Previous/next tool navigation. |
| `DocColophon` | `features/marketing/components/tools/DocPager.tsx` | Documentation footer with toolkit links. |
| `ToolDocView` | `features/marketing/components/tools/ToolDocView.tsx` | Single renderer for every tool documentation page. |

Tool documentation composition is feature-owned, not global shared UI. Its shell, navigation, page renderer, and typed content renderers are reused by the tool documentation routes under `src/features/marketing/components/tools/`; see [Public UI System Audit](PUBLIC_UI_SYSTEM_AUDIT.md) for their responsibility boundaries. `DocTocNav` remains globally shared because legal-document pages use the same generic section-navigation contract.

## PLANNED components

These components do not exist. Do not import them. Do not treat these rows as implementation status.

| Component | Planned path | Intended use | Status |
|---|---|---|---|
| `InstallTabs` | `layout/InstallTabs.tsx` | Platform install tabs. | **PLANNED** |
| `DownloadCard` | `marketing/DownloadCard.tsx` | Download notice for beta products. | **PLANNED** |
| `DocCallout` | `docs/DocCallout.tsx` | Documentation callout. | **PLANNED** |
| `DocToc` | `docs/DocToc.tsx` | Documentation table of contents. | **PLANNED** |
| `DocHeadingAnchor` | `docs/DocHeadingAnchor.tsx` | Anchored documentation heading. | **PLANNED** |
| `DocMeta` | `docs/DocMeta.tsx` | Documentation metadata row. | **PLANNED** |
| `DocParamTable` | `docs/DocParamTable.tsx` | Parameter table. | **PLANNED** |
| `DocOutput` | `docs/DocOutput.tsx` | Command output block. | **PLANNED** |
| `DocSearch` | `docs/DocSearch.tsx` | Documentation search. | **PLANNED** |

## Do not duplicate

Do not add a local copy of a listed component. Add a prop to the shared component. If that is not possible, document the exception in `docs/UI-PATTERN-INVENTORY.md`.
