import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import Menu, { MenuItem } from '@/shared/components/ui/Menu';
import { topbarDropdownTriggerClass, topbarNavIconClass } from './topbarStyles';

export interface NavChild {
  label: string;
  to: string;
  description?: string;
  icon?: LucideIcon;
  image?: string;
  imageAlt?: string;
}

export interface NavItem {
  key: string;
  label: string;
  to?: string;
  icon: LucideIcon;
  children?: NavChild[];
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

  return <span className={cn('h-7 w-7 shrink-0 rounded-md bg-surface', className)} aria-hidden="true" />;
};

const NavDropdown: React.FC<NavDropdownProps> = ({ item, active, open, onOpenChange }) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);
  const id = `site-nav-${item.key}-menu`;
  const Icon = item.icon;

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const canHover = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const openOnHover = () => {
    if (!canHover()) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      openedByHover.current = true;
      onOpenChange(true);
    }, 120);
  };

  const cancelClose = () => window.clearTimeout(hoverTimer.current);

  const closeOnHover = () => {
    if (!canHover()) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => onOpenChange(false), 160);
  };

  return (
    <div className="relative" onMouseEnter={openOnHover} onMouseLeave={closeOnHover}>
      <button
        ref={triggerRef}
        id={`${id}-trigger`}
        type="button"
        data-menu-trigger
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          openedByHover.current = false;
          onOpenChange(!open);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            openedByHover.current = false;
            onOpenChange(true);
          }
        }}
        className={topbarDropdownTriggerClass(active, open)}
      >
        <Icon className={topbarNavIconClass(active)}
          strokeWidth={2}
          aria-hidden="true"
        />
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

      <Menu
        id={id}
        open={open}
        onClose={() => onOpenChange(false)}
        autoFocusFirst={!openedByHover.current}
        portal
        anchorRef={triggerRef}
        align="start"
        onPointerEnterMenu={cancelClose}
        onPointerLeaveMenu={closeOnHover}
        labelledBy={`${id}-trigger`}
        className="w-[320px] max-w-[calc(100vw-1rem)]"
      >
        {item.children?.map((child) => (
          <MenuItem
            key={child.to}
            to={child.to}
            icon={<NavChildVisual child={child} />}
            onClick={() => onOpenChange(false)}
          >
            <span className="block min-w-0">
              <span className="block truncate font-medium">{child.label}</span>
              {child.description && (
                <span className="mt-0.5 block text-xs font-normal text-text-muted">
                  {child.description}
                </span>
              )}
            </span>
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
};

export default NavDropdown;
