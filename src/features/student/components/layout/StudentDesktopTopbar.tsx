import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Coins,
  Home,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Swords,
  Terminal as TerminalIcon,
  Wallet,
} from 'lucide-react';
import request from '@/core/services/request';
import { useAuth } from '@/core/contexts/AuthContext';
import useStudentOverview from '@/features/student/overview/hooks/useStudentOverview';
import { extractCpBalance } from '@/shared/utils/cpBalance';
import SiteTopbar from '@/shared/components/layout/SiteTopbar';
import type { NavItem } from '@/shared/components/layout/SiteTopbar';
import AvatarMenu from '@/shared/components/layout/AvatarMenu';
import { topbarTileClass } from '@/shared/components/layout/topbarStyles';
import { STUDENT_ROUTES } from '@/shared/config/routes';
import StudentSearchDialog from './StudentSearchDialog';
import terminalEmblem from '@/assets/simulations/terminal-emblem.png';
import networkHubIcon from '@/assets/simulations/network-hub-icon.png';
import cpEmblem from '@/assets/branding/logos/cp-emblem.webp';
import { BOOTCAMP_BRANDING } from '@/shared/constants/bootcampBranding';
import TopbarSearch from './TopbarSearch';

interface StudentDesktopTopbarProps {
  onMobileMenuOpen?: () => void;
  mobileMenuOpen?: boolean;
}

const CP_ROUTES = [
  STUDENT_ROUTES.earn,
  STUDENT_ROUTES.shop,
  STUDENT_ROUTES.wallet,
  STUDENT_ROUTES.marketplace,
] as const;

const DASHBOARD_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', to: STUDENT_ROUTES.dashboard, icon: Home },
  { key: 'labs', label: 'Labs', to: STUDENT_ROUTES.labs, icon: BookOpen },
  {
    key: 'practice',
    label: 'Practice',
    icon: Swords,
    children: [
      {
        label: 'Bootcamp',
        to: STUDENT_ROUTES.bootcamps,
        icon: ShieldCheck,
        image: BOOTCAMP_BRANDING.hpb.logo,
        imageAlt: BOOTCAMP_BRANDING.hpb.logoAlt,
      },
      { label: 'Competitive', to: STUDENT_ROUTES.competitive, icon: Swords },
    ],
  },
  { key: 'certificates', label: 'Certificates', to: STUDENT_ROUTES.certificates, icon: Award },
  {
    key: 'cp',
    label: 'CP',
    icon: Coins,
    image: cpEmblem,
    children: [
      { label: 'Earn', to: STUDENT_ROUTES.earn, icon: Coins, image: cpEmblem, imageAlt: 'CyberPoints logo' },
      { label: 'Shop', to: STUDENT_ROUTES.shop, icon: ShoppingBag, image: cpEmblem, imageAlt: 'CyberPoints logo' },
      { label: 'Wallet', to: STUDENT_ROUTES.wallet, icon: Wallet, image: cpEmblem, imageAlt: 'CyberPoints logo' },
      { label: 'Marketplace', to: STUDENT_ROUTES.marketplace, icon: Store, image: cpEmblem, imageAlt: 'CyberPoints logo' },
    ],
  },
  {
    key: 'develop',
    label: 'Develop',
    icon: TerminalIcon,
    children: [
      { label: 'Network', to: STUDENT_ROUTES.networks, image: networkHubIcon, imageAlt: 'QYVORA network hub icon' },
      { label: 'Terminal', to: STUDENT_ROUTES.terminal, image: terminalEmblem, imageAlt: 'QYVORA terminal emblem' },
    ],
  },
];

const matchesRoute = (pathname: string, to: string) =>
  pathname === to || pathname.startsWith(`${to}/`);

const isActive = (item: NavItem, pathname: string) => {
  if (item.key === 'cp') {
    return CP_ROUTES.some((route) => matchesRoute(pathname, route));
  }
  if (item.key === 'labs') {
    return matchesRoute(pathname, STUDENT_ROUTES.labs) || matchesRoute(pathname, STUDENT_ROUTES.courses);
  }
  if (item.key === 'practice') {
    return matchesRoute(pathname, STUDENT_ROUTES.bootcamps) || matchesRoute(pathname, STUDENT_ROUTES.competitive);
  }
  if (item.key === 'develop') {
    return (
      matchesRoute(pathname, STUDENT_ROUTES.networks) ||
      matchesRoute(pathname, STUDENT_ROUTES.terminal) ||
      matchesRoute(pathname, STUDENT_ROUTES.networkVisualizer)
    );
  }
  if (item.key === 'dashboard') return pathname === STUDENT_ROUTES.dashboard;
  return pathname.startsWith(item.to ?? '');
};

/**
 * StudentDesktopTopbar — thin dashboard wrapper around the shared SiteTopbar.
 * Dashboard items + search/notifications/account cluster only.
 */
const StudentDesktopTopbar: React.FC<StudentDesktopTopbarProps> = ({
  onMobileMenuOpen,
  mobileMenuOpen = false,
}) => {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const { data: overview } = useStudentOverview();

  useEffect(() => {
    let mounted = true;
    request.get('/notifications')
      .then((res) => {
        if (!mounted) return;
        const items = Array.isArray(res.data) ? res.data : [];
        setUnread((items).filter((n: { read?: boolean }) => !n.read).length);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const stats = {
    streakDays: overview?.xpSummary?.streakDays ?? 0,
    cp: extractCpBalance(overview?.xpSummary) ?? user?.cp ?? 0,
    rank: overview?.xpSummary?.progression?.rank ?? user?.rank ?? 'Candidate',
  };

  return (
    <>
      <SiteTopbar
        items={DASHBOARD_ITEMS}
        activeMatcher={isActive}
        onMobileMenuOpen={onMobileMenuOpen}
        mobileMenuOpen={mobileMenuOpen}
        logoTo={STUDENT_ROUTES.dashboard}
        logoLabel="QYVORA dashboard"
        logoSize="sm"
        rightSlot={
          <>
            <div className="hidden xl:block">
              <TopbarSearch />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              aria-controls="student-search-results"
              title="Search Labs"
              className={`${topbarTileClass} xl:hidden`}
            >
              <Search className="h-6 w-6 shrink-0" aria-hidden="true" />
            </button>
            <AvatarMenu unread={unread} stats={stats} />
          </>
        }
      />
      <StudentSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
};

export default StudentDesktopTopbar;
