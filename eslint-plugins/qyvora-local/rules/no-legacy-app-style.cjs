'use strict';

const { allStringChunks, findTokens } = require('./helpers.cjs');

/**
 * Files migrated to the App UI System v2. The rule only guards these so the
 * legacy public site and not-yet-migrated student screens can be swept in
 * later without a repo-wide failure.
 */
const TARGET_FILES = [
  'src/core/contexts/ToastContext.tsx',
  'src/shared/components/layout/AvatarMenu.tsx',
  'src/shared/components/layout/MobileMenu.tsx',
  'src/shared/components/layout/NavDropdown.tsx',
  'src/shared/components/layout/SiteTopbar.tsx',
  'src/features/auth/components/AuthForm.tsx',
  'src/features/auth/components/AuthHero.tsx',
  'src/features/auth/components/ChangePasswordForm.tsx',
  'src/features/auth/components/PasswordInput.tsx',
  'src/features/auth/pages/AuthCallbackPage.tsx',
  'src/features/auth/pages/LoginPage.tsx',
  'src/features/marketing/landing/components/blocks/FinalCtaBlock.tsx',
  'src/features/marketing/landing/components/blocks/FeaturedLearningBlock.tsx',
  'src/features/marketing/landing/components/blocks/HeroBlock.tsx',
  'src/features/marketing/landing/components/blocks/PathBlock.tsx',
  'src/features/marketing/landing/components/blocks/NewsletterBlock.tsx',
  'src/features/marketing/landing/components/blocks/ProofBlock.tsx',
  'src/features/marketing/landing/components/blocks/ToolsResearchBlock.tsx',
  'src/features/marketing/landing/pages/LandingPage.tsx',
  'src/features/marketing/pages/public/LearnPage.tsx',
  'src/features/auth/layouts/AuthFormLayout.tsx',
  'src/shared/components/layout/PublicFooter.tsx',
  'src/shared/components/layout/PublicNavigation.tsx',
  'src/shared/components/ui/PageHeader.tsx',
  'src/shared/components/ui/PageHero.tsx',
  'src/shared/components/marketing/FinalCtaCard.tsx',
  'src/features/admin/components/dashboard/OverviewTab.tsx',
  'src/shared/components/dashboard/StatCard.tsx',
  'src/shared/components/dashboard/DataTable.tsx',
  'src/shared/components/dashboard/SyncIndicator.tsx',
  'src/features/admin/layouts/AdminLayout.tsx',
  'src/features/admin/pages/AdminDashboardPage.tsx',
  'src/features/marketing/pages/PublicProfilePage.tsx',
  'src/features/student/dashboard/components/DashboardHero.tsx',
  'src/features/student/dashboard/components/MyLearningCard.tsx',
  'src/features/student/dashboard/components/DiscoverLabsCard.tsx',
  'src/features/student/dashboard/components/TopOperatorsCard.tsx',
  'src/features/student/dashboard/components/WeekActivity.tsx',
  'src/features/student/dashboard/components/WeeklyMissionCard.tsx',
  'src/features/student/dashboard/components/YourStatsCard.tsx',
  'src/features/student/components/layout/StudentDesktopTopbar.tsx',
  'src/features/student/components/bootcamp-room/ShareSection.tsx',
  'src/features/student/components/layout/StudentSidebar.tsx',
  'src/features/student/layouts/AppShell.tsx',
  'src/features/student/pages/BootcampRoomPage/index.tsx',
  'src/features/student/pages/CourseLessonPage/index.tsx',
  'src/features/student/profile/pages/ProfilePage.tsx',
  'src/features/student/settings/pages/SettingsPage.tsx',
  'src/features/student/pages/UiKitPage.tsx',
  'src/shared/components/layout/PageBody.tsx',
  'src/shared/components/learning/LearningAccordion.tsx',
  'src/shared/components/learning/LearningCard.tsx',
  'src/shared/components/learning/LearningCatalogue.tsx',
  'src/shared/components/learning/LearningCurriculumTree.tsx',
  'src/shared/components/learning/LearningFilterStrip.tsx',
  'src/shared/components/learning/LearningTaskAccordion.tsx',
  'src/shared/components/learning/LearningWorkspaceShell.tsx',
  'src/shared/components/learning/StepNumberHeader.tsx',
  'src/shared/components/learning/TerminalWrapper.tsx',
  'src/shared/components/profile/AchievementDetails.tsx',
  'src/shared/components/profile/AchievementsSection.tsx',
  'src/shared/components/profile/ActivityTimeline.tsx',
  'src/shared/components/profile/CertificatesModule.tsx',
  'src/shared/components/profile/ContributionCalendar.tsx',
  'src/shared/components/profile/CoursesModule.tsx',
  'src/shared/components/profile/GithubConnectionCard.tsx',
  'src/shared/components/profile/LabsModule.tsx',
  'src/shared/components/profile/ModuleHeader.tsx',
  'src/shared/components/profile/PortfolioLink.tsx',
  'src/shared/components/profile/ProfileCPBalance.tsx',
  'src/shared/components/profile/ProfileEmptyState.tsx',
  'src/shared/components/profile/ProfileIdentityBlock.tsx',
  'src/shared/components/profile/ProfileMetricsStrip.tsx',
  'src/shared/components/profile/ProfileBanner.tsx',
  'src/shared/components/profile/ProfileLayout.tsx',
  'src/shared/components/profile/RankLevelCard.tsx',
  'src/shared/components/profile/ProfileRank.tsx',
  'src/shared/components/profile/ProfileVisibilityControls.tsx',
  'src/shared/components/profile/RankInsignia.tsx',
  'src/shared/components/profile/ReferralCard.tsx',
  'src/shared/components/profile/SocialAccountConnection.tsx',
  'src/shared/components/profile/SocialLinks.tsx',
  'src/shared/components/profile/TrophyCabinet.tsx',
  'src/shared/components/ui/Avatar.tsx',
  'src/shared/components/ui/Badge.tsx',
  'src/shared/components/ui/Breadcrumb.tsx',
  'src/shared/components/ui/Button.tsx',
  'src/shared/components/ui/Card.tsx',
  'src/shared/components/ui/Field.tsx',
  'src/shared/components/ui/Carousel.tsx',
  'src/shared/components/ui/FilterBar.tsx',
  'src/shared/components/ui/FilterTabs.tsx',
  'src/shared/components/ui/Input.tsx',
  'src/shared/components/ui/Menu.tsx',
  'src/shared/components/ui/OptionTile.tsx',
  'src/shared/components/ui/Progress.tsx',
  'src/shared/components/ui/RuleHeading.tsx',
  'src/shared/components/ui/SectionCard.tsx',
  'src/shared/components/ui/SegmentedTabs.tsx',
  'src/shared/components/ui/Select.tsx',
  'src/shared/components/ui/StatStrip.tsx',
  'src/shared/components/ui/Switch.tsx',
  'src/shared/components/ui/Textarea.tsx',
  'src/shared/components/ui/Toggle.tsx',
  'src/shared/components/ui/UnderlineTabs.tsx',
  'src/shared/components/layout/PwaStatus.tsx',
  'src/shared/components/layout/TopStrip.tsx',
  'src/shared/components/layout/InstallBanner.tsx',
  'src/shared/layouts/PublicShell.tsx',
  'src/shared/components/ConsentBanner.tsx',
  'src/shared/components/CommunityPopup.tsx',
  'src/shared/components/ui/Notice.tsx',
  'src/shared/components/CodeBlock.tsx',
  'src/shared/components/tools/DocTocNav.tsx',
  'src/features/marketing/components/tools/ToolDocView.tsx',
  'src/features/marketing/components/tools/DocHeader.tsx',
  'src/features/marketing/components/tools/DocPager.tsx',
  'src/features/marketing/components/tools/docs/DocsShell.tsx',
  'src/features/marketing/components/tools/docs/DocsPageNavigation.tsx',
  'src/features/marketing/components/tools/docs/DocCode.tsx',
  'src/features/marketing/components/tools/docs/DocCommand.tsx',
  'src/features/marketing/components/tools/docs/DocDefinitions.tsx',
  'src/features/marketing/components/tools/docs/DocFacts.tsx',
  'src/features/marketing/components/tools/docs/DocLinks.tsx',
  'src/features/marketing/components/tools/docs/DocList.tsx',
  'src/features/marketing/components/tools/docs/DocNote.tsx',
  'src/features/marketing/components/tools/docs/DocStages.tsx',
  'src/features/marketing/components/tools/docs/DocTable.tsx',
  'src/shared/components/ui/InlineCard.tsx',
  'src/shared/components/ui/Dialog.tsx',
  'src/shared/components/ui/PwaInstallButton.tsx',
  'src/shared/components/tour/SpotlightTour.tsx',
  'src/features/marketing/pages/public/BetaPage.tsx',
  'src/features/marketing/pages/public/QyvoraAiBetaPage.tsx',
  'src/features/marketing/pages/public/ToolsIndexPage.tsx',
  'src/shared/components/ui/ReadinessBadge.tsx',
  'src/features/student/components/tools/network/ConnectionMediumModal.tsx',
  'src/shared/components/walkthrough/StepParts.tsx',
  'src/shared/components/walkthrough/WalkthroughLayout.tsx',
  'src/shared/components/walkthrough/WalkthroughStep.tsx',
  'src/shared/learning/components/CardDeckSurface.tsx',
  'src/shared/learning/blocks/CommandChallengeBlock.tsx',
  'src/shared/learning/blocks/TerminalExerciseBlock.tsx',
  'src/features/student/economy/pages/EarnPage.tsx',
  'src/features/student/economy/pages/ShopPage.tsx',
  'src/features/student/economy/wallet/pages/WalletPage.tsx',
  'src/features/student/dashboard/components/DailyMissionCard.tsx',
  'src/features/marketing/pages/public/CyberCoinPage.tsx',
  'src/shared/components/domain/CpBalanceStatus.tsx',
  'src/shared/components/domain/CpEarningMeter.tsx',
  'src/shared/components/domain/CpShortfall.tsx',
  'src/shared/learning/blocks/LabTaskBlock.tsx',
  'src/shared/components/marketing/FinalCtaCard.tsx',
  'src/shared/components/marketing/MarqueeStrip.tsx',
  'src/shared/components/marketing/PublicHeroBand.tsx',
  'src/shared/components/marketing/RelatedContentSection.tsx',
  'src/shared/components/marketing/FaqAccordion.tsx',
  'src/features/marketing/components/bootcamp/BootcampAccessModal.tsx',
  'src/features/marketing/components/bootcamp/BootcampFacts.tsx',
  'src/features/marketing/components/bootcamp/BootcampPageTemplate.tsx',
  'src/features/marketing/components/bootcamp/QoseEnrolmentPanel.tsx',
  'src/features/marketing/components/team/TeamMemberCard.tsx',
  'src/features/marketing/pages/public/AboutPage.tsx',
  'src/features/marketing/pages/public/BlogsPage.tsx',
  'src/features/marketing/pages/public/ChainPage.tsx',
  'src/features/marketing/pages/public/CredentialsPage.tsx',
  'src/features/marketing/pages/public/DocsIndexPage.tsx',
  'src/features/marketing/pages/public/HpbPage.tsx',
  'src/features/marketing/pages/public/LeaderboardPage.tsx',
  'src/features/marketing/pages/public/LeadershipPage.tsx',
  'src/features/marketing/pages/public/MarketPage.tsx',
  'src/features/marketing/pages/public/QosePage.tsx',
  'src/features/marketing/pages/public/ResourcesPage.tsx',
  'src/features/marketing/pages/public/ServicesPage.tsx',
  'src/features/marketing/pages/public/SimulationsPage.tsx',
  'src/features/marketing/pages/public/StatusPage.tsx',
  'src/features/marketing/pages/public/TeamPage.tsx',
  'src/features/marketing/pages/public/ToolLandingPage.tsx',
  'src/features/marketing/pages/public/VerifyPage.tsx',
  'src/features/marketing/pages/public/ChangelogPage.tsx',
  'src/features/marketing/pages/public/FaqPage.tsx',
  'src/features/marketing/pages/TermsPage/index.tsx',
  'src/shared/components/RelatedContent.tsx',
  'src/features/marketing/pages/BlogsPage/BlogPostPage.tsx',
  'src/features/marketing/pages/BlogsPage/shared.tsx',
  'src/features/marketing/pages/BlogsPage/AfricaCybersecurityEcosystemBlog.tsx',
  'src/features/marketing/pages/BlogsPage/AfricaNeedsCybersecurityProfessionalsBlog.tsx',
  'src/features/marketing/pages/BlogsPage/AnansiCliBlog.tsx',
  'src/features/marketing/pages/BlogsPage/FutureCybersecurityAfricaBlog.tsx',
  'src/features/marketing/pages/BlogsPage/HackerProtocolBootcampBlog.tsx',
  'src/features/marketing/pages/BlogsPage/Hpb2026CaseStudy.tsx',
  'src/features/marketing/pages/BlogsPage/MappingAttackSurfacesBlog.tsx',
  'src/features/marketing/components/services/ServiceDetailPage.tsx',
  'src/features/marketing/pages/public/SimulationPage.tsx',
  'src/features/student/economy/pages/MarketplacePage.tsx',
  'src/features/student/pages/NetworksPage/index.tsx',
];

