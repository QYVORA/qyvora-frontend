import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu as MenuIcon } from 'lucide-react';
import { Logo, type LogoSize } from '@/shared/components/brand';
import { useScrollDirection } from '@/shared/hooks/useScrollDirection';
import NavDropdown from './NavDropdown';
import type { NavItem } from './NavDropdown';
import { topbarNavIconClass, topbarNavItemClass, topbarTileClass } from './topbarStyles';

export type { NavItem, NavChild } from './NavDropdown';

const desktopTileOverrides: Partial<Record<LogoSize, string>> = {
  sm: 'lg:h-14 lg:w-14 lg:p-1',
};

interface SiteTopbarProps {
  items: NavItem[];
  activeMatcher: (item: NavItem, pathname: string) => boolean;
  rightSlot?: React.ReactNode;
  mobileMenu?: React.ReactNode;
  onMobileMenuOpen?: () => void;
  mobileMenuOpen?: boolean;
  logoTo?: string;
  logoLabel?: string;
  logoSize?: LogoSize;
  mobileMenuButtonPosition?: 'after-logo' | 'end';
}

/**
 * SiteTopbar — the one navigation bar for public and signed-in surfaces.
 *
 * Same height (`--app-topbar-h`), logo, icon-above-label items, dropdown
 * surface, right cluster slot and hide-on-scroll behaviour everywhere; only
 * the items and right cluster differ per shell.
 */
const SiteTopbar: React.FC<SiteTopbarProps> = ({
  items,
  activeMatcher,
  rightSlot,
  mobileMenu,
  onMobileMenuOpen,
  mobileMenuOpen = false,
  logoTo = '/',
  logoLabel = 'QYVORA home',
  logoSize = 'md',
  mobileMenuButtonPosition = 'after-logo',
}) => {
  const { pathname } = useLocation();
  const headerRef = useRef<HTMLElement | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [focusWithin, setFocusWithin] = useState(false);

  useEffect(() => {
    setOpenKey(null);
    setFocusWithin(false);
  }, [pathname]);

  const hidden = useScrollDirection({
    disabled: mobileMenuOpen,
    forceVisible: focusWithin || openKey !== null || mobileMenuOpen,
    resetKey: pathname,
  });

  const mobileMenuButton = (
    <button
      type="button"
      onClick={onMobileMenuOpen}
      aria-label="Open menu"
      aria-expanded={mobileMenuOpen}
      className={`${topbarTileClass} lg:hidden`}
    >
      <MenuIcon className="h-6 w-6" aria-hidden="true" />
    </button>
  );

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-dialog focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-accent focus:outline-none"
      >
        Skip to content
      </a>

      <header
        ref={headerRef}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={(event) => {
          if (!headerRef.current?.contains(event.relatedTarget as Node | null)) {
            setFocusWithin(false);
          }
        }}
        style={{ transform: hidden ? 'translateY(-100%)' : 'translateY(0)' }}
        className="chrome-fixed chrome-fixed-overflow fixed inset-x-0 top-0 z-nav border-b border-border-subtle bg-surface-raised pt-[var(--app-safe-top,0px)] transition-transform duration-200 ease-out motion-reduce:duration-0"
      >
        <div className="flex h-[var(--app-topbar-h,4rem)] min-w-0 items-center gap-2 px-[var(--app-gutter,12px)] md:gap-3">
          <Link
            to={logoTo}
            aria-label={logoLabel}
            className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Logo
              variant="tile"
              size={logoSize}
              className={desktopTileOverrides[logoSize] ?? ''}
            />
          </Link>

          {mobileMenuButtonPosition === 'after-logo' && mobileMenuButton}

          <nav className="hidden min-w-0 flex-1 items-center justify-start gap-1.5 lg:flex xl:gap-2" aria-label="Primary">
            {(items).map((item) => {
              const active = activeMatcher(item, pathname);
              if (item.children?.length) {
                return (
                  <NavDropdown
                    key={item.key}
                    item={item}
                    active={active}
                    open={openKey === item.key}
                    onOpenChange={(open) =>
                      setOpenKey((current) => (open ? item.key : current === item.key ? null : current))
                    }
                  />
                );
              }
              return (
                <NavLink
                  key={item.key}
                  to={item.to ?? '/'}
                  className={() => topbarNavItemClass(active)}
                >
                  <item.icon
                    className={topbarNavIconClass(active)}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex flex-1 justify-end lg:flex-none">
            <div className="flex shrink-0 items-center gap-2">{rightSlot}</div>
          </div>

          {mobileMenuButtonPosition === 'end' && mobileMenuButton}
        </div>
      </header>

      {mobileMenu}
    </>
  );
};

export default SiteTopbar;
