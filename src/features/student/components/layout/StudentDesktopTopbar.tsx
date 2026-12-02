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
import useStudentOverview from '@/features/student/hooks/useStudentOverview';
import { extractCpBalance } from '@/shared/utils/cpBalance';
import SiteTopbar from '@/shared/components/layout/SiteTopbar';
import type { NavItem } from '@/shared/components/layout/SiteTopbar';
import AvatarMenu from '@/shared/components/layout/AvatarMenu';
import { topbarTileClass } from '@/shared/components/layout/topbarStyles';
import StudentSearchDialog from './StudentSearchDialog';
import terminalEmblem from '@/assets/simulations/terminal-emblem.png';
import networkHubIcon from '@/assets/simulations/network-hub-icon.png';
import TopbarSearch from './TopbarSearch';

interface StudentDesktopTopbarProps {
  onMobileMenuOpen?: () => void;
  mobileMenuOpen?: boolean;
}

const CP_ROUTES = [
  '/dashboard/earn',
  '/dashboard/shop',
  '/dashboard/wallet',
  '/dashboard/marketplace',
] as const;

const DASHBOARD_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: Home },
  { key: 'labs', label: 'Labs', to: '/dashboard/labs', icon: BookOpen },
  {
    key: 'practice',
    label: 'Practice',
    icon: Swords,
    children: [
      { label: 'Bootcamp', to: '/dashboard/bootcamps', icon: ShieldCheck },
      { label: 'Competitive', to: '/dashboard/competitive', icon: Swords },
    ],
  },
  { key: 'certificates', label: 'Certificates', to: '/dashboard/certificates', icon: Award },
  {
    key: 'cp',
    label: 'CP',
    icon: Coins,
    children: [
      { label: 'Earn', to: '/dashboard/earn', icon: Coins },
      { label: 'Shop', to: '/dashboard/shop', icon: ShoppingBag },
      { label: 'Wallet', to: '/dashboard/wallet', icon: Wallet },
      { label: 'Marketplace', to: '/dashboard/marketplace', icon: Store },
    ],
  },
  {
    key: 'develop',
    label: 'Develop',
    icon: TerminalIcon,
    children: [
      { label: 'Network', to: '/dashboard/networks', image: networkHubIcon, imageAlt: 'QYVORA network hub icon' },
      { label: 'Terminal', to: '/dashboard/tools/terminal', image: terminalEmblem, imageAlt: 'QYVORA terminal emblem' },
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
    return pathname.startsWith('/dashboard/labs') || pathname.startsWith('/dashboard/courses');
  }
  if (item.key === 'practice') {
    return pathname.startsWith('/dashboard/bootcamps') || pathname.startsWith('/dashboard/competitive');
  }
  if (item.key === 'develop') {
    return pathname.startsWith('/dashboard/networks') || pathname.startsWith('/dashboard/tools');
  }
  if (item.key === 'dashboard') return pathname === '/dashboard';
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
        logoTo="/dashboard"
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
