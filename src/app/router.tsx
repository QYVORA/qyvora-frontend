/**
 * router.tsx
 *
 * Declares the complete route map for the application and renders the correct
 * page component for the current URL. This is the single source of truth for
 * all client-side routes.
 */

import { Suspense, lazy } from 'react';
import type { ReactNode } from 'react';
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../core/contexts/AuthContext';
import ErrorBoundary from '../shared/components/ErrorBoundary';
import ContactModalHost from '@/features/marketing/components/ContactModal';
import ServiceRequestModalHost from '@/features/marketing/components/ServiceRequestModal';
import ToolInstallModalHost from '@/features/marketing/components/ToolInstallModal';
import BootcampAccessModalHost from '@/features/marketing/components/bootcamp/BootcampAccessModal';

// ─── Layouts (lazy-loaded) ─────────────────────────────────────────────────────


const PublicShell = lazy(() => import('../shared/layouts/PublicShell'));
const DocsShell = lazy(() => import('../shared/layouts/DocsShell'));
const AppShell = lazy(() => import('../features/student/layouts/AppShell'));
const AdminLayout = lazy(() => import('../features/admin/layouts/AdminLayout'));

// Shared pages
import NotFoundPage from '../shared/pages/NotFoundPage';
import { SystemStatusRoutePage } from '@/shared/components/system/SystemStatusPage';

// ─── Tool documentation ───────────────────────────────────────────────────────
import ToolDocView from '@/features/marketing/components/tools/ToolDocView';
import { getToolDoc } from '@/features/marketing/data/tools';

/**
 * Renders one tool's documentation document. Paths are written out per route
 * rather than derived from a `:tool` param so every existing URL stays exactly
 * where it was.
 */
const toolDoc = (slug: string) => {
  const doc = getToolDoc(slug);
  if (!doc) throw new Error(`No documentation data for tool "${slug}"`);
  return <ToolDocView doc={doc} />;
};

// ─── Lazy page imports ────────────────────────────────────────────────────────
const LandingPage       = lazy(() => import('../features/marketing/pages/LandingPage'));
const TermsPage         = lazy(() => import('../features/marketing/pages/TermsPage'));
const PrivacyPage       = lazy(() => import('../features/marketing/pages/legal/PrivacyPage'));
const CookiePolicyPage  = lazy(() => import('../features/marketing/pages/legal/CookiePolicyPage'));
const SecurityPage      = lazy(() => import('../features/marketing/pages/legal/SecurityPage'));
const RefundPolicyPage  = lazy(() => import('../features/marketing/pages/legal/RefundPolicyPage'));
const AccessibilityPage = lazy(() => import('../features/marketing/pages/legal/AccessibilityPage'));
const AcceptableUsePage = lazy(() => import('../features/marketing/pages/legal/AcceptableUsePage'));
const BlogPostPage      = lazy(() => import('../features/marketing/pages/BlogsPage/BlogPostPage'));

