import { useCallback, useState, useEffect, type FC, type ReactNode } from 'react';
import { Outlet, useLocation, useMatch } from 'react-router-dom';
import StudentDesktopTopbar from '@/features/student/components/layout/StudentDesktopTopbar';
import StudentSidebar from '@/features/student/components/layout/StudentSidebar';
import UsernameChangeModal from '@/features/student/profile/components/UsernameChangeModal';
import ConsentBanner from '@/shared/components/ConsentBanner';
import TopStrip from '@/shared/components/layout/TopStrip';
import { TerminalWrapper } from '@/shared/components/learning/TerminalWrapper';
import { SimulationProvider } from '@/features/student/components/simulations';
import NetworkBuilder from '@/features/student/components/tools/NetworkBuilder';
import PwaStatus from '@/shared/components/layout/PwaStatus';
import type { TerminalContext } from '@/features/student/components/SimulatedTerminal/types';
import { recordRecentLearningPath } from '@/features/student/utils/savedLabs';

/**
 * AppShell — the student application shell.
 *
 * Desktop (lg+): Horizontal topbar navigation (TryHackMe-style)
 * - All pages show the horizontal topbar with primary navigation
 * - No left sidebar on desktop
 * - Full-width content area
 * 
 * Mobile (<lg): Topbar with hamburger + full-screen overlay sidebar
 * - Hamburger menu opens full-screen mobile sidebar
 * - Sidebar has collapsible sections for Practice, CP, Develop and Account
 * 
 * Learning pages use the same topbar on every viewport; no second desktop rail
 * or bottom navigation is mounted here.
 *
 * Shell behaviours: SimulationProvider, terminal/IDE/network window-event
 * triggers, Ctrl+` toggle and PWA status host.
 */
interface AppShellProps {
  featureNotice?: ReactNode;
  featureNoticeDismissLabel?: string;
}

const AppShell: FC<AppShellProps> = ({
  featureNotice,
  featureNoticeDismissLabel = 'Dismiss notice',
}) => {
  const { pathname } = useLocation();
  const roomMatch = useMatch('/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId');
  const roomMatchLegacy = useMatch('/dashboard/bootcamps/:bootcampId/modules/:moduleId/rooms/:roomId');
  const courseMatch = useMatch('/dashboard/courses/:courseId');
  const labMatch = useMatch('/dashboard/labs/:labType');
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [networkVizOpen, setNetworkVizOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [featureDismissed, setFeatureDismissed] = useState(false);

  useEffect(() => {
    recordRecentLearningPath(pathname);
  }, [pathname]);

  useEffect(() => {
    const handler = () => setTerminalOpen(true);
    window.addEventListener('qyvora:open-terminal', handler);
    return () => window.removeEventListener('qyvora:open-terminal', handler);
  }, []);

  useEffect(() => {
    const handler = () => setNetworkVizOpen(true);
    window.addEventListener('qyvora:open-network-visualizer', handler);
    return () => window.removeEventListener('qyvora:open-network-visualizer', handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const terminalContext: TerminalContext = roomMatch
    ? { type: 'bootcamp', bootcampId: roomMatch.params.bootcampId, phaseId: roomMatch.params.phaseId, roomId: roomMatch.params.roomId }
    : roomMatchLegacy
    ? { type: 'bootcamp', bootcampId: roomMatchLegacy.params.bootcampId, phaseId: `phase${roomMatchLegacy.params.moduleId}`, roomId: roomMatchLegacy.params.roomId }
    : courseMatch
    ? { type: 'course', courseId: courseMatch.params.courseId }
    : labMatch
    ? { type: 'lab', labId: String(labMatch.params.labType || '') }
    : { type: 'dashboard' };

  // Every page uses the dashboard topbar. Mobile opens the overlay sidebar from it.
  // Height comes from --app-topbar-h (64px mobile / 80px desktop, set by the app scope).
  const topbarPadding = 'pt-[calc(var(--app-topbar-h,4rem)+var(--app-safe-top,0px))]';

  return (
    <SimulationProvider>
      <div className="bg-canvas min-h-dvh">
        {/* Shared dashboard topbar for every page, including learning workspaces. */}
        <StudentDesktopTopbar
          onMobileMenuOpen={() => setMobileSidebarOpen(true)}
          mobileMenuOpen={mobileSidebarOpen}
        />
        
        {/* Mobile Sidebar - Only visible when open on mobile (<lg) */}
        <StudentSidebar
          isMobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />
        
        <div
          id="main-content"
          className={topbarPadding}
        >
          {featureNotice && !featureDismissed && (
            <TopStrip
              type="coming-soon"
              onDismiss={() => setFeatureDismissed(true)}
              dismissLabel={featureNoticeDismissLabel}
            >
              {featureNotice}
            </TopStrip>
          )}
          <Outlet />
        </div>
        <PwaStatus />
        <ConsentBanner />
        <UsernameChangeModal />

        {/* Full terminal modal — for standalone terminal access */}
        <TerminalWrapper
          open={terminalOpen}
          onOpenChange={setTerminalOpen}
          context={terminalContext}
          mode="modal"
        />

        <NetworkBuilder open={networkVizOpen} onOpenChange={setNetworkVizOpen} />
      </div>
    </SimulationProvider>
  );
};

export default AppShell;
