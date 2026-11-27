import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { KeyRound, ReceiptText, ShoppingBag, Wallet } from 'lucide-react';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import SEO from '@/shared/components/SEO';
import PageHeader from '@/shared/components/ui/PageHeader';
import PageBody from '@/shared/components/layout/PageBody';
import SectionCard from '@/shared/components/ui/SectionCard';
import Button from '@/shared/components/ui/Button';
import { CpAmount } from '@/shared/components/domain';
import CpCatalogItemCard from '@/shared/components/cp/CpCatalogItemCard';
import useCpWallet from '@/features/student/hooks/useCpWallet';
import { usePageDataReady } from '@/shared/components/PageLoader';
import {
  EmptyState,
  ErrorState,
  InlineAlert,
  Skeleton,
  SkeletonCard,
  SkeletonRow,
} from '@/shared/components/ui';
import { asArray, asRecord } from '@/shared/utils/safeData';

interface HistoryRow {
  id: string;
  label: string;
  detail: string;
  points: number;
  date: string;
}

interface WalletRegionStateProps {
  loading: boolean;
  failed: boolean;
  hasData: boolean;
  errorTitle: string;
  errorMessage: string;
  emptyTitle: string;
  emptyDescription?: string;
  onRetry: () => void;
  skeleton: ReactNode;
  children: ReactNode;
}

const WalletRegionState = ({
  loading,
  failed,
  hasData,
  errorTitle,
  errorMessage,
  emptyTitle,
  emptyDescription,
  onRetry,
  skeleton,
  children,
}: WalletRegionStateProps) => {
  if (loading) return <>{skeleton}</>;

  if (failed && !hasData) {
    return (
      <div className="space-y-3">
        <ErrorState title={errorTitle} message={errorMessage} severity="error" />
        <Button type="button" size="sm" variant="secondary" onClick={onRetry}>Retry</Button>
      </div>
    );
  }

  if (!hasData) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="space-y-4">
      {failed ? (
        <InlineAlert variant="warning" title={errorTitle}>
          <div className="flex flex-wrap items-center gap-3">
            <span>{errorMessage}</span>
            <Button type="button" size="sm" variant="ghost" onClick={onRetry}>Retry</Button>
          </div>
        </InlineAlert>
      ) : null}
      {children}
    </div>
  );
};

function asHistoryRow(value: unknown, index: number): HistoryRow {
  const row = asRecord(value);
  const id = String(row.eventId ?? row._id ?? row.id ?? `row-${index}`);
  const dateValue = row.at ?? row.createdAt;
  return {
    id,
    label: String(row.type ?? 'Points transaction'),
    detail: String(row.sku ?? row.note ?? ''),
    points: Number(row.points ?? 0) || 0,
    date: dateValue ? new Date(String(dateValue)).toLocaleDateString('en-GB') : '-',
  };
}

