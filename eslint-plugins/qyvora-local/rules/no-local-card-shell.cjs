'use strict';

const { allStringChunks } = require('./helpers.cjs');

const ALLOWED_PATHS = [
  // Canonical card system and its internal primitives.
  'src/shared/components/ui/',

  // Non-card visual primitives: diagrams, simulation chrome, learning blocks.
  'src/shared/components/diagrams/',
  'src/features/student/components/simulations/',
  'src/shared/learning/blocks/',

  // Legacy local shells awaiting migration. Keep this list file-specific so new
  // feature cards are caught even inside these areas.
  'src/core/contexts/ToastContext.tsx',
  'src/features/admin/components/BootcampAccessPanel.tsx',
  'src/features/admin/components/cp-analytics/CpAnalytics.tsx',
  'src/features/admin/components/cp-analytics/PointsControl.tsx',
  'src/features/admin/components/cp-analytics/TransactionLedger.tsx',
  'src/features/admin/components/dashboard/BroadcastTab.tsx',
  'src/features/admin/components/dashboard/InboxTab.tsx',
  'src/features/admin/components/dashboard/IncidentsTab.tsx',
  'src/features/admin/components/dashboard/OverviewTab.tsx',
  'src/features/admin/components/dashboard/QoseTab/index.tsx',
  'src/features/admin/components/dashboard/SecurityTab.tsx',
  'src/features/admin/components/dashboard/ZeroDayMarketTab.tsx',
  'src/features/admin/components/layout/AdminTopbar/NotificationsDropdown.tsx',
  'src/features/admin/pages/certificates/TemplatesPage.tsx',
  'src/features/auth/pages/LoginPage.tsx',
  'src/features/marketing/components/bootcamp/BootcampAccessModal.tsx',
  'src/features/marketing/components/landing/blocks/PathBlock.tsx',
  'src/features/marketing/components/landing/blocks/ProofBlock.tsx',
  'src/features/marketing/components/services/ServiceDetailPage.tsx',
  'src/features/marketing/components/tools/DocFooterNav.tsx',
  'src/features/marketing/pages/BlogsPage/AnansiCliBlog.tsx',
  'src/features/marketing/pages/BlogsPage/FutureCybersecurityAfricaBlog.tsx',
  'src/features/marketing/pages/BlogsPage/HackerProtocolBootcampBlog.tsx',
  'src/features/marketing/pages/BlogsPage/Hpb2026CaseStudy.tsx',
  'src/features/marketing/pages/public/ChangelogPage.tsx',
  'src/features/marketing/pages/public/FaqPage.tsx',
  'src/features/marketing/pages/public/LeaderboardPage.tsx',
  'src/features/marketing/pages/public/SimulationPage.tsx',
  'src/features/student/components/bootcamp-room/QuizModal.tsx',
  'src/features/student/components/dashboard/ProgressionPanel.tsx',
  'src/features/student/components/dashboard/SkillMatrix.tsx',
  'src/features/student/components/dashboard/WeeklyOperationCard.tsx',
  'src/features/student/components/tools/network/DeviceHoverCard.tsx',
  'src/features/student/pages/labs/KillChainLab/index.tsx',
  'src/features/student/pages/labs/OsintLab/index.tsx',
  'src/features/student/pages/labs/SqlInjectionLab/index.tsx',
  'src/features/student/pages/labs/WebLabPage/index.tsx',
  'src/features/student/pages/MarketplacePage.tsx',
  'src/features/student/pages/NetworksPage/index.tsx',
  'src/features/student/pages/SettingsPage.tsx',
  'src/shared/components/CelebrationModal.tsx',
  'src/shared/components/courses/InlineQuiz.tsx',
  'src/shared/components/dashboard/DataTable.tsx',
  'src/shared/components/dashboard/StatCard.tsx',
  'src/shared/components/layout/InstallBanner.tsx',
  'src/shared/components/layout/PwaStatus.tsx',
  'src/shared/components/learning/LearningCard.tsx',
  'src/shared/components/learning/LearningCatalogue.tsx',
  'src/shared/components/profile/AchievementDetails.tsx',
  'src/shared/components/profile/GithubConnectionCard.tsx',
  'src/shared/components/profile/ProfileEmptyState.tsx',
  'src/shared/components/profile/ProfileHeader.tsx',
  'src/shared/components/profile/ProfileVisibilityControls.tsx',
  'src/shared/components/profile/SocialAccountConnection.tsx',
  'src/shared/components/tour/SpotlightTour.tsx',
  'src/shared/components/walkthrough/WalkthroughLayout.tsx',
  'src/shared/components/walkthrough/WalkthroughStep.tsx',
];

const RADIUS = /(?:^|[\s"'`])rounded-(?:2xl|3xl)(?=$|[\s"'`])/;
const SURFACE = /(?:^|[\s"'`])bg-(?:surface|surface-raised|canvas|bg-card)(?=$|[\s"'`])/;
const BORDER = /(?:^|[\s"'`])border(?:-[\w/[\].]+)?(?=$|[\s"'`])/;

function normalize(p) {
  return String(p || '').replace(/\\/g, '/');
}

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Ban feature-local rounded card shells. Compose cards from ui/card, SectionCard, or another approved shared card owner.',
    },
    schema: [],
    messages: {
      localCardShell:
        'Local card shell detected. Use a shared card from `@/shared/components/ui/card` (MediaCard, ContentCard, ProfileCard, PlanCard, ResourceCard, StatCard) or extend the shared card system instead.',
    },
  },

  create(context) {
    const rel = normalize(context.getFilename());
    if (ALLOWED_PATHS.some((p) => rel.includes(p))) return {};

    return {
      Program() {
        for (const { text, line } of allStringChunks(context)) {
          if (RADIUS.test(text) && SURFACE.test(text) && BORDER.test(text)) {
            context.report({ loc: { line, column: 0 }, messageId: 'localCardShell' });
          }
        }
      },
    };
  },
};