// Public marketing pages
const BetaPage          = lazy(() => import('../features/marketing/pages/public/BetaPage'));
const HpbPage           = lazy(() => import('../features/marketing/pages/public/HpbPage'));
const QosePage          = lazy(() => import('../features/marketing/pages/public/QosePage'));
const QosePaymentResultPage = lazy(() => import('../features/marketing/pages/public/QosePaymentResultPage'));
const ServicesPage      = lazy(() => import('../features/marketing/pages/public/ServicesPage'));
const BasicPentestPage  = lazy(() => import('../features/marketing/pages/public/services/BasicPentestPage'));
const StandardPentestPage = lazy(() => import('../features/marketing/pages/public/services/StandardPentestPage'));
const EmployeeBootcampPage = lazy(() => import('../features/marketing/pages/public/services/EmployeeBootcampPage'));
const LeaderboardPage   = lazy(() => import('../features/marketing/pages/public/LeaderboardPage'));
const MarketPage        = lazy(() => import('../features/marketing/pages/public/MarketPage'));
const ToolsIndexPage    = lazy(() => import('../features/marketing/pages/public/ToolsIndexPage'));
const DocsIndexPage     = lazy(() => import('../features/marketing/pages/public/DocsIndexPage'));
const LearnPage         = lazy(() => import('../features/marketing/pages/public/LearnPage'));
const AboutPage         = lazy(() => import('../features/marketing/pages/public/AboutPage'));
const BlogsPage         = lazy(() => import('../features/marketing/pages/public/BlogsPage'));
const TeamPage          = lazy(() => import('../features/marketing/pages/public/TeamPage'));
const LeadershipPage    = lazy(() => import('../features/marketing/pages/public/LeadershipPage'));
const SimulationsPage   = lazy(() => import('../features/marketing/pages/public/SimulationsPage'));
const SimulationPage    = lazy(() => import('../features/marketing/pages/public/SimulationPage'));
const CyberCoinPage     = lazy(() => import('../features/marketing/pages/public/CyberCoinPage'));
const ContactPage       = lazy(() => import('../features/marketing/pages/public/ContactPage'));
const FaqPage           = lazy(() => import('../features/marketing/pages/public/FaqPage'));
const ResourcesPage     = lazy(() => import('../features/marketing/pages/public/ResourcesPage'));
const ChangelogPage     = lazy(() => import('../features/marketing/pages/public/ChangelogPage'));
const CoursePage        = lazy(() => import('../features/marketing/pages/public/CoursePage'));
const VerifyPage        = lazy(() => import('../features/marketing/pages/public/VerifyPage'));
const CredentialsPage   = lazy(() => import('../features/marketing/pages/public/CredentialsPage'));
const StatusPage        = lazy(() => import('../features/marketing/pages/public/StatusPage'));
const ChainPage         = lazy(() => import('../features/marketing/pages/public/ChainPage'));
const SitemapPage       = lazy(() => import('../features/marketing/pages/public/SitemapPage'));
const QyvoraAiBetaPage  = lazy(() => import('../features/marketing/pages/public/QyvoraAiBetaPage'));

// Auth pages
const LoginPage         = lazy(() => import('../features/auth/pages/LoginPage'));
const RegisterPage      = lazy(() => import('../features/auth/pages/RegisterPage'));
const ChangePasswordPage = lazy(() => import('../features/auth/pages/ChangePasswordPage'));
const AuthCallbackPage  = lazy(() => import('../features/auth/pages/AuthCallbackPage'));

// Student pages
const DashboardPage     = lazy(() => import('../features/student/pages/DashboardPage'));
const QoseRegistrationPage = lazy(() => import('../features/qose/pages/QoseRegistrationPage'));
const MarketplacePage   = lazy(() => import('../features/student/pages/MarketplacePage'));
const WalletPage        = lazy(() => import('../features/student/pages/WalletPage'));
const EarnPage          = lazy(() => import('../features/student/pages/EarnPage'));
const ShopPage          = lazy(() => import('../features/student/pages/ShopPage'));

const ProfilePage       = lazy(() => import('../features/student/pages/ProfilePage'));
const CertificatesPage  = lazy(() => import('../features/student/pages/CertificatesPage'));
const PublicProfilePage = lazy(() => import('../features/marketing/pages/PublicProfilePage'));
const NotificationsPage = lazy(() => import('../features/student/pages/NotificationsPage'));
const SettingsPage      = lazy(() => import('../features/student/pages/SettingsPage'));
const BootcampCoursePage= lazy(() => import('../features/student/pages/BootcampCoursePage'));
const QoseCoursePage     = lazy(() => import('../features/student/pages/QoseCoursePage'));
const BootcampRoomPage  = lazy(() => import('../features/student/pages/BootcampRoomPage'));
const CourseLessonPage  = lazy(() => import('../features/student/pages/CourseLessonPage'));
const CompetitivePage   = lazy(() => import('../features/student/pages/CompetitivePage'));
const NetworksPage      = lazy(() => import('../features/student/pages/NetworksPage'));