const WalletPage = () => {
  const { addToast } = useToast();
  const { balance, catalog, entitlements, receipts, loading, errors, refresh } = useCpWallet();
  const [transactions, setTransactions] = useState<unknown[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState(false);
  const [initialDataReady, setInitialDataReady] = useState(false);

  const loadTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    try {
      const response = await request.get<{ items?: unknown[] }>('/cp/transactions?limit=100');
      setTransactions(asArray<unknown>(response.data.items));
      setTransactionsError(false);
    } catch {
      setTransactionsError(true);
    } finally {
      setTransactionsLoading(false);
    }
  }, []);

  const retryHistory = useCallback(() => {
    void refresh();
    void loadTransactions();
  }, [loadTransactions, refresh]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    if (!loading && !transactionsLoading) setInitialDataReady(true);
  }, [loading, transactionsLoading]);

  usePageDataReady(initialDataReady);

  const shopItems = useMemo(
    () => catalog.filter((item) => !item.requiresResourceId),
    [catalog],
  );

  const history = useMemo(
    () => [...receipts, ...transactions].map(asHistoryRow),
    [receipts, transactions],
  );

  return (
    <div className="min-h-full bg-canvas">
      <SEO title="CP Wallet" description="Check your CyberPoints balance, shop, entitlements and spending history." noindex />
      <PageBody spacing="sections">
        <PageHeader
          kicker="CP Wallet"
          title="Your CP wallet"
          description="CP buys private lab unlocks, deeper hints, resource packs and cosmetics. Core curriculum stays free."
          metadata={
            loading ? (
              <Skeleton className="h-6 w-28" />
            ) : errors.balance ? (
              <span className="type-meta inline-flex items-center gap-1.5 text-text-muted">CP balance unavailable</span>
            ) : (
              <CpAmount value={balance} className="type-meta text-base" />
            )
          }
          actions={<Button to="/dashboard/marketplace" variant="secondary">Browse marketplace</Button>}
        />

        {!loading && errors.balance ? (
          <InlineAlert variant="warning" title="CP balance unavailable">
            <div className="flex flex-wrap items-center gap-3">
              <span>Your CP balance could not be loaded. Try again.</span>
              <Button type="button" size="sm" variant="ghost" onClick={() => void refresh()}>Retry</Button>
            </div>
          </InlineAlert>
        ) : null}

        <SectionCard
          title="Shop"
          icon={<ShoppingBag className="h-5 w-5" />}
          description="Prices come from the server. Purchases are confirmed before any CP is spent."
          actions={<span className="type-meta text-text-secondary">{shopItems.length} items</span>}
        >
          <WalletRegionState
            loading={loading}
            failed={errors.catalog}
            hasData={shopItems.length > 0}
            errorTitle="Shop could not be loaded"
            errorMessage="The CP catalog could not be loaded. Try again."
            emptyTitle="No standalone catalog items are available right now."
            onRetry={() => void refresh()}
            skeleton={
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <SkeletonCard key={index} media={false} lines={3} />
                ))}
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {shopItems.map((item) => (
                <CpCatalogItemCard
                  key={item.sku}
                  item={item}
                  owned={entitlements.some((owned) => owned.sku === item.sku)}
                  balance={balance}
                  onPurchased={(result) => {
                    void Promise.all([refresh(), loadTransactions()]).then(() => {
                      addToast(
                        result.alreadyOwned ? 'Already owned. No CP was spent.' : `${item.title} unlocked.`,
                        result.alreadyOwned ? 'info' : 'success',
                      );
                    });
                  }}
                />
              ))}
            </div>
          </WalletRegionState>
        </SectionCard>

        <SectionCard
          title="Owned entitlements"
          icon={<KeyRound className="h-5 w-5" />}
          actions={<span className="type-meta text-text-secondary">{entitlements.length} owned</span>}
        >
          <WalletRegionState
            loading={loading}
            failed={errors.entitlements}
            hasData={entitlements.length > 0}
            errorTitle="Entitlements could not be loaded"
            errorMessage="Your owned entitlements could not be loaded. Try again."
            emptyTitle="You have not unlocked anything yet."
            onRetry={() => void refresh()}
            skeleton={
              <div className="divide-y divide-border-subtle">
                {Array.from({ length: 3 }, (_, index) => (
                  <SkeletonRow key={index} avatar={false} lines={2} />
                ))}
              </div>
            }
          >
            <ul className="divide-y divide-border-subtle">
              {entitlements.map((entitlement, index) => (
                <li key={`${entitlement.sku}-${index}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">{entitlement.sku}</p>
                    <p className="type-meta text-text-muted">
                      {entitlement.resourceId ?? 'All resources'}
                      {entitlement.expiresAt ? ` · expires ${new Date(entitlement.expiresAt).toLocaleDateString('en-GB')}` : ''}
                    </p>
                  </div>
                  <span className="type-meta text-accent">Owned</span>
                </li>
              ))}
            </ul>
          </WalletRegionState>
        </SectionCard>

        <SectionCard
          title="CP history"
          icon={<ReceiptText className="h-5 w-5" />}
          description="Recent receipts and CP transactions."
        >
          <WalletRegionState
            loading={loading || transactionsLoading}
            failed={errors.receipts || transactionsError}
            hasData={history.length > 0}
            errorTitle="CP history could not be loaded"
            errorMessage="Recent CP activity could not be loaded. Try again."
            emptyTitle="No CP activity recorded yet."
            onRetry={retryHistory}
            skeleton={
              <div className="divide-y divide-border-subtle">
                {Array.from({ length: 3 }, (_, index) => (
                  <SkeletonRow key={index} avatar={false} lines={2} />
                ))}
              </div>
            }
          >
            <ul className="divide-y divide-border-subtle">
              {history.map((row, index) => (
                <li key={`${row.id}-${index}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">{row.label}</p>
                    <p className="type-meta truncate text-text-muted">{row.detail} · {row.date}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-accent">
                    {row.points > 0 ? <span aria-hidden="true">+</span> : null}
                    <CpAmount
                      value={row.points}
                      ariaLabel={`${row.points > 0 ? '+' : ''}${row.points} CP`}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </WalletRegionState>
        </SectionCard>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border-subtle bg-surface p-[var(--app-card-pad)]">
          <Wallet className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-sm text-text-secondary">
            Need more CP? Complete labs, quizzes and missions. Nothing in the core curriculum is paywalled.
          </p>
          <Button to="/dashboard/labs" variant="secondary">Go to labs</Button>
        </div>
      </PageBody>
    </div>
  );
};

export default WalletPage;
