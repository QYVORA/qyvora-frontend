import React, { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import Menu, { MenuItem } from '@/shared/components/ui/Menu';
import {
  topbarDropdownTriggerClass,
  topbarNavIconClass,
  topbarSplitLinkClass,
  topbarSplitTriggerClass,
} from './topbarStyles';

export interface NavChild {
  key?: string;
  label: string;
  to?: string;
  description?: string;
  icon?: LucideIcon;
  image?: string;
  imageAlt?: string;
  children?: NavChild[];
}

export interface NavItem {
  key: string;
  label: string;
  to?: string;
  icon: LucideIcon;
  image?: string;
  children?: NavChild[];
  exact?: boolean;
}

interface NavDropdownProps {
  item: NavItem;
  active: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface NavChildVisualProps {
  child: NavChild;
  className?: string;
}

const routePath = (to?: string): string => to?.split(/[?#]/, 1)[0] ?? '';

export const getNavChildKey = (child: NavChild): string =>
  child.key ?? child.to ?? child.label;

export const isNavPathActive = (pathname: string, to?: string): boolean => {
  const path = routePath(to);
  if (!path) return false;
  return pathname === path || pathname.startsWith(`${path}/`);
};

const collectNavChildPaths = (child: NavChild): string[] => [
  ...(child.to ? [child.to] : []),
  ...(child.children ?? []).flatMap(collectNavChildPaths),
];

export const isNavChildActive = (child: NavChild, pathname: string): boolean =>
  collectNavChildPaths(child).some((to) => isNavPathActive(pathname, to));

export const isNavItemActive = (item: NavItem, pathname: string): boolean => {
  if (item.exact) return pathname === routePath(item.to);
  return [item.to ?? '', ...(item.children ?? []).flatMap(collectNavChildPaths)]
    .some((to) => isNavPathActive(pathname, to));
};

export const NavChildVisual: React.FC<NavChildVisualProps> = ({ child, className }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const Icon = child.icon;

  useEffect(() => {
    setImageFailed(false);
  }, [child.image]);

  if (child.image && !imageFailed) {
    return (
      <img
        src={child.image}
        alt={child.imageAlt ?? `${child.label} logo`}
        loading="lazy"
        onError={() => setImageFailed(true)}
        className={cn('h-7 w-7 shrink-0 rounded-md object-contain', className)}
      />
    );
  }

  if (Icon) {
    return <Icon className={cn('h-5 w-5 shrink-0 text-accent', className)} aria-hidden="true" />;
  }

  return null;
};

interface NavItemVisualProps {
  item: NavItem;
  className?: string;
}

export const NavItemVisual: React.FC<NavItemVisualProps> = ({ item, className }) => {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [item.image]);

  if (item.image && !imageFailed) {
    return (
      <img
        src={item.image}
        alt=""
        aria-hidden="true"
        onError={() => setImageFailed(true)}
        className={cn('object-contain', className)}
      />
    );
  }

  const Icon = item.icon;
  return <Icon className={className} aria-hidden="true" />;
};

const NavChildLabel: React.FC<{ child: NavChild; emphasis?: boolean }> = ({ child, emphasis }) => (
  <span className="block min-w-0">
    <span className={cn('block truncate', emphasis ? 'font-medium' : 'font-normal')}>
      {child.label}
    </span>
    {child.description && (
      <span className="mt-0.5 block whitespace-normal text-xs font-normal leading-snug text-text-muted">
        {child.description}
      </span>
    )}
  </span>
);

interface NavMenuLevelProps {
  items: NavChild[];
  treeId: string;
  level: number;
  onNavigate: () => void;
  cancelRootClose: () => void;
  scheduleRootClose: () => void;
  cancelAncestorClose?: () => void;
}

const NavMenuLevel: React.FC<NavMenuLevelProps> = ({
  items,
  treeId,
  level,
  onNavigate,
  cancelRootClose,
  scheduleRootClose,
  cancelAncestorClose,
}) => {
  const [openKey, setOpenKey] = useState<string | null>(null);

  return (
    <>
      {items.map((child) => {
        const key = getNavChildKey(child);
        if (child.children?.length) {
          return (
            <NavSubmenu
              key={key}
              child={child}
              treeId={treeId}
              level={level}
              open={openKey === key}
              onOpenChange={(open) =>
                setOpenKey((current) => (open ? key : current === key ? null : current))
              }
              onNavigate={onNavigate}
              cancelRootClose={cancelRootClose}
              scheduleRootClose={scheduleRootClose}
              cancelAncestorClose={cancelAncestorClose}
            />
          );
        }
        if (!child.to) return null;
        return (
          <MenuItem
            key={key}
            to={child.to}
            icon={<NavChildVisual child={child} />}
            onClick={onNavigate}
          >
            <NavChildLabel child={child} emphasis />
          </MenuItem>
        );
      })}
    </>
  );
};

interface NavSubmenuProps {
  child: NavChild;
  treeId: string;
  level: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: () => void;
  cancelRootClose: () => void;
  scheduleRootClose: () => void;
  cancelAncestorClose?: () => void;
}

const NavSubmenu: React.FC<NavSubmenuProps> = ({
  child,
  treeId,
  level,
  open,
  onOpenChange,
  onNavigate,
  cancelRootClose,
  scheduleRootClose,
  cancelAncestorClose,
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);
  const safeKey = getNavChildKey(child).replace(/[^a-zA-Z0-9_-]/g, '-');
  const menuId = `${treeId}-${level}-${safeKey}`;
  const triggerId = `${menuId}-trigger`;

  useEffect(() => () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  }, []);

  const canHover = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const cancelOpen = () => window.clearTimeout(openTimer.current);
  const cancelClose = () => window.clearTimeout(closeTimer.current);

  const openOnHover = () => {
    if (!canHover()) return;
    cancelOpen();
    cancelClose();
    openTimer.current = window.setTimeout(() => {
      openedByHover.current = true;
      onOpenChange(true);
    }, 120);
  };

  const closeOnHover = () => {
    if (!canHover()) return;
    cancelOpen();
    cancelClose();
    closeTimer.current = window.setTimeout(() => onOpenChange(false), 200);
  };

  const handleMenuEnter = () => {
    cancelClose();
    cancelAncestorClose?.();
    cancelRootClose();
  };

  const handleMenuLeave = () => {
    closeOnHover();
    scheduleRootClose();
  };

  const cancelAncestorChain = () => {
    cancelClose();
    cancelAncestorClose?.();
  };

  return (
    <div className="relative">
      <MenuItem
        buttonId={triggerId}
        buttonRef={triggerRef}
        icon={<NavChildVisual child={child} />}
        onClick={() => {
          openedByHover.current = false;
          onOpenChange(!open);
        }}
        onMouseEnter={openOnHover}
        onMouseLeave={() => {
          cancelOpen();
          if (open) closeOnHover();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            event.preventDefault();
            event.stopPropagation();
            onOpenChange(false);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            event.stopPropagation();
            openedByHover.current = false;
            onOpenChange(true);
          } else if (event.key === 'ArrowLeft' && open) {
            event.preventDefault();
            event.stopPropagation();
            onOpenChange(false);
          }
        }}
        ariaHasPopup="menu"
        ariaExpanded={open}
        ariaControls={menuId}
        trailing={(
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/10 text-accent">
            <ChevronRight className={cn('h-3.5 w-3.5 transition-transform duration-fast ease-smooth', open && 'rotate-90')} aria-hidden="true" />
          </span>
        )}
      >
        <NavChildLabel child={child} emphasis />
      </MenuItem>

      <Menu
        id={menuId}
        open={open}
        onClose={() => onOpenChange(false)}
        autoFocusFirst={!openedByHover.current}
        portal
        anchorRef={triggerRef}
        placement="right"
        treeId={treeId}
        labelledBy={triggerId}
        onPointerEnterMenu={handleMenuEnter}
        onPointerLeaveMenu={handleMenuLeave}
        onArrowLeft={() => {
          onOpenChange(false);
          triggerRef.current?.focus();
        }}
        className="w-[300px] max-w-[calc(100vw-1rem)]"
      >
        {child.to && (
          <MenuItem
            to={child.to}
            icon={<NavChildVisual child={child} />}
            onClick={onNavigate}
          >
            <span className="block truncate font-medium">All {child.label}</span>
          </MenuItem>
        )}
        <NavMenuLevel
          items={child.children ?? []}
          treeId={treeId}
          level={level + 1}
          onNavigate={onNavigate}
          cancelRootClose={cancelRootClose}
          scheduleRootClose={scheduleRootClose}
          cancelAncestorClose={cancelAncestorChain}
        />
      </Menu>
    </div>
  );
};

const hasChildLinkForItem = (item: NavItem): boolean =>
  Boolean(
    item.to &&
    item.children?.some((child) => child.to === item.to && !child.children?.length),
  );

const NavDropdown: React.FC<NavDropdownProps> = ({ item, active, open, onOpenChange }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);
  const id = `site-nav-${item.key}-menu`;
  const treeId = `site-nav-tree-${item.key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

  useEffect(() => () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  }, []);

  const canHover = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const cancelClose = () => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
  };

  const openOnHover = () => {
    if (!canHover()) return;
    cancelClose();
    openTimer.current = window.setTimeout(() => {
      openedByHover.current = true;
      onOpenChange(true);
    }, 120);
  };

  const closeOnHover = () => {
    if (!canHover()) return;
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => onOpenChange(false), 180);
  };

  const closeMenu = () => onOpenChange(false);

  const triggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openedByHover.current = false;
      onOpenChange(true);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      onOpenChange(false);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="relative flex items-stretch"
      onMouseEnter={openOnHover}
      onMouseLeave={closeOnHover}
    >
      {item.to ? (
        <>
          <NavLink to={item.to} onClick={closeMenu} className={topbarSplitLinkClass(active)}>
            <NavItemVisual item={item} className={topbarNavIconClass(active)} />
            <span className="whitespace-nowrap">{item.label}</span>
          </NavLink>
          <button
            ref={triggerRef}
            id={`${id}-trigger`}
            type="button"
            data-menu-trigger
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={id}
            aria-label={`${item.label} menu`}
            onClick={() => {
              openedByHover.current = false;
              onOpenChange(!open);
            }}
            onKeyDown={triggerKeyDown}
            className={topbarSplitTriggerClass(active, open)}
          >
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-fast ease-smooth',
                open && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>
        </>
      ) : (
        <button
          ref={triggerRef}
          id={`${id}-trigger`}
          type="button"
          data-menu-trigger
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            openedByHover.current = false;
            onOpenChange(!open);
          }}
          onKeyDown={triggerKeyDown}
          className={topbarDropdownTriggerClass(active, open)}
        >
          <NavItemVisual item={item} className={topbarNavIconClass(active)} />
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            {item.label}
            <span
              className={cn(
                'flex h-5 w-5 items-center justify-center rounded-full bg-accent/10 text-accent transition-transform duration-fast ease-smooth',
                open && 'rotate-180',
              )}
            >
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </span>
        </button>
      )}

      <Menu
        id={id}
        open={open}
        onClose={closeMenu}
        autoFocusFirst={!openedByHover.current}
        portal
        anchorRef={wrapperRef}
        align="start"
        treeId={treeId}
        onPointerEnterMenu={cancelClose}
        onPointerLeaveMenu={closeOnHover}
        labelledBy={`${id}-trigger`}
        className="w-[320px] max-w-[calc(100vw-1rem)]"
      >
        {item.to && !hasChildLinkForItem(item) && (
          <MenuItem to={item.to} icon={<NavItemVisual item={item} />} onClick={closeMenu}>
            <span className="block truncate font-medium">All {item.label}</span>
          </MenuItem>
        )}
        <NavMenuLevel
          items={item.children ?? []}
          treeId={treeId}
          level={0}
          onNavigate={closeMenu}
          cancelRootClose={cancelClose}
          scheduleRootClose={closeOnHover}
        />
      </Menu>
    </div>
  );
};

export default NavDropdown;