const LEGACY_STYLE =
  /\b(?:font-display|font-black|tracking-widest|shadow-lg|shadow-2xl|rounded-3xl|rounded-xl|backdrop-blur(?:-[a-z]+)?)\b/g;

// Raw colors bypass the single accent and the one border set. Pure black
// backgrounds are allowed; every other surface must be a token utility.
const RAW_COLOR =
  /\b(?:bg|border|divide)-\[(?:#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?)\()|\b(?:bg|border|divide)-(?:white|gray-|zinc-|slate-|neutral-)/g;

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Ban legacy display type and heavy chrome in files migrated to App UI System v2: no font-display, font-black, tracking-widest, shadow-lg/shadow-2xl or rounded-3xl. Use the scoped app tokens and primitives instead.',
      recommended: true,
    },
    schema: [
      {
        type: 'object',
        properties: {
          allow: { type: 'array', items: { type: 'string' } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      legacyStyle:
        'Legacy App UI v1 class `{{ token }}` in a migrated file. Use the v2 type scale and flat surfaces (see docs/APP-UI-SYSTEM.md).',
      rawColor:
        'Raw color `{{ token }}` in a migrated file. Use the token utilities from docs/APP-UI-SYSTEM.md.',
      hardRule: 'Remove the `<hr>` element. Use spacing or the subtle border token.',
    },
  },

  create(context) {
    const rel = context.getFilename().replace(/\\/g, '/');
    if (!TARGET_FILES.some((file) => rel.endsWith(file))) return {};

    const options = context.options[0] || {};
    const allow = Array.isArray(options.allow) ? options.allow : [];
    if (allow.some((p) => rel.endsWith(p))) return {};

    return {
      Program() {
        for (const { text, line } of allStringChunks(context)) {
          for (const hit of findTokens(text, LEGACY_STYLE)) {
            context.report({
              loc: { line, column: 0 },
              messageId: 'legacyStyle',
              data: { token: hit.matched.trim() },
            });
          }
          for (const hit of findTokens(text, RAW_COLOR)) {
            context.report({
              loc: { line, column: 0 },
              messageId: 'rawColor',
              data: { token: hit.matched.trim() },
            });
          }
        }
      },
      JSXOpeningElement(node) {
        if (node.name && node.name.name === 'hr') {
          context.report({ node, messageId: 'hardRule' });
        }
      },
    };
  },
};
