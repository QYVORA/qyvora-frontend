import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Home,
  BookOpen,
  Award,
  Swords,
  User,
  Settings,
  LogOut,
  X,
  ChevronDown,
  Flame,
  Coins,
  Terminal,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/core/contexts/AuthContext';
import { useScrollLock } from '@/core/hooks/useScrollLock';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import useStudentOverview from '@/features/student/hooks/useStudentOverview';
import { Logo } from '@/shared/components/brand';
import { AUTH_ROUTES, STUDENT_ROUTES } from '@/shared/config/routes';
import { Avatar } from '@/shared/components/ui';
import { CompactStatCard } from '@/shared/components/ui/CompactStatCard';
import { formatCompact } from '@/shared/utils/formatCompact';
import { extractCpBalance } from '@/shared/utils/cpBalance';
import { cn } from '@/shared/utils/cn';

interface NavChild {
  key: string;
  label: string;
  to: string;
  badgeKey?: 'notifications';
}

interface NavRow {
  key: string;
  label: string;
  icon: React.ElementType;
  to?: string;
  children?: NavChild[];
}

const NAV_ROWS: NavRow[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    to: STUDENT_ROUTES.dashboard,
  },
  {
    key: 'labs',
    label: 'Labs',
    icon: BookOpen,
    to: STUDENT_ROUTES.labs,
  },
  {
    key: 'practice',
    label: 'Practice',
    icon: Swords,
    children: [
      { key: 'bootcamp', label: 'Bootcamp', to: STUDENT_ROUTES.bootcamps },
      { key: 'competitive', label: 'Competitive', to: STUDENT_ROUTES.competitive },
    ],
  },
  {
    key: 'certificates',
    label: 'Certificates',
    icon: Award,
    to: STUDENT_ROUTES.certificates,
  },
  {
    key: 'cp',
    label: 'CP',
    icon: Coins,
    children: [
      { key: 'earn', label: 'Earn', to: STUDENT_ROUTES.earn },
      { key: 'shop', label: 'Shop', to: STUDENT_ROUTES.shop },
      { key: 'wallet', label: 'Wallet', to: STUDENT_ROUTES.wallet },
      { key: 'marketplace', label: 'Marketplace', to: STUDENT_ROUTES.marketplace },
    ],
  },
  {
    key: 'develop',
    label: 'Develop',
    icon: Terminal,
    children: [
      { key: 'networks', label: 'Network', to: STUDENT_ROUTES.networks },
      { key: 'terminal', label: 'Terminal', to: STUDENT_ROUTES.terminal },
    ],
  },
  {
    key: 'account',
    label: 'Account',
    icon: User,
    children: [
      { key: 'profile', label: 'Profile', to: STUDENT_ROUTES.profile },
      { key: 'notifications', label: 'Notifications', to: STUDENT_ROUTES.notifications, badgeKey: 'notifications' },
      { key: 'settings', label: 'Settings', to: STUDENT_ROUTES.settings },
    ],
  },
];

const ACCOUNT_ITEMS = [
  { key: 'profile', label: 'View Profile', icon: User, to: STUDENT_ROUTES.profile },
  { key: 'settings', label: 'Settings', icon: Settings, to: STUDENT_ROUTES.settings },
] as const;

const matchesPath = (pathname: string, to: string) => {
  if (to === STUDENT_ROUTES.dashboard) return pathname === STUDENT_ROUTES.dashboard;
  return pathname === to || pathname.startsWith(`${to}/`);
};

interface StudentSidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

/**
 * StudentSidebar — Mobile-only sidebar for student dashboard
 *
 * Mobile (<lg): Full-screen overlay sidebar
 * - Opens from hamburger in topbar
 * - Full viewport width and height
 * - Close X button, backdrop click, navigation selection, or Escape key
 * - User profile section with avatar, name, rank
 * - Three statistics cards: Streak, CP Points, Rank
 * - Expandable navigation rows that preserve the app's real groups
 * - User row toggles an account card with profile, settings and logout
 *
 * Desktop (lg+): Hidden - desktop uses horizontal topbar navigation
 */
