import React, { useEffect, useRef } from 'react';
import { cn } from '@/shared/utils/cn';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

export interface TabItem {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
}

interface UnderlineTabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  idPrefix?: string;
  mobileLayout?: 'scroll' | 'wrap';
}

/** Section tabs: sentence-case label with a 2px accent underline. */
const UnderlineTabs: React.FC<UnderlineTabsProps> = ({
  tabs,
  value,
  onChange,
  ariaLabel,
  className,
  idPrefix,
  mobileLayout = 'scroll',
}) => {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const activeIndex = Math.max(
    tabs.findIndex((tab) => tab.value === value),
    0,
  );

  useEffect(() => {
    if (mobileLayout !== 'scroll' || typeof window === 'undefined') return;
    if (typeof window.matchMedia !== 'function' || !window.matchMedia('(max-width: 639px)').matches) {
      return;
    }

    const list = listRef.current;
    const activeButton = refs.current[activeIndex];
    if (!list || !activeButton || list.scrollWidth <= list.clientWidth) return;

    const buttonLeft =
      activeButton.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    const maxLeft = list.scrollWidth - list.clientWidth;
    const left = Math.max(
      0,
      Math.min(buttonLeft - (list.clientWidth - activeButton.clientWidth) / 2, maxLeft),
    );
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
    list.scrollTo({ left, behavior });
  }, [activeIndex, mobileLayout, reducedMotion]);

  const move = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    onChange(tabs[next].value);
    refs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      move(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      move(tabs.length - 1);
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'scroll-x no-scrollbar flex w-full gap-2 border-b border-border-subtle sm:gap-6',
        mobileLayout === 'scroll' ? 'snap-x snap-mandatory sm:snap-none' : 'flex-wrap sm:flex-nowrap',
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(el) => { refs.current[index] = el; }}
            id={idPrefix ? `${idPrefix}-tab-${tab.value}` : undefined}
            aria-controls={idPrefix && active ? `${idPrefix}-panel-${tab.value}` : undefined}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              'relative -mb-px flex min-h-[48px] shrink-0 snap-center items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 pt-2 text-[15px] transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              'sm:min-h-[44px] sm:px-0',
              active
                ? 'border-accent font-medium text-text-primary'
                : 'border-transparent text-text-muted hover:text-text-secondary',
            )}
          >
            {tab.icon && (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden [&_svg]:h-4 [&_svg]:w-4">
                {tab.icon}
              </span>
            )}
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="shrink-0 rounded-full bg-surface-raised px-2 py-0.5 text-xs tabular-nums text-text-muted">
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default UnderlineTabs;
