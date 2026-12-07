import React, { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import FilterTabs from './FilterTabs';
import Input from './Input';
import { cn } from '@/shared/utils/cn';

export interface FilterBarTab {
  key: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export interface FilterBarProps {
  tabs?: FilterBarTab[];
  activeTab?: string;
  onTabChange?: (key: string) => void;
  tabsAriaLabel?: string;
  maxVisibleTabs?: number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  rightSlot?: React.ReactNode;
  statusText?: React.ReactNode;
  className?: string;
}

/**
 * Unified collection filter bar combining FilterTabs (with optional overflow),
 * shared Input search, an optional right-side control slot (e.g. ViewToggle),
 * and a polite live-region count.
 */
const FilterBar: React.FC<FilterBarProps> = ({
  tabs,
  activeTab,
  onTabChange,
  tabsAriaLabel = 'Filter items',
  maxVisibleTabs,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  searchAriaLabel = 'Search',
  rightSlot,
  statusText,
  className,
}) => {
  const [expanded, setExpanded] = useState(false);

  const hasOverflow =
    Boolean(tabs && maxVisibleTabs && tabs.length > maxVisibleTabs);
  const visibleTabs =
    tabs && hasOverflow && !expanded && maxVisibleTabs
      ? tabs.slice(0, maxVisibleTabs)
      : tabs;
  const hiddenCount =
    tabs && maxVisibleTabs ? Math.max(0, tabs.length - maxVisibleTabs) : 0;

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {visibleTabs && visibleTabs.length > 0 && activeTab !== undefined && onTabChange && (
        <div className="flex flex-wrap items-center gap-2">
          <FilterTabs
            tabs={visibleTabs}
            activeKey={activeTab}
            onChange={onTabChange}
            ariaLabel={tabsAriaLabel}
          />
          {hasOverflow && hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3 text-xs font-bold uppercase tracking-[0.12em] text-text-muted transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {expanded ? 'Fewer tags' : `+${hiddenCount} more`}
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-[var(--dur-base)]',
                  expanded && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      )}

      {(onSearchChange || rightSlot) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {onSearchChange ? (
            <div className="w-full sm:max-w-xs">
              <Input
                type="search"
                icon={<Search className="h-4 w-4" aria-hidden="true" />}
                value={searchValue ?? ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchAriaLabel}
              />
            </div>
          ) : (
            <span />
          )}
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      )}

      {statusText && (
        <p className="type-meta" role="status" aria-live="polite">
          {statusText}
        </p>
      )}
    </div>
  );
};

export default FilterBar;