// Lab pages
const LabsPage          = lazy(() => import('../features/student/pages/labs/LabsPage'));
const PrivescLab        = lazy(() => import('../features/student/pages/labs/PrivescLab'));
const PasswordLab       = lazy(() => import('../features/student/pages/labs/PasswordLab'));
const SqlInjectionLab   = lazy(() => import('../features/student/pages/labs/SqlInjectionLab'));
const OsintLab          = lazy(() => import('../features/student/pages/labs/OsintLab'));
const KillChainLab      = lazy(() => import('../features/student/pages/labs/KillChainLab'));
const AccessControlLab  = lazy(() => import('../features/student/pages/labs/AccessControlLab'));
const ApiSecurityLab    = lazy(() => import('../features/student/pages/labs/ApiSecurityLab'));
const AutomationLab     = lazy(() => import('../features/student/pages/labs/AutomationLab'));
const MethodologyLab    = lazy(() => import('../features/student/pages/labs/MethodologyLab'));
const NetworkSecurityLab = lazy(() => import('../features/student/pages/labs/NetworkSecurityLab'));
const WlanSecurityLab   = lazy(() => import('../features/student/pages/labs/WlanSecurityLab'));
const AdEnumLab         = lazy(() => import('../features/student/pages/labs/AdEnumLab'));
const AttackPathsLab    = lazy(() => import('../features/student/pages/labs/AttackPathsLab'));

// Learning Blocks Demo
const LearningBlocksDemoPage = lazy(() => import('../features/student/pages/LearningBlocksDemoPage'));
// DEV-only App UI System reference page
const UiKitPage         = lazy(() => import('../features/student/pages/UiKitPage'));

// Tool full-screen pages
const TerminalToolPage    = lazy(() => import('../features/student/pages/tools/TerminalToolPage'));
const NetworkVizToolPage  = lazy(() => import('../features/student/pages/tools/NetworkVizToolPage'));

// Admin pages
const AdminDashboardPage= lazy(() => import('../features/admin/pages/AdminDashboardPage'));

// ─── Loading fallback ─────────────────────────────────────────────────────────
import { PageRouteReady, usePageDataReady } from '../shared/components/PageLoader';

import ADMIN_PATH from '@/shared/utils/adminPath';
import { HACKER_PROTOCOL_BOOTCAMP_ID } from '@/features/student/constants/bootcampIds';

// ─── Route wrapper ────────────────────────────────────────────────────────────
const Wrap = ({ children, scope }: { children: ReactNode; scope?: string }) => (
  <ErrorBoundary scope={scope}>
    <motion.div
      className="w-full flex-1 flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <Suspense fallback={null}>
        <PageRouteReady />
        {children}
      </Suspense>
    </motion.div>
  </ErrorBoundary>
);

// ─── Route guards ─────────────────────────────────────────────────────────────
const StudentOnly = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  usePageDataReady(!loading);
  if (loading) return null;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (user.isAdmin) return <Navigate to={`${ADMIN_PATH}/dashboard`} replace />;
  return <>{children}</>;
};

