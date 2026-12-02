import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, X } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { useScrollLock } from '@/core/hooks/useScrollLock';
import {
  NavChildVisual,
  getNavChildKey,
  isNavChildActive,
  isNavPathActive,
  type NavChild,
  type NavItem,
} from './NavDropdown';

type MobileMenuVariant = 'drawer' | 'fullscreen';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  footer?: React.ReactNode;
  /** Brand slot shown at the left of the fullscreen header. */
  brand?: React.ReactNode;
  /** Signed-in identity/account slot shown above the menu groups. */
  account?: React.ReactNode;
  title?: string;
  variant?: MobileMenuVariant;
  activeMatcher?: (item: NavItem, pathname: string) => boolean;
}

const FULLSCREEN_ROW_CLASS =
  'flex min-h-[64px] w-full items-center gap-5 rounded-md px-3 text-left text-[20px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent';
const FULLSCREEN_CHILD_CLASS =
  'flex min-h-[56px] w-full items-center gap-3 rounded-md pl-[46px] pr-3 text-left text-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent';
const DRAWER_CHILD_CLASS =
  'flex min-h-[44px] w-full items-center gap-2 rounded-md px-3 text-left text-[15px] text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent';

const mobileNodeId = (key: string): string =>
  `mobile-nav-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

const hasChildLinkForItem = (item: NavItem): boolean =>
  Boolean(
    item.to &&
    item.children?.some((child) => child.to === item.to && !child.children?.length),
  );

interface MobileNavChildrenProps {
  items: NavChild[];
  depth: number;
  parentKey: string;
  expanded: Set<string>;
  onToggle: (key: string) => void;
  onClose: () => void;
  pathname: string;
  variant: MobileMenuVariant;
}

const MobileNavChildren: React.FC<MobileNavChildrenProps> = ({
  items,
  depth,
  parentKey,
  expanded,
  onToggle,
  onClose,
  pathname,
  variant,
}) => {
  const rowClass = variant === 'fullscreen' ? FULLSCREEN_CHILD_CLASS : DRAWER_CHILD_CLASS;
  const iconClass = variant === 'fullscreen' ? 'h-7 w-7' : 'h-6 w-6';
  const activeClass = 'bg-accent/10 font-medium text-accent';
  const inactiveClass = 'text-text-secondary hover:bg-surface-raised hover:text-text-primary';

  return (
    <ul className={cn('mt-1 space-y-1', depth > 0 && 'ml-4 border-l border-border-subtle pl-2')}>
      {items.map((child) => {
        const key = `${parentKey}:${getNavChildKey(child)}`;
        const active = isNavChildActive(child, pathname);

        if (child.children?.length) {
          const isExpanded = expanded.has(key);
          return (
            <li key={key}>
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={mobileNodeId(key)}
                onClick={() => onToggle(key)}
                className={cn(
                  rowClass,
                  active ? activeClass : inactiveClass,
                  variant === 'fullscreen' && depth > 0 && 'text-[16px]',
                )}
              >
                <NavChildVisual child={child} className={iconClass} />
                <span className="min-w-0 flex-1 truncate">{child.label}</span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 shrink-0 text-text-muted transition-transform duration-150',
                    isExpanded && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
              {isExpanded && (
                <div id={mobileNodeId(key)}>
                  {child.to && (
                    <Link
                      to={child.to}
                      onClick={onClose}
                      className={cn(
                        rowClass,
                        isNavPathActive(pathname, child.to) ? activeClass : inactiveClass,
                      )}
                    >
                      All {child.label}
                    </Link>
                  )}
                  <MobileNavChildren
                    items={child.children}
                    depth={depth + 1}
                    parentKey={key}
                    expanded={expanded}
                    onToggle={onToggle}
                    onClose={onClose}
                    pathname={pathname}
                    variant={variant}
                  />
                </div>
              )}
            </li>
          );
        }

        if (!child.to) return null;

        return (
          <li key={key}>
            <Link
              to={child.to}
              onClick={onClose}
              className={cn(
                rowClass,
                isNavPathActive(pathname, child.to) ? activeClass : inactiveClass,
              )}
            >
              <NavChildVisual child={child} className={iconClass} />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{child.label}</span>
                {child.description && (
                  <span
                    className={cn(
                      'mt-0.5 block truncate text-text-muted',
                      variant === 'fullscreen' ? 'text-[14px]' : 'text-[13px]',
                    )}
                  >
                    {child.description}
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

/**
 * MobileMenu — the one hamburger drawer for public and app shells.
 * Drawer variant: 380px panel with 48px rows.
 * Fullscreen variant: the dashboard-style full-screen menu with large rows.
 * Both keep expandable groups, focus trap, Esc and body scroll lock.
 */
const MobileMenu: React.FC<MobileMenuProps> = ({
  open,
  onClose,
  items,
  footer,
  brand,
  account,
  title = 'Menu',
  variant = 'drawer',
  activeMatcher,
}) => {
  const { pathname } = useLocation();
  const panelRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useScrollLock(open);

  useEffect(() => {
    onClose();
    setExpanded(new Set());
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>('a,button')?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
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

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(id);
    };
  }, [open, onClose]);

  const toggleExpanded = (key: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (!open) return null;

  if (variant === 'fullscreen') {
    return (
      <div className="fixed inset-0 z-sheet-overlay lg:hidden">
        <div
          className="absolute inset-0 bg-canvas/80"
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-sheet flex h-dvh w-full flex-col overflow-hidden bg-canvas pt-[var(--app-safe-top,0px)] lg:hidden"
        >
          <div className="flex h-[120px] shrink-0 items-center justify-between px-5">
            {brand ?? <span />}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
            >
              <X className="h-7 w-7" aria-hidden="true" />
            </button>
          </div>

          <div className="custom-scrollbar sidebar-scroll flex-1 overflow-y-auto pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {account && <div className="px-5 pt-2">{account}</div>}
            <p className="mb-3 mt-7 px-6 text-[14px] text-text-muted">{title}</p>
            <nav aria-label={title} className="px-3">
              {items.map((item) => {
                const Icon = item.icon;
                const isExpanded = expanded.has(item.key);
                const active = activeMatcher ? activeMatcher(item, pathname) : false;
                if (item.children?.length) {
                  return (
                    <div key={item.key}>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={`mobile-nav-${item.key}`}
                        onClick={() => toggleExpanded(item.key)}
                        className={cn(
                          FULLSCREEN_ROW_CLASS,
                          active
                            ? 'bg-accent/10 text-accent'
                            : 'text-text-primary hover:bg-surface-raised',
                        )}
                      >
                        <Icon
                          className="h-[26px] w-[26px] shrink-0 text-accent"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        <ChevronDown
                          className={cn(
                            'h-6 w-6 shrink-0 text-text-muted transition-transform duration-150',
                            isExpanded && 'rotate-180',
                          )}
                          aria-hidden="true"
                        />
                      </button>
                      {isExpanded && (
                        <div id={`mobile-nav-${item.key}`}>
                          {item.to && !hasChildLinkForItem(item) && (
                            <Link
                              to={item.to}
                              onClick={onClose}
                              className={cn(
                                FULLSCREEN_CHILD_CLASS,
                                isNavPathActive(pathname, item.to)
                                  ? 'bg-accent/10 font-medium text-accent'
                                  : 'text-text-secondary hover:bg-surface-raised hover:text-text-primary',
                              )}
                            >
                              All {item.label}
                            </Link>
                          )}
                          <MobileNavChildren
                            items={item.children}
                            depth={0}
                            parentKey={item.key}
                            expanded={expanded}
                            onToggle={toggleExpanded}
                            onClose={onClose}
                            pathname={pathname}
                            variant="fullscreen"
                          />
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <NavLink
                    key={item.key}
                    to={item.to ?? '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        FULLSCREEN_ROW_CLASS,
                        isActive
                          ? 'bg-accent/10 text-accent'
                          : 'text-text-primary hover:bg-surface-raised',
                      )
                    }
                  >
                    {() => (
                      <>
                        <Icon
                          className="h-[26px] w-[26px] shrink-0 text-accent"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {footer && (
            <div className="shrink-0 border-t border-border-subtle px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-sheet-overlay lg:hidden">
      <div
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-y-0 left-0 flex w-full max-w-[380px] flex-col border-r border-border-subtle bg-surface"
      >
        <div className="flex h-[var(--app-topbar-h,4rem)] shrink-0 items-center justify-between border-b border-border-subtle px-[var(--app-gutter,12px)]">
          <span className="text-base font-bold text-text-primary">{title}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={title} className="flex-1 overflow-y-auto px-2 py-3">
          {items.map((item) => {
            const Icon = item.icon;
            const isExpanded = expanded.has(item.key);
            if (item.children?.length) {
              return (
                <div key={item.key}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`mobile-nav-${item.key}`}
                    onClick={() => toggleExpanded(item.key)}
                    className="flex min-h-[48px] w-full items-center gap-3 rounded-md px-3 text-base text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                  >
                    <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                    <span className="flex-1 text-left">{item.label}</span>
                    <ChevronDown
                      className={cn('h-4 w-4 transition-transform', isExpanded && 'rotate-180')}
                      aria-hidden="true"
                    />
                  </button>
                  {isExpanded && (
                    <div
                      id={`mobile-nav-${item.key}`}
                      className="ml-4 border-l border-border-subtle pl-2"
                    >
                      {item.to && !hasChildLinkForItem(item) && (
                        <Link
                          to={item.to}
                          onClick={onClose}
                          className={cn(
                            DRAWER_CHILD_CLASS,
                            isNavPathActive(pathname, item.to)
                              ? 'bg-accent/10 font-medium text-accent'
                              : '',
                          )}
                        >
                          All {item.label}
                        </Link>
                      )}
                      <MobileNavChildren
                        items={item.children}
                        depth={0}
                        parentKey={item.key}
                        expanded={expanded}
                        onToggle={toggleExpanded}
                        onClose={onClose}
                        pathname={pathname}
                        variant="drawer"
                      />
                    </div>
                  )}
                </div>
              );
            }
            return (
              <NavLink
                key={item.key}
                to={item.to ?? '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[48px] items-center gap-3 rounded-md px-3 text-base transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                    isActive
                      ? 'text-text-primary'
                      : 'text-text-secondary hover:bg-surface-raised hover:text-text-primary',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'h-5 w-5 text-accent transition-transform duration-200',
                        isActive && 'scale-110',
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {footer && (
          <div className="shrink-0 border-t border-border-subtle px-[var(--app-gutter,12px)] py-4 pb-[max(16px,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileMenu;
