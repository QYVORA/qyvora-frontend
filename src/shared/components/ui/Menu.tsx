import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import type { RefObject } from 'react';
import { cn } from '@/shared/utils/cn';
import { useAnchoredPosition, type AnchoredPlacement } from '@/shared/hooks/useAnchoredPosition';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/shared/lib/motion';

interface MenuProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  labelledBy?: string;
  id?: string;
  autoFocusFirst?: boolean;
  portal?: boolean;
  anchorRef?: RefObject<HTMLElement | null>;
  align?: 'start' | 'end';
  placement?: AnchoredPlacement;
  treeId?: string;
  onArrowLeft?: () => void;
  onPointerEnterMenu?: () => void;
  onPointerLeaveMenu?: () => void;
}

const Menu = React.forwardRef<HTMLDivElement, MenuProps>(
  (
    {
      open,
      onClose,
      children,
      className,
      labelledBy,
      id,
      autoFocusFirst = true,
      portal = false,
      anchorRef,
      align = 'start',
      placement = 'bottom',
      treeId,
      onArrowLeft,
      onPointerEnterMenu,
      onPointerLeaveMenu,
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLDivElement | null>(null);
    const prefersReducedMotion = useReducedMotion();
    const anchoredPosition = useAnchoredPosition(
      anchorRef ?? { current: null },
      internalRef,
      {
        align,
        placement,
        enabled: portal && open && Boolean(anchorRef),
        width: 240,
        height: 320,
      },
    );

    const returnFocusToTrigger = useCallback(() => {
      if (labelledBy) document.getElementById(labelledBy)?.focus();
    }, [labelledBy]);

    useEffect(() => {
      if (!open) return;
      const items = internalRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
      if (autoFocusFirst) items?.[0]?.focus();

      const onPointerDown = (event: PointerEvent) => {
        const target = event.target as Node;
        if (internalRef.current?.contains(target)) return;
        if (target instanceof Element && target.closest('[data-menu-trigger]')) return;
        if (treeId && target instanceof Element) {
          const treePanel = target.closest('[data-menu-tree]');
          if (treePanel?.getAttribute('data-menu-tree') === treeId) return;
        }
        onClose();
      };
      const onKey = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.key !== 'Escape') return;
        event.preventDefault();
        onClose();
        returnFocusToTrigger();
      };
      document.addEventListener('pointerdown', onPointerDown);
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('pointerdown', onPointerDown);
        document.removeEventListener('keydown', onKey);
      };
    }, [open, onClose, autoFocusFirst, treeId, returnFocusToTrigger]);

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        returnFocusToTrigger();
        return;
      }
      if (event.key === 'ArrowLeft' && onArrowLeft) {
        event.preventDefault();
        event.stopPropagation();
        onArrowLeft();
        return;
      }

      const items = Array.from(
        internalRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
      );
      if (items.length === 0) return;
      const current = items.indexOf(document.activeElement as HTMLElement);
      const focus = (index: number) => {
        const next = (index + items.length) % items.length;
        items[next].focus();
      };
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        focus(current + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focus(current - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focus(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focus(items.length - 1);
      }
    };

    const menu = (
      <AnimatePresence>
        {open ? (
          <motion.div
            key="menu-panel"
            ref={(node) => {
              internalRef.current = node;
              if (typeof ref === 'function') ref(node);
              else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }}
            id={id}
            role="menu"
            aria-labelledby={labelledBy}
            data-menu-tree={treeId}
            onKeyDown={onKeyDown}
            onPointerEnter={onPointerEnterMenu}
            onPointerLeave={onPointerLeaveMenu}
            initial={prefersReducedMotion ? false : placement === 'right' ? { opacity: 0, x: -6, scale: 0.98 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : placement === 'right' ? { opacity: 0, x: -6, scale: 0.98 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0 : MOTION_DURATION.fast, ease: MOTION_EASE.smooth }}
            style={anchoredPosition ?? undefined}
            className={cn(
              'z-menu max-h-[min(70svh,24rem)] min-w-[240px] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface-raised p-1.5 shadow-[var(--elevation-raised)]',
              portal ? 'fixed max-w-[calc(100vw-1rem)]' : 'absolute left-0 top-full mt-2',
              className,
            )}
          >
            {children}
          </motion.div>
        ) : null}
      </AnimatePresence>
    );

    if (!portal || typeof document === 'undefined') return menu;
    return createPortal(menu, document.body);
  },
);

Menu.displayName = 'Menu';

interface MenuItemProps {
  icon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
  to?: string;
  href?: string;
  danger?: boolean;
  disabled?: boolean;
  trailing?: React.ReactNode;
  buttonId?: string;
  buttonRef?: React.Ref<HTMLButtonElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLButtonElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLButtonElement>;
  ariaHasPopup?: React.AriaAttributes['aria-haspopup'];
  ariaExpanded?: boolean;
  ariaControls?: string;
}

const itemClass = (danger?: boolean) =>
  cn(
    'group flex w-full min-h-[48px] items-center gap-3 rounded-md border border-transparent px-3 py-2 text-left text-[15px]',
    'transition-colors duration-fast ease-smooth',
    'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
    danger
      ? 'text-danger hover:border-danger/40 focus:border-danger/40'
      : 'text-text-primary hover:border-border focus:border-border',
  );

export const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  children,
  onClick,
  to,
  href,
  danger,
  disabled,
  trailing,
  buttonId,
  buttonRef,
  onKeyDown,
  onMouseEnter,
  onMouseLeave,
  ariaHasPopup,
  ariaExpanded,
  ariaControls,
}) => {
  const content = (
    <>
      {icon && (
        <span
          className={cn(
            'shrink-0 transition-colors [&_svg]:h-4 [&_svg]:w-4',
            danger ? 'text-danger' : 'text-text-muted group-hover:text-text-secondary',
          )}
        >
          {icon}
        </span>
      )}
      <span className="flex-1 truncate">{children}</span>
      {trailing && <span className="shrink-0 text-sm text-text-muted">{trailing}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} role="menuitem" onClick={onClick} className={itemClass(danger)}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} role="menuitem" onClick={onClick} className={itemClass(danger)}>
        {content}
      </a>
    );
  }
  return (
    <button
      ref={buttonRef}
      id={buttonId}
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-haspopup={ariaHasPopup}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      className={cn(itemClass(danger), disabled && 'cursor-not-allowed opacity-45')}
    >
      {content}
    </button>
  );
};

export const MenuSeparator: React.FC = () => (
  <div role="separator" className="my-1.5 h-px bg-border-subtle" />
);

export const MenuLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="px-3 pb-1 pt-2 text-xs font-medium text-text-muted">{children}</div>
);

export default Menu;
