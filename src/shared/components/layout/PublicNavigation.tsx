import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  Binary,
  BookOpen,
  Boxes,
  Briefcase,
  Bug,
  ChevronDown,
  CircleUserRound,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LayoutGrid,
  Library,
  LogOut,
  Mail,
  Network,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  Trophy,
  User,
  Wrench,
} from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import PwaInstallButton from '@/shared/components/ui/PwaInstallButton';
import { Avatar } from '@/shared/components/ui';
import { Logo } from '@/shared/components/brand';
import { cn } from '@/shared/utils/cn';
import {
  TOOLS,
  TOOL_DOMAIN_LABELS,
  TOOL_DOMAIN_ORDER,
  type ToolDomain,
} from '@/features/marketing/data/tools/registry';
import { getToolReadiness } from '@/features/marketing/data/products/registry';
import { useAuth } from '@/core/contexts/AuthContext';
import { useToast } from '@/core/contexts/ToastContext';
import { AUTH_ROUTES, PUBLIC_ROUTES, STUDENT_ROUTES } from '@/shared/config/routes';
import SiteTopbar from './SiteTopbar';
import type { NavChild, NavItem } from './SiteTopbar';
import MobileMenu from './MobileMenu';
import AvatarMenu from './AvatarMenu';
import { PUBLIC_AI_LINK } from './publicNav';
import { isNavItemActive } from './NavDropdown';
import terminalEmblem from '@/assets/simulations/terminal-emblem.png';
import cpEmblem from '@/assets/branding/logos/cp-emblem.webp';
import { BOOTCAMP_BRANDING } from '@/shared/constants/bootcampBranding';

const TOOL_DOMAIN_ICONS: Record<ToolDomain, LucideIcon> = {
  'web-osint': Globe,
  'network-directory': Network,
  'binary-fuzzing': Binary,
  mobile: Smartphone,
  infrastructure: Server,
  shared: Boxes,
};

const titleCase = (value: string): string =>
  value
    .split('-')
    .map((part) => {
      const lower = part.toLowerCase();
      if (lower === 'qyvora') return 'QYVORA';
      return `${lower.charAt(0).toUpperCase()}${lower.slice(1)}`;
    })
    .join(' ');

const TOOL_CHILDREN: NavChild[] = [
  { label: 'All tools', to: PUBLIC_ROUTES.tools, icon: Wrench },
  ...TOOL_DOMAIN_ORDER.filter((domain) => domain !== 'shared').flatMap((domain): NavChild[] => {
    const tools = TOOLS.filter(
      (tool) => tool.domain === domain && getToolReadiness(tool.slug) !== 'INTERNAL',
    );
    if (tools.length === 0) return [];
    return [{
      key: domain,
      label: TOOL_DOMAIN_LABELS[domain],
      icon: TOOL_DOMAIN_ICONS[domain],
      children: tools.map((tool) => {
        const label = titleCase(tool.name);
        return {
          label,
          to: tool.path,
          description: tool.summary,
          image: tool.logo,
          imageAlt: `${label} logo`,
        };
      }),
    }];
  }),
];

const LEARN_CHILDREN: NavChild[] = [
  {
    key: 'bootcamps',
    label: 'Bootcamps',
    to: PUBLIC_ROUTES.learnBootcamps,
    icon: GraduationCap,
    description: 'Compare HPB and QOSE.',
    children: [
      {
        label: 'HPB Bootcamp',
        to: PUBLIC_ROUTES.bootcamp,
        image: BOOTCAMP_BRANDING.hpb.logo,
        imageAlt: BOOTCAMP_BRANDING.hpb.logoAlt,
        description: 'Hacker Protocol Bootcamp',
      },
      {
        label: 'QOSE Bootcamp',
        to: PUBLIC_ROUTES.qose,
        image: BOOTCAMP_BRANDING.qose.logo,
        imageAlt: BOOTCAMP_BRANDING.qose.logoAlt,
        description: 'QYVORA Offensive Security Engineer Bootcamp',
      },
    ],
  },
  {
    label: 'Simulations',
    to: PUBLIC_ROUTES.simulations,
    image: terminalEmblem,
    imageAlt: 'QYVORA terminal emblem',
    description: 'Practise in browser-based attack simulations.',
  },
  { label: 'Labs', to: PUBLIC_ROUTES.labs, icon: Bug, description: 'Hands-on labs and challenges.' },
];

