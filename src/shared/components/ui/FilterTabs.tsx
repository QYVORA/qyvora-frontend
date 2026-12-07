import React from 'react';
import { cn } from '@/shared/utils/cn';

interface FilterTab {
  key: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

interface FilterTabsProps {
  tabs: FilterTab[];
  activeKey: string;
  onChange: (key: string) => void;
  size?: 'sm' | 'md';
  /** `pill` (default) is the boxed filter style; `underline` is section-style tabs. */
  variant?: 'pill' | 'underline';
  className?: string;
  idPrefix?: string;
  ariaLabel?: string;
}

const FilterTabs: React.FC<FilterTabsProps> = ({
  tabs,
  activeKey,
  onChange,
  size = 'md',
  variant = 'pill',
  className,
  idPrefix,
  ariaLabel,
}) => {
  const sizeClasses = size === 'sm'
    ? 'px-4 min-h-[44px] rounded-md text-xs'
    : 'px-5 min-h-[44px] rounded-md text-xs';
  const underline = variant === 'underline';

  return (
    <div
      className={cn(
        'flex items-center gap-2 flex-wrap',
        underline && 'gap-4 border-b border-border-subtle',
        className,
      )}
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab, index) => (
        <button
          key={tab.key}
          id={idPrefix ? `${idPrefix}-tab-${tab.key}` : undefined}
          type="button"
          onClick={() => onChange(tab.key)}
          onKeyDown={idPrefix ? (event) => {
            const nextIndex = event.key === 'ArrowRight'
              ? (index + 1) % tabs.length
              : event.key === 'ArrowLeft'
                ? (index - 1 + tabs.length) % tabs.length
                : event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? tabs.length - 1
                    : -1;
            if (nextIndex < 0) return;
            event.preventDefault();
            const nextTab = tabs[nextIndex];
            onChange(nextTab.key);
            document.getElementById(`${idPrefix}-tab-${nextTab.key}`)?.focus();
          } : undefined}
          role="tab"
          aria-selected={activeKey === tab.key}
          aria-controls={idPrefix ? `${idPrefix}-panel` : undefined}
          tabIndex={idPrefix ? (activeKey === tab.key ? 0 : -1) : undefined}
          className={cn(
            underline
              ? 'relative -mb-px min-h-[44px] whitespace-nowrap border-b-2 px-1 pb-2 pt-1 text-sm transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] disabled:opacity-50 disabled:pointer-events-none'
              : cn(
                  sizeClasses,
                   'whitespace-nowrap font-bold uppercase tracking-[0.12em] transition-[background-color,color,border-color,transform] duration-[var(--dur-base)] ease-[var(--ease-smooth)] active:scale-95 disabled:opacity-50 disabled:pointer-events-none',

                ),
            activeKey === tab.key
              ? underline
                ? 'border-accent font-medium text-text-primary'
                : 'bg-accent text-on-accent'
              : underline
                ? 'border-transparent text-text-muted hover:text-text-secondary'
                : 'bg-bg-card border border-border text-text-muted hover:border-accent/50 hover:text-accent',
          )}
        >
          <span className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap">
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span className="min-w-0">{tab.label}</span>
            {tab.count !== undefined && (
              <span className="shrink-0 text-xs font-mono opacity-70">{tab.count}</span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
};

export default FilterTabs;
