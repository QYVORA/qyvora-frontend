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
  FlaskConical,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  Library,
  LogOut,
  Network,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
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
import { PUBLIC_AI_LINK, PUBLIC_BETA_LINK } from './publicNav';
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

const TOOL_CHILDREN: NavChild[] = [
  { label: 'Documentation library', to: PUBLIC_ROUTES.docs, icon: BookOpen, description: 'Browse guides and references for the QYVORA tools.' },
  { label: 'All tools', to: PUBLIC_ROUTES.tools, icon: Wrench },
  {
    label: PUBLIC_AI_LINK.label,
    to: PUBLIC_AI_LINK.to,
    image: PUBLIC_AI_LINK.image,
    imageAlt: PUBLIC_AI_LINK.imageAlt,
    description: 'Download the public QYVORA AI beta.',
  },
  ...TOOL_DOMAIN_ORDER.flatMap((domain): NavChild[] => {
    const tools = TOOLS.filter(
      (tool) => tool.domain === domain && getToolReadiness(tool.slug) !== 'INTERNAL',
    );
    if (tools.length === 0) return [];
    return [{
      key: domain,
      label: TOOL_DOMAIN_LABELS[domain],
      icon: TOOL_DOMAIN_ICONS[domain],
      children: tools.map((tool) => ({
        label: tool.name,
        to: tool.path,
        description: tool.summary,
        image: tool.logo,
        imageAlt: `${tool.name} logo`,
      })),
    }];
  }),
];

const PUBLIC_ITEMS: NavItem[] = [
  {
    key: 'learn',
    label: 'Learn',
    to: PUBLIC_ROUTES.learn,
    icon: BookOpen,
    children: [
      { label: 'Labs', to: PUBLIC_ROUTES.labs, icon: Bug },
      {
        label: 'Bootcamp',
        to: PUBLIC_ROUTES.learnBootcamps,
        icon: GraduationCap,
        image: BOOTCAMP_BRANDING.hpb.logo,
        imageAlt: BOOTCAMP_BRANDING.hpb.logoAlt,
      },
      { label: 'Simulations', to: PUBLIC_ROUTES.learnSimulations, image: terminalEmblem, imageAlt: 'QYVORA terminal emblem' },
      { label: 'CyberPoints', to: PUBLIC_ROUTES.learnCyberPoints, image: cpEmblem, imageAlt: 'CyberPoints logo' },
    ],
  },
  {
    key: 'services',
    label: 'Services',
    to: PUBLIC_ROUTES.services,
    icon: Briefcase,
    children: [
      { label: 'All services', to: PUBLIC_ROUTES.services, icon: LayoutGrid },
      { label: 'Basic web app pentest', to: PUBLIC_ROUTES.serviceBasicWebPentest, icon: Shield },
      { label: 'Standard web app pentest', to: PUBLIC_ROUTES.serviceStandardWebPentest, icon: ShieldCheck },
      { label: 'Employee bootcamp', to: PUBLIC_ROUTES.serviceEmployeeBootcamp, icon: GraduationCap },
    ],
  },
  {
    key: 'tools',
    label: 'Tools',
    to: PUBLIC_ROUTES.tools,
    icon: Wrench,
    children: TOOL_CHILDREN,
  },
  {
    key: PUBLIC_BETA_LINK.key,
    label: PUBLIC_BETA_LINK.label,
    to: PUBLIC_BETA_LINK.to,
    icon: PUBLIC_BETA_LINK.icon,
    image: PUBLIC_BETA_LINK.image,
    exact: true,
  },
  { key: 'blogs', label: 'Blog', to: PUBLIC_ROUTES.blogs, icon: FlaskConical },
  { key: 'resources', label: 'Resources', to: PUBLIC_ROUTES.resources, icon: Library },
  { key: 'about', label: 'About', to: PUBLIC_ROUTES.about, icon: CircleUserRound },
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