const SERVICE_CHILDREN: NavChild[] = [
  { label: 'Basic Web App Pentest', to: PUBLIC_ROUTES.serviceBasicWebPentest, icon: Shield },
  { label: 'Standard Web App Pentest', to: PUBLIC_ROUTES.serviceStandardWebPentest, icon: ShieldCheck },
  { label: 'Employee Bootcamp', to: PUBLIC_ROUTES.serviceEmployeeBootcamp, icon: GraduationCap },
];

const DOC_CHILDREN: NavChild[] = [
  { label: 'Documentation', to: PUBLIC_ROUTES.docs, icon: FileText, description: 'Guides and references for the QYVORA platform.' },
  { label: 'Cheat sheets', to: PUBLIC_ROUTES.resources, icon: Library },
  { label: 'Changelog', to: PUBLIC_ROUTES.changelog, icon: FileText },
];

const PLATFORM_CHILDREN: NavChild[] = [
  {
    label: PUBLIC_AI_LINK.label,
    to: PUBLIC_AI_LINK.to,
    image: PUBLIC_AI_LINK.image,
    imageAlt: PUBLIC_AI_LINK.imageAlt,
    description: 'Download the public Qyvora AI beta.',
  },
  {
    label: 'QYVORA Chain',
    to: PUBLIC_ROUTES.chain,
    icon: Network,
    description: 'Tamper-evident learning and CyberPoints records.',
  },
  {
    label: 'CyberPoints',
    to: PUBLIC_ROUTES.cyberPoints,
    image: cpEmblem,
    imageAlt: 'CyberPoints logo',
    description: 'Earn, spend, and verify CyberPoints.',
  },
  {
    label: 'Zero-Day Market',
    to: PUBLIC_ROUTES.zeroDayMarket,
    icon: Bug,
    description: 'Browse zero-day research listings.',
  },
  {
    label: 'Leaderboard',
    to: PUBLIC_ROUTES.leaderboard,
    icon: Trophy,
    description: 'See top learners and operators.',
  },
];

const COMPANY_CHILDREN: NavChild[] = [
  { label: 'About', to: PUBLIC_ROUTES.about, icon: CircleUserRound },
  { label: 'Team', to: PUBLIC_ROUTES.team, icon: User },
  { label: 'Contact', to: PUBLIC_ROUTES.contact, icon: Mail },
  { label: 'FAQ', to: PUBLIC_ROUTES.faq, icon: HelpCircle },
];

const PUBLIC_ITEMS: NavItem[] = [
  { key: 'learn', label: 'Learn', to: PUBLIC_ROUTES.learn, icon: BookOpen, children: LEARN_CHILDREN },
  { key: 'services', label: 'Services', to: PUBLIC_ROUTES.services, icon: Briefcase, children: SERVICE_CHILDREN },
  { key: 'tools', label: 'Tools', to: PUBLIC_ROUTES.tools, icon: Wrench, children: TOOL_CHILDREN },
  { key: 'docs', label: 'Docs', to: PUBLIC_ROUTES.docs, icon: FileText, exact: true, children: DOC_CHILDREN },
  { key: 'platform', label: 'Platform', icon: LayoutGrid, children: PLATFORM_CHILDREN },
  { key: 'company', label: 'Company', to: PUBLIC_ROUTES.about, icon: CircleUserRound, children: COMPANY_CHILDREN },
  { key: 'blogs', label: 'Blog', to: PUBLIC_ROUTES.blogs, icon: FlaskConical },
];

const isActive = (item: NavItem, pathname: string) => isNavItemActive(item, pathname);

const MOBILE_ACCOUNT_LINKS = [
  { key: 'dashboard', label: 'Dashboard', to: STUDENT_ROUTES.dashboard, icon: LayoutDashboard },
  { key: 'profile', label: 'View profile', to: STUDENT_ROUTES.profile, icon: User },
  { key: 'settings', label: 'Settings', to: STUDENT_ROUTES.settings, icon: Settings },
] as const;

