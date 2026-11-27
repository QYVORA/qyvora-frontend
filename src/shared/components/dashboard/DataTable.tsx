import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button, Input, Select } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { useTranslation } from './useTranslation';

export interface Column<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  sortable?: boolean;
  hideOnMobile?: boolean;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFilter?: (item: T, query: string) => boolean;
  pageSize?: number;
  emptyIcon?: ReactNode;
  emptyTitle?: string;
  emptyAction?: ReactNode;
  mobileCard?: (item: T) => ReactNode;
  minWidth?: string;
}

type SortDirection = 'asc' | 'desc';
type AriaSort = 'none' | 'ascending' | 'descending';

function DataTable<T>({
  data,
  columns,
  keyExtractor,
  searchable,
  searchPlaceholder,
  searchFilter,
  pageSize: initialPageSize = 25,
  emptyIcon,
  emptyTitle,
  emptyAction,
  mobileCard,
  minWidth = 'min-w-[640px]',
}: DataTableProps<T>) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const filtered = useMemo(() => {
    if (!query.trim() || !searchFilter) return data;
    const q = query.toLowerCase();
    return data.filter((item) => searchFilter(item, q));
  }, [data, query, searchFilter]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const va = (a as unknown as Record<string, string | number | null | undefined>)[sortKey];
      const vb = (b as unknown as Record<string, string | number | null | undefined>)[sortKey];
      if (va == null) return 1;
      if (vb == null) return -1;
      const cmp = typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const visibleColumns = columns.filter((column) => !column.hideOnMobile);

  return (
    <div className="space-y-4">
      {(searchable || searchFilter) && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="w-full sm:max-w-xs">
            <Input
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              placeholder={searchPlaceholder ?? t('dashboard.table.searchPlaceholder')}
              aria-label={searchPlaceholder ?? t('dashboard.table.search')}
              icon={<Search className="h-4 w-4" aria-hidden="true" />}
              className="min-h-[48px] rounded-md"
            />
          </div>
          <span role="status" aria-live="polite" className="type-meta">
            {t('dashboard.table.results', { count: sorted.length })}
          </span>
        </div>
      )}

      {paginated.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface px-4 py-12 text-center">
          {emptyIcon && <div className="mx-auto mb-3 opacity-40">{emptyIcon}</div>}
          <p className="type-body-sm text-text-muted">{emptyTitle ?? t('dashboard.table.empty')}</p>
          {emptyAction}
        </div>
      ) : (
        <>
          {mobileCard && (
            <div className="space-y-4 md:hidden">
              {paginated.map((item) => (
                <div key={keyExtractor(item)}>{mobileCard(item)}</div>
              ))}
            </div>
          )}

          <div className="hidden overflow-hidden rounded-2xl border border-border-subtle bg-surface md:block">
            <div className="overflow-x-auto">
              <table className={cn('w-full text-left', minWidth)}>
                <thead className="border-b border-border-subtle bg-canvas">
                  <tr>
                    {visibleColumns.map((col) => {
                      const ariaSort: AriaSort = sortKey === col.key
                        ? (sortDir === 'asc' ? 'ascending' : 'descending')
                        : 'none';
                      const SortIcon = sortKey === col.key
                        ? (sortDir === 'asc' ? ArrowUp : ArrowDown)
                        : ArrowUpDown;

                      return (
                        <th
                          key={col.key}
                          scope="col"
                          aria-sort={col.sortable ? ariaSort : undefined}
                          className={cn('px-4 py-2', col.headerClassName ?? '')}
                        >
                          {col.sortable ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              ariaLabel={t('dashboard.table.sortBy', { column: col.header })}
                              onClick={() => handleSort(col.key)}
                              trailingIcon={<SortIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                              className={cn(
                                'min-h-[48px] w-full justify-start gap-2 rounded-md px-2 text-left type-label text-text-muted',
                                sortKey === col.key && 'text-accent',
                              )}
                            >
                              {col.header}
                            </Button>
                          ) : (
                            <span className="type-label text-text-muted">{col.header}</span>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {paginated.map((item) => (
                    <tr key={keyExtractor(item)} className="transition-colors duration-[var(--dur-fast)] hover:bg-surface-raised">
                      {visibleColumns.map((col) => (
                        <td key={col.key} className={cn('px-4 py-3 type-body-sm text-text-secondary', col.className ?? '')}>
                          {col.render(item)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Select
                  value={String(pageSize)}
                  onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}
                  aria-label={t('dashboard.table.itemsPerPage')}
                  options={[10, 25, 50, 100].map((count) => ({
                    value: String(count),
                    label: t('dashboard.table.pageSize', { count }),
                  }))}
                  className="w-auto min-h-[48px] rounded-md"
                />
                <span role="status" aria-live="polite" className="type-meta">
                  {t('dashboard.table.pageStatus', { page: safePage, total: totalPages })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={<ChevronLeft className="h-5 w-5" aria-hidden="true" />}
                  ariaLabel={t('dashboard.table.previousPage')}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={safePage <= 1}
                  className="min-h-[48px] min-w-[48px] rounded-md px-0"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={<ChevronRight className="h-5 w-5" aria-hidden="true" />}
                  ariaLabel={t('dashboard.table.nextPage')}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={safePage >= totalPages}
                  className="min-h-[48px] min-w-[48px] rounded-md px-0"
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default DataTable;
