import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import LearningCard from './LearningCard';
import type { LearningCardProps } from './LearningCard';
import LearningFilterStrip from './LearningFilterStrip';

export interface LearningCatalogueItem extends LearningCardProps {
  key: string;
}

interface LearningCatalogueProps {
  items: LearningCatalogueItem[];
  className?: string;
  gridClassName?: string;
  showFilter?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
  filterLabel?: (id: string) => string;
  renderItem?: (item: LearningCatalogueItem) => React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}

const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

const baseDifficulty = (difficulty?: LearningCardProps['difficulty']) =>
  (difficulty ?? '').split('-')[0].toLowerCase();

const LearningCatalogue: React.FC<LearningCatalogueProps> = ({
  items,
  className = '',
  gridClassName = 'mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3',
  showFilter = true,
  showSearch = false,
  searchPlaceholder,
  filterLabel,
  renderItem,
  emptyTitle,
  emptyDescription,
}) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filters = useMemo(() => {
    const associationCounts = new Map<string, number>();
    (items ?? []).forEach((item) => {
      (item.tags ?? []).forEach((tag) => {
        if (['Independent', 'HPB', 'QOSE'].includes(tag)) {
          associationCounts.set(tag, (associationCounts.get(tag) ?? 0) + 1);
        }
      });
    });

    const associationFilters = ['Independent', 'HPB', 'QOSE']
      .filter((tag) => (associationCounts.get(tag) ?? 0) > 0)
      .map((tag) => ({
        id: tag,
        label: filterLabel?.(tag) ?? tag,
        count: associationCounts.get(tag),
      }));

    const hasAssociations = associationFilters.length > 0;
    if (hasAssociations) {
      return [
        {
          id: 'all',
          label: filterLabel?.('all') ?? 'All Labs',
          count: (items ?? []).length,
        },
        ...associationFilters,
      ];
    }

    const counts: Record<string, number> = { all: (items ?? []).length };
    (items ?? []).forEach((item) => {
      const level = baseDifficulty(item.difficulty);
      if (DIFFICULTIES.includes(level as (typeof DIFFICULTIES)[number])) {
        counts[level] = (counts[level] ?? 0) + 1;
      }
    });
    const difficultyFilters = DIFFICULTIES.filter((level) => counts[level] > 0).map((level) => ({
      id: level,
      label:
        filterLabel?.(level) ??
        level.charAt(0).toUpperCase() + level.slice(1),
      count: counts[level],
    }));
    return [
      {
        id: 'all',
        label: filterLabel?.('all') ?? 'All',
        count: counts.all,
      },
      ...difficultyFilters,
    ];
  }, [filterLabel, items]);

  const filteredItems = useMemo(() => {
    let result = items;
    if (activeFilter !== 'all') {
      if (['Independent', 'HPB', 'QOSE'].includes(activeFilter)) {
        result = result.filter((item) => (item.tags ?? []).includes(activeFilter));
      } else {
        result = result.filter((item) => baseDifficulty(item.difficulty) === activeFilter);
      }
    }
    if (searchQuery) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          (item.tags ?? []).some((tag) => tag.toLowerCase().includes(q)),
      );
    }
    return result;
  }, [activeFilter, items, searchQuery]);

  const showEmpty = filteredItems.length === 0;

  return (
    <div className={className}>
      {showFilter && (
        <LearningFilterStrip
          filters={filters}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />
      )}

      {showSearch && (
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface border border-border-subtle rounded-md py-3 pl-11 pr-4 text-sm text-text-primary outline-none transition-colors focus:border-accent"
          />
        </div>
      )}

      <p className="mt-4 text-[12px] text-text-muted" role="status">
        {`${filteredItems.length} items`}
      </p>

      {showEmpty ? (
        <div className="mt-6 flex flex-col items-start gap-2 rounded-2xl border border-border-subtle bg-surface p-8">
          <h3 className="text-lg font-medium text-text-primary">
            {emptyTitle ?? "No items match this filter"}
          </h3>
          {emptyDescription && (
            <p className="text-sm text-text-muted">{emptyDescription}</p>
          )}
        </div>
      ) : (
        <div className={gridClassName}>
          {filteredItems.map((item) =>
            renderItem ? (
              <div key={item.key}>{renderItem(item)}</div>
            ) : (
              (() => {
                const { key, ...cardProps } = item;
                return <LearningCard key={key} {...cardProps} />;
              })()
            ),
          )}
        </div>
      )}
    </div>
  );
};

export default LearningCatalogue;