const AdminOnly = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  usePageDataReady(!loading);
  if (loading) return null;
  if (!user) return <Navigate to={`${ADMIN_PATH}?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (!user.isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const BootcampOverviewRoute = () => {
  const { bootcampId } = useParams<{ bootcampId: string }>();

  if (bootcampId === 'qose') {
    return (
      <Wrap scope="QOSE">
        <StudentOnly><QoseCoursePage /></StudentOnly>
      </Wrap>
    );
  }

  if (
    bootcampId === HACKER_PROTOCOL_BOOTCAMP_ID ||
    bootcampId === 'hpb'
  ) {
    return <Navigate to="/dashboard/labs" replace />;
  }

  return (
    <Wrap scope="Bootcamp">
      <StudentOnly><BootcampCoursePage /></StudentOnly>
    </Wrap>
  );
};

/**
 * StudentShellGate — gates the student AppShell chrome itself.
 *
 * Previously the dashboard shell (topbar/sidebar/bottom-nav, plus several
 * overlay hosts) mounted unconditionally because the route guard only wrapped
 * the leaf page content nested inside an already-mounted layout. That caused a
 * flash of the dashboard chrome for unauthenticated visitors navigating straight
 * to a /dashboard/* route — the guards redirected, but not before the shell
 * rendered a frame.
 *
 * By gating at the layout-element level we guarantee the dashboard chrome is
 * never mounted, not even for a single frame, unless the observer has a valid
 * authenticated user. While the auth session is still being restored the
 * full-screen boot PageLoader covers the whole viewport instead.
 */
const StudentShellGate = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  usePageDataReady(!loading);
  if (loading) return null;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (user.isAdmin) return <Navigate to={ADMIN_PATH} replace />;
  return <>{children}</>;
};

const AdminShellGate = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  usePageDataReady(!loading);
  if (loading) return null;
  if (!user) return <Navigate to={`${ADMIN_PATH}?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (!user.isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

// ─── Router ───────────────────────────────────────────────────────────────────
export const AppRouter = () => {
  const location = useLocation();

  return (
    <div className="min-h-dvh flex flex-col relative">
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>

        {/* ── Public marketing routes ─────────────────── */}
        <Route
          element={
            <PublicShell
              overlayHosts={
                <>
                  <ContactModalHost />
                  <ServiceRequestModalHost />
                  <ToolInstallModalHost />
                  <BootcampAccessModalHost />
                </>
              }
            />
          }
        >
          <Route path="/" element={<Wrap scope="Landing"><LandingPage /></Wrap>} />
          <Route path="/terms" element={<Wrap scope="Terms of Service"><TermsPage /></Wrap>} />

          {/* Legal & trust — declared before the /:handle catch-all */}
          <Route path="/privacy" element={<Wrap scope="Privacy Policy"><PrivacyPage /></Wrap>} />
          <Route path="/cookies" element={<Wrap scope="Cookie Policy"><CookiePolicyPage /></Wrap>} />
          <Route path="/security" element={<Wrap scope="Security & Responsible Disclosure"><SecurityPage /></Wrap>} />
          <Route path="/refund-policy" element={<Wrap scope="Refund & Cancellation Policy"><RefundPolicyPage /></Wrap>} />
          <Route path="/accessibility" element={<Wrap scope="Accessibility Statement"><AccessibilityPage /></Wrap>} />
          <Route path="/acceptable-use" element={<Wrap scope="Acceptable Use & Community Guidelines"><AcceptableUsePage /></Wrap>} />
          
          {/* Public marketing pages (formerly redirects to landing sections) */}
          <Route path="/hpb" element={<Wrap scope="HPB"><HpbPage /></Wrap>} />
          <Route path="/qose" element={<Wrap scope="QOSE"><QosePage /></Wrap>} />
          <Route path="/qose/payment/callback" element={<Wrap scope="QOSE Payment"><QosePaymentResultPage /></Wrap>} />
          <Route path="/learn" element={<Wrap scope="Learn"><LearnPage /></Wrap>} />
          <Route path="/courses" element={<Navigate to="/learn?tab=labs" replace />} />
          <Route path="/courses/:courseId" element={<Wrap scope="Lab"><CoursePage /></Wrap>} />
          <Route path="/services" element={<Wrap scope="Services"><ServicesPage /></Wrap>} />
          <Route path="/services/basic-web-application-pentest" element={<Wrap scope="Basic Pentest"><BasicPentestPage /></Wrap>} />
          <Route path="/services/standard-web-application-pentest" element={<Wrap scope="Standard Pentest"><StandardPentestPage /></Wrap>} />
          <Route path="/services/employee-cybersecurity-bootcamp" element={<Wrap scope="Employee Bootcamp"><EmployeeBootcampPage /></Wrap>} />
          <Route path="/leaderboard" element={<Wrap scope="Leaderboard"><LeaderboardPage /></Wrap>} />
          <Route path="/leaderboard/all" element={<Navigate to="/leaderboard" replace />} />
          <Route path="/tools" element={<Wrap scope="Tools"><ToolsIndexPage /></Wrap>} />
          <Route path="/about" element={<Wrap scope="About"><AboutPage /></Wrap>} />
          <Route path="/zero-day-market" element={<Wrap scope="Market"><MarketPage /></Wrap>} />
          <Route path="/blogs" element={<Wrap scope="Blogs"><BlogsPage /></Wrap>} />
          <Route path="/team" element={<Wrap scope="Team"><TeamPage /></Wrap>} />
          <Route path="/leadership" element={<Wrap scope="Leadership"><LeadershipPage /></Wrap>} />
          <Route path="/simulations" element={<Wrap scope="Simulations"><SimulationsPage /></Wrap>} />
          <Route path="/simulations/:slug" element={<Wrap scope="Simulation"><SimulationPage /></Wrap>} />
          <Route path="/cp" element={<Wrap scope="CyberPoints"><CyberCoinPage /></Wrap>} />
          <Route path="/contact" element={<Wrap scope="Contact"><ContactPage /></Wrap>} />
          <Route path="/faq" element={<Wrap scope="FAQ"><FaqPage /></Wrap>} />
          <Route path="/resources" element={<Wrap scope="Resources"><ResourcesPage /></Wrap>} />
          <Route path="/changelog" element={<Wrap scope="Changelog"><ChangelogPage /></Wrap>} />

          {/* Trust and utility pages — declared before the /:handle profile
              catch-all so static segments win the match */}
          <Route path="/credentials" element={<Wrap scope="Credentials"><CredentialsPage /></Wrap>} />
          <Route path="/status" element={<Wrap scope="System Status"><StatusPage /></Wrap>} />
          <Route path="/chain" element={<Wrap scope="QYVORA Chain"><ChainPage /></Wrap>} />
          <Route path="/status/:state" element={<Wrap scope="System Status"><SystemStatusRoutePage /></Wrap>} />
          <Route path="/sitemap" element={<Wrap scope="Sitemap"><SitemapPage /></Wrap>} />
          <Route path="/beta" element={<Wrap scope="Beta"><BetaPage /></Wrap>} />
          <Route path="/beta/qyvora-ai" element={<Wrap scope="QYVORA AI Beta"><QyvoraAiBetaPage /></Wrap>} />
          <Route path="/verify" element={<Wrap scope="Credential Verification"><VerifyPage /></Wrap>} />
          <Route path="/verify/:credentialId" element={<Wrap scope="Credential Verification"><VerifyPage /></Wrap>} />
          
          {/* Legacy slug redirect — "hacker-protocol-book" → "hacker-protocol-bootcamp" */}
          <Route path="/blogs/hacker-protocol-book" element={<Navigate to="/blogs/hacker-protocol-bootcamp" replace />} />

          {/* Blog post route (individual posts still accessible) */}
          <Route path="/blogs/:slug" element={<Wrap scope="Blog"><BlogPostPage /></Wrap>} />

          {/* Public profile route — captures /@handle and legacy /handle */}
          <Route path="/:handle" element={<Wrap scope="Profile"><PublicProfilePage /></Wrap>} />
        </Route>

        {/* ── Tool documentation routes (docs shell, not the public shell) ─ */}
        <Route element={<DocsShell />}>
          <Route path="/docs" element={<Wrap scope="Documentation Index"><DocsIndexPage /></Wrap>} />
          <Route path="/anansi" element={<Wrap scope="Anansi">{toolDoc('anansi')}</Wrap>} />
          <Route path="/toha3ee" element={<Wrap scope="Toha3ee">{toolDoc('toha3ee')}</Wrap>} />
          <Route path="/jabari" element={<Wrap scope="Jabari">{toolDoc('jabari')}</Wrap>} />
          <Route path="/aksum" element={<Wrap scope="Aksum">{toolDoc('aksum')}</Wrap>} />
          <Route path="/shaka" element={<Wrap scope="Shaka">{toolDoc('shaka')}</Wrap>} />
          <Route path="/nzinga" element={<Wrap scope="Nzinga">{toolDoc('nzinga')}</Wrap>} />
          <Route path="/sekhmet" element={<Wrap scope="Sekhmet">{toolDoc('sekhmet')}</Wrap>} />
          <Route path="/mansa" element={<Wrap scope="Mansa">{toolDoc('mansa')}</Wrap>} />
          <Route path="/amanirenas" element={<Wrap scope="Amanirenas">{toolDoc('amanirenas')}</Wrap>} />
          <Route path="/amina" element={<Wrap scope="Amina">{toolDoc('amina')}</Wrap>} />
          <Route path="/sundiata" element={<Wrap scope="Sundiata">{toolDoc('sundiata')}</Wrap>} />
          <Route path="/timbuktu" element={<Wrap scope="Timbuktu">{toolDoc('timbuktu')}</Wrap>} />
          <Route path="/kush" element={<Wrap scope="Kush">{toolDoc('kush')}</Wrap>} />
          <Route path="/imhotep" element={<Wrap scope="Imhotep">{toolDoc('imhotep')}</Wrap>} />
          <Route path="/qyvora-common" element={<Wrap scope="QYVORA Common">{toolDoc('qyvora-common')}</Wrap>} />
        </Route>

        {/* ── Auth routes ───────── */}
        <Route path="/login"           element={<Wrap scope="Login"><LoginPage /></Wrap>} />
        <Route path="/register"        element={<Wrap scope="Register"><RegisterPage /></Wrap>} />
        <Route path="/auth/callback"   element={<Wrap scope="Signing In"><AuthCallbackPage /></Wrap>} />
        <Route path="/change-password" element={<Wrap scope="Change Password"><ChangePasswordPage /></Wrap>} />
        <Route path={ADMIN_PATH}        element={<Wrap scope="Admin Login"><LoginPage /></Wrap>} />

        {/* ── Student routes ──────────────── */}
        {/* The AppShell (dashboard chrome) itself is gated through
            StudentShellGate so the topbar/sidebar/bottom-nav never mount
            for guests or while the session is still being restored — no
            dashboard flash for unauthenticated visitors. */}
        <Route element={<StudentShellGate><AppShell /></StudentShellGate>}>
          <Route path="/dashboard" element={<Wrap scope="Dashboard"><StudentOnly><DashboardPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/qose" element={<Wrap scope="QOSE Registration"><StudentOnly><QoseRegistrationPage /></StudentOnly></Wrap>} />
          
          {/* Learning Blocks Demo - Architecture showcase */}
          {import.meta.env.DEV && (
            <Route path="/dashboard/learning-blocks-demo" element={<Wrap scope="Learning Blocks Demo"><StudentOnly><LearningBlocksDemoPage /></StudentOnly></Wrap>} />
          )}
          {import.meta.env.DEV && (
            <Route path="/dashboard/ui-kit" element={<Wrap scope="UI Kit"><StudentOnly><UiKitPage /></StudentOnly></Wrap>} />
          )}
          
          <Route path="/dashboard/bootcamps" element={<Navigate to="/dashboard/labs" replace />} />
          <Route path="/dashboard/bootcamps/:bootcampId" element={<BootcampOverviewRoute />} />
          <Route path="/dashboard/bootcamps/:bootcampId/modules/:moduleId/rooms/:roomId" element={<Wrap scope="Bootcamp Room"><StudentOnly><BootcampRoomPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId"  element={<Wrap scope="Bootcamp Room"><StudentOnly><BootcampRoomPage /></StudentOnly></Wrap>} />

          <Route path="/dashboard/courses" element={<Navigate to="/dashboard/labs" replace />} />
          <Route path="/dashboard/courses/:courseId" element={<Wrap scope="Course"><StudentOnly><CourseLessonPage /></StudentOnly></Wrap>} />

          <Route path="/dashboard/marketplace"   element={<Wrap scope="Market"><StudentOnly><MarketplacePage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/wallet"       element={<Wrap scope="Wallet"><StudentOnly><WalletPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/earn"         element={<Wrap scope="Earn CP"><StudentOnly><EarnPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/shop"         element={<Wrap scope="CP Shop"><StudentOnly><ShopPage /></StudentOnly></Wrap>} />

          <Route path="/dashboard/profile"       element={<Wrap scope="Profile"><StudentOnly><ProfilePage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/profile/:username" element={<Wrap scope="Profile"><StudentOnly><ProfilePage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/certificates" element={<Wrap scope="Certificates"><StudentOnly><CertificatesPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/notifications" element={<Wrap scope="Notifications"><StudentOnly><NotificationsPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/settings"      element={<Wrap scope="Settings"><StudentOnly><SettingsPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/settings/:section" element={<Wrap scope="Settings"><StudentOnly><SettingsPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/competitive"  element={<Wrap scope="Competitive"><StudentOnly><CompetitivePage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/networks"    element={<Wrap scope="Networks"><StudentOnly><NetworksPage /></StudentOnly></Wrap>} />

          {/* Lab routes */}
          <Route path="/dashboard/labs" element={<Wrap scope="Attack Labs"><StudentOnly><LabsPage /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/privesc" element={<Wrap scope="Privesc Lab"><StudentOnly><PrivescLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/passwords" element={<Wrap scope="Password Lab"><StudentOnly><PasswordLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/sql-injection" element={<Wrap scope="SQL Injection Lab"><StudentOnly><SqlInjectionLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/osint" element={<Wrap scope="OSINT Lab"><StudentOnly><OsintLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/kill-chain" element={<Wrap scope="Kill Chain Lab"><StudentOnly><KillChainLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/web-access-control" element={<Wrap scope="Access Control Lab"><StudentOnly><AccessControlLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/api-security" element={<Wrap scope="API Security Lab"><StudentOnly><ApiSecurityLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/automation" element={<Wrap scope="Automation Lab"><StudentOnly><AutomationLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/methodology" element={<Wrap scope="Methodology Lab"><StudentOnly><MethodologyLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/network-security" element={<Wrap scope="Network Security Lab"><StudentOnly><NetworkSecurityLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/wlan-security" element={<Wrap scope="Wireless Security Lab"><StudentOnly><WlanSecurityLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/ad-enum" element={<Wrap scope="AD Enumeration Lab"><StudentOnly><AdEnumLab /></StudentOnly></Wrap>} />
          <Route path="/dashboard/labs/attack-paths" element={<Wrap scope="Attack Paths Lab"><StudentOnly><AttackPathsLab /></StudentOnly></Wrap>} />

          {/* Legacy redirects */}
          <Route path="/bootcamps"        element={<Navigate to="/dashboard/labs" replace />} />
          <Route path="/marketplace"      element={<Navigate to="/dashboard/marketplace" replace />} />
          <Route path="/profile"          element={<Navigate to="/dashboard/profile" replace />} />
          <Route path="/notifications"    element={<Navigate to="/dashboard/notifications" replace />} />
          <Route path="/settings"         element={<Navigate to="/dashboard/settings" replace />} />
        </Route>

        {/* ── Tool full-screen pages (no layout chrome) ──────── */}
        <Route path="/dashboard/tools/terminal" element={<Wrap scope="Terminal Tool"><StudentOnly><TerminalToolPage /></StudentOnly></Wrap>} />
        <Route path="/dashboard/tools/network-visualizer" element={<Wrap scope="Network Visualizer Tool"><StudentOnly><NetworkVizToolPage /></StudentOnly></Wrap>} />

        {/* ── Admin routes ───────────────────────────────────────────────── */}
        <Route element={<AdminShellGate><AdminLayout /></AdminShellGate>}>
          <Route path={`${ADMIN_PATH}/dashboard`} element={<Wrap scope="Admin Dashboard"><AdminOnly><AdminDashboardPage /></AdminOnly></Wrap>} />
        </Route>

        {/* Catch-all 404 for any other invalid routes */}
        <Route path="*" element={<Wrap><NotFoundPage /></Wrap>} />

      </Routes>
    </AnimatePresence>
  </div>
  );
};