/**
 * PublicNavigation — thin wrapper around the shared SiteTopbar. Public items
 * only; the account slot shows auth CTAs or the shared AvatarMenu.
 */
const PublicNavigation: React.FC = () => {
  const { user, logout } = useAuth();
  const { addToast, clearToasts } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const closeMenu = () => {
    setOpen(false);
    setAccountOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    clearToasts();
    addToast('Signed out successfully.', 'info');
    closeMenu();
    navigate(AUTH_ROUTES.login);
  };

  const userDisplayName = user?.username || user?.email || 'User';

  const footer = user ? undefined : (
    <div className="flex flex-col gap-2">
      <Button to={AUTH_ROUTES.register} className="w-full">
        Get started
      </Button>
      <Button to={AUTH_ROUTES.login} variant="secondary" className="w-full">
        Log in
      </Button>
      <PwaInstallButton variant="ghost" size="md" label="Install app" className="w-full" />
    </div>
  );

  const mobileBrand = (
    <Link
      to={PUBLIC_ROUTES.home}
      onClick={closeMenu}
      aria-label="QYVORA home"
      className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Logo variant="tile" size="sm" />
    </Link>
  );

  const mobileAccount = user ? (
    <div className="rounded-md border border-border-subtle bg-surface p-2">
      <button
        type="button"
        onClick={() => setAccountOpen((current) => !current)}
        aria-expanded={accountOpen}
        aria-controls="public-mobile-account-panel"
        className="flex min-h-[60px] w-full items-center gap-[14px] rounded-md px-2 text-left transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
      >
        <Avatar name={userDisplayName} size={60} shape="square" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[24px] font-bold leading-tight text-text-primary">
            {userDisplayName}
          </span>
          <span className="mt-0.5 block truncate text-[16px] leading-tight text-text-muted">
            {user.rank || 'Member'}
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

      {accountOpen && (
        <div id="public-mobile-account-panel" className="mt-1 border-t border-border-subtle pt-1">
          {MOBILE_ACCOUNT_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                to={item.to}
                onClick={closeMenu}
                className="flex min-h-[56px] items-center gap-5 rounded-md px-2 text-[18px] font-medium text-text-primary transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
              >
                <Icon className="h-[24px] w-[24px] shrink-0 text-text-muted" strokeWidth={1.8} aria-hidden="true" />
                <span className="flex-1 truncate">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[56px] w-full items-center gap-5 rounded-md px-2 text-left text-[18px] font-medium text-text-primary transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
          >
            <LogOut className="h-[24px] w-[24px] shrink-0 text-text-muted" strokeWidth={1.8} aria-hidden="true" />
            <span className="flex-1 truncate">Log out</span>
          </button>
        </div>
      )}
    </div>
  ) : undefined;

  const rightSlot = user ? (
    <AvatarMenu />
  ) : (
    <>
      <Button to={AUTH_ROUTES.login} variant="secondary" size="sm" className="hidden sm:inline-flex">
        Log in
      </Button>
      <Button to={AUTH_ROUTES.register} size="sm">
        Get started
      </Button>
    </>
  );

  return (
    <>
      <SiteTopbar
        items={PUBLIC_ITEMS}
        activeMatcher={isActive}
        rightSlot={rightSlot}
        onMobileMenuOpen={() => setOpen(true)}
        mobileMenuOpen={open}
        logoTo={PUBLIC_ROUTES.home}
        logoSize="sm"
        mobileMenuButtonPosition="end"
        mobileMenu={
          <MobileMenu
            open={open}
            onClose={closeMenu}
            items={PUBLIC_ITEMS}
            footer={footer}
            brand={mobileBrand}
            account={mobileAccount}
            title="Menu"
            variant="fullscreen"
            activeMatcher={isActive}
          />
        }
      />
    </>
  );
};

PublicNavigation.displayName = 'PublicNavigation';

export default PublicNavigation;