const StudentSidebar: React.FC<StudentSidebarProps> = ({
  isMobileOpen = false,
  onMobileClose,
}) => {
  const { user, logout } = useAuth();
  const { addToast, clearToasts } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(() => new Set());
  const sidebarRef = useRef<HTMLElement>(null);

  useScrollLock(isMobileOpen);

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

  useEffect(() => {
    if (!isMobileOpen) {
      setAccountOpen(false);
    }
  }, [isMobileOpen]);

  useEffect(() => {
    if (!isMobileOpen) return;
    setExpandedRows((prev) => {
      const next = new Set(prev);
      NAV_ROWS.forEach((row) => {
        if (row.children?.some((child) => matchesPath(location.pathname, child.to))) {
          next.add(row.key);
        }
      });
      return next;
    });
  }, [isMobileOpen, location.pathname]);

  useEffect(() => {
    if (!isMobileOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onMobileClose?.();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isMobileOpen, onMobileClose]);

  useEffect(() => {
    if (!isMobileOpen) return undefined;
    const panel = sidebarRef.current;
    if (!panel) return undefined;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusableElements = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

    getFocusableElements()[0]?.focus();

    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleTab);
    return () => {
      window.removeEventListener('keydown', handleTab);
      previouslyFocused?.focus();
    };
  }, [isMobileOpen]);

  const handleLogout = async () => {
    await logout();
    clearToasts();
    addToast('Signed out successfully.', 'info');
    navigate(AUTH_ROUTES.login);
    onMobileClose?.();
  };

  const isPathActive = useCallback(
    (to: string) => matchesPath(location.pathname, to),
    [location.pathname],
  );

  const isRowActive = useCallback(
    (row: NavRow) => {
      if (row.to) return isPathActive(row.to);
      return Boolean(row.children?.some((child) => isPathActive(child.to)));
    },
    [isPathActive],
  );

  const toggleRow = (key: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const rankName = overview?.xpSummary?.progression?.rank ?? user?.rank ?? null;
  const userDisplayName = user?.username || user?.email || 'User';
  const streakDays = overview?.xpSummary?.streakDays;
  const streakValue =
    typeof streakDays === 'number' && Number.isFinite(streakDays) ? streakDays : null;
  const overviewCp = extractCpBalance(overview?.xpSummary);
  const cpValue = typeof user?.cp === 'number' ? user.cp : overviewCp;
  const rankDisplay = rankName || '-';

  const statCards = [
    { key: 'streak', label: 'Streak', value: streakValue ?? '-', icon: Flame, accent: true, isRank: false },
    { key: 'cp', label: 'Points', value: typeof cpValue === 'number' && Number.isFinite(cpValue) ? formatCompact(cpValue) : '-', icon: Coins, accent: false, isRank: false },
    { key: 'rank', label: 'Rank', value: rankDisplay, icon: Trophy, accent: false, isRank: true },
  ];

  const handleNavClick = () => {
    if (isMobileOpen) {
      onMobileClose?.();
    }
  };

  const renderUserRow = () => (
    <button
      type="button"
      onClick={() => setAccountOpen((open) => !open)}
      aria-expanded={accountOpen}
      aria-controls="mobile-account-panel"
      className="flex min-h-[60px] w-full items-center gap-[14px] rounded-md px-2 text-left transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
    >
      <Avatar name={userDisplayName} size={60} shape="square" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[24px] font-bold leading-tight text-text-primary">
          {userDisplayName}
        </span>
        <span className="mt-0.5 block truncate text-[16px] leading-tight text-text-muted">
          {rankDisplay}
        </span>
      </span>
      <ChevronDown
        className={cn(
          'h-6 w-6 shrink-0 text-text-muted transition-transform duration-150',
          accountOpen && 'rotate-180',
        )}
        aria-hidden="true"
      />
    </button>
  );

  const renderNavRow = (row: NavRow) => {
    const Icon = row.icon;
    const active = isRowActive(row);
    const hasChildren = Boolean(row.children?.length);
    const expanded = expandedRows.has(row.key);
    const rowClass = cn(
      'flex min-h-[64px] w-full items-center gap-5 rounded-md px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
      active ? 'bg-accent/10 text-accent' : 'text-text-primary hover:bg-surface-raised',
    );
    const labelClass = 'flex-1 truncate text-[20px] font-semibold';

    if (!hasChildren && row.to) {
      return (
        <NavLink
          key={row.key}
          to={row.to}
          end={row.to === STUDENT_ROUTES.dashboard}
          onClick={handleNavClick}
          className={rowClass}
        >
          <Icon className="h-[26px] w-[26px] shrink-0 text-accent" strokeWidth={2} aria-hidden="true" />
          <span className={labelClass}>{row.label}</span>
        </NavLink>
      );
    }

    return (
      <div key={row.key}>
        <button
          type="button"
          onClick={() => toggleRow(row.key)}
          aria-expanded={expanded}
          aria-controls={`mobile-nav-${row.key}`}
          className={rowClass}
        >
          <Icon className="h-[26px] w-[26px] shrink-0 text-accent" strokeWidth={2} aria-hidden="true" />
          <span className={labelClass}>{row.label}</span>
          <ChevronDown
            className={cn(
              'h-6 w-6 shrink-0 text-text-muted transition-transform duration-150',
              expanded && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </button>

        {expanded && row.children?.length ? (
          <ul id={`mobile-nav-${row.key}`} className="mt-1 space-y-1">
            {row.children.map((child) => {
              const childActive = isPathActive(child.to);
              return (
                <li key={child.key}>
                  <NavLink
                    to={child.to}
                    onClick={handleNavClick}
                    className={cn(
                      'flex min-h-[56px] items-center gap-3 rounded-md pl-[46px] pr-3 text-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                      childActive
                        ? 'bg-accent/10 font-medium text-accent'
                        : 'text-text-secondary hover:bg-surface-raised hover:text-text-primary',
                    )}
                  >
                    <span className="flex-1 truncate">{child.label}</span>
                    {child.badgeKey === 'notifications' && unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-medium tabular-nums text-on-accent">
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    );
  };

  const renderAccountPanel = () => (
    <div className="px-5 pb-1 pt-2">
      <div className="rounded-md border border-border-subtle bg-surface p-2">
        {ACCOUNT_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.key}
              to={item.to}
              onClick={handleNavClick}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[64px] items-center gap-5 rounded-md px-2 text-[20px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                  isActive ? 'text-accent' : 'text-text-primary hover:bg-surface-raised',
                )
              }
            >
              <Icon className="h-[26px] w-[26px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span className="flex-1 truncate">{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[64px] w-full items-center gap-5 rounded-md px-2 text-left text-[20px] font-medium text-text-primary transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
        >
          <LogOut className="h-[26px] w-[26px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span className="flex-1 truncate">Log Out</span>
        </button>
      </div>
    </div>
  );

  const renderSidebarContent = () => (
    <>
      <div className="flex h-[120px] shrink-0 items-center justify-between px-5">
        <Link
          to="/dashboard"
          onClick={handleNavClick}
          aria-label="QYVORA dashboard"
          className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Logo variant="mark" size="lg" color="var(--color-text-primary)" />
        </Link>

        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Close menu"
          className="flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
        >
          <X className="h-7 w-7" aria-hidden="true" />
        </button>
      </div>

      <div className="custom-scrollbar sidebar-scroll flex-1 overflow-y-auto pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="px-5 pt-2">{renderUserRow()}</div>

        <div id="mobile-account-panel">
          <AnimatePresence initial={false}>
            {accountOpen && (
              <motion.div
                key="mobile-account-panel-content"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                {renderAccountPanel()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 grid grid-cols-[repeat(3,minmax(0,1fr))] gap-3 px-5">
          {statCards.map(({ key, label, value, icon: Icon, accent, isRank }) => (
            <CompactStatCard
              key={key}
              label={label}
              value={value}
              icon={<Icon aria-hidden="true" />}
              accent={accent}
              isRank={isRank}
            />
          ))}
        </div>

        <p className="mb-3 mt-7 px-6 text-[14px] text-text-muted">Menu</p>

        <nav aria-label="Primary" className="px-3">
          {NAV_ROWS.map(renderNavRow)}
        </nav>
      </div>
    </>
  );

  const mobileSidebar = isMobileOpen && (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-sheet-overlay bg-canvas/80 lg:hidden"
        onClick={onMobileClose}
        aria-hidden="true"
      />

      {/* Full-screen sidebar — intentionally covers the topbar on mobile. */}
      <aside
        ref={sidebarRef}
        className="fixed inset-0 z-sheet flex h-dvh w-full flex-col overflow-hidden bg-canvas pt-[var(--app-safe-top,0px)] lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        tabIndex={-1}
      >
        {renderSidebarContent()}
      </aside>
    </>
  );

  return (
    <>
      {mobileSidebar}
    </>
  );
};

StudentSidebar.displayName = 'StudentSidebar';

export default React.memo(StudentSidebar);
