import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { KeyRound, ReceiptText, ShoppingBag, Wallet } from 'lucide-react';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import SEO from '@/shared/components/SEO';
import PageHeader from '@/shared/components/ui/PageHeader';
import PageBody from '@/shared/components/layout/PageBody';
import SectionCard from '@/shared/components/ui/SectionCard';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { CpAmount, CpBalanceStatus, CpEarningMeter } from '@/shared/components/domain';
import CpCatalogItemCard from '@/shared/components/cp/CpCatalogItemCard';
import useCpWallet from '@/features/student/hooks/useCpWallet';
import { useCpTransfers } from '@/features/student/hooks/useCpEconomy';
import { usePageDataReady } from '@/shared/components/PageLoader';
import {
  EmptyState,
  ErrorState,
  InlineAlert,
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
  children,
}: WalletRegionStateProps) => {
  if (loading) return null;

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
  const metadata = asRecord(row.metadata);
  const id = String(row.eventId ?? row._id ?? row.id ?? `row-${index}`);
  const dateValue = row.at ?? row.createdAt;
  return {
    id,
    label: String(row.type ?? 'Points transaction'),
    detail: String(row.sku ?? row.reason ?? metadata.reason ?? row.note ?? ''),
    points: Number(row.points ?? 0) || 0,
    date: dateValue ? new Date(String(dateValue)).toLocaleDateString('en-GB') : '-',
  };
}

const WalletPage = () => {
  const { addToast } = useToast();
  const { balance, catalog, entitlements, receipts, loading, errors, refresh } = useCpWallet();
  const {
    items: transfers,
    loading: transfersLoading,
    error: transfersError,
    refresh: refreshTransfers,
  } = useCpTransfers();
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
    void refreshTransfers();
  }, [loadTransactions, refresh, refreshTransfers]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    if (!loading && !transactionsLoading && !transfersLoading) setInitialDataReady(true);
  }, [loading, transactionsLoading, transfersLoading]);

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
          description="CP buys private lab unlocks, deeper hints and cosmetics. Core curriculum stays free."
          metadata={
            loading ? (
              <span className="type-meta text-text-muted">Syncing CP balance…</span>
            ) : errors.balance ? (
              <span className="type-meta inline-flex items-center gap-1.5 text-text-muted">CP balance unavailable</span>
            ) : (
              <CpAmount value={balance.balance} className="type-meta text-base" />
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
          title="Balance status"
          icon={<Wallet className="h-5 w-5" />}
          description="Confirmed CP is spendable. Pending CP is visible until confirmation finishes."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <CpBalanceStatus balance={balance} />
              {balance.updatedAt ? (
                <p className="type-meta text-text-muted">
                  Updated {new Date(balance.updatedAt).toLocaleString('en-GB')}
                </p>
              ) : null}
            </div>
            <CpEarningMeter balance={balance} />
          </div>
        </SectionCard>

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
          >
            <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
              {shopItems.map((item) => (
                <CpCatalogItemCard
                  key={item.sku}
                  item={item}
                  owned={entitlements.some((owned) => owned.sku === item.sku)}
                  balance={balance.balance}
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
          title="CP transfers"
          icon={<Wallet className="h-5 w-5" />}
          description="Server-recorded CP transfers, including fees and status."
          actions={<Button type="button" size="sm" variant="ghost" onClick={() => void refreshTransfers()}>Refresh</Button>}
        >
          <WalletRegionState
            loading={transfersLoading}
            failed={transfersError}
            hasData={transfers.length > 0}
            errorTitle="CP transfers could not be loaded"
            errorMessage="Recent CP transfers could not be loaded. Try again."
            emptyTitle="No CP transfers recorded yet."
            onRetry={() => void refreshTransfers()}
          >
            <ul className="divide-y divide-border-subtle">
              {transfers.map((transfer, index) => (
                <li key={`${transfer.id ?? transfer.transferId ?? index}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">
                      {transfer.fromHandle ? `@${transfer.fromHandle} → ` : ''}@{transfer.toHandle}
                    </p>
                    <p className="type-meta truncate text-text-muted">
                      {transfer.status}
                      {transfer.reason ?? transfer.note ? ` · ${transfer.reason ?? transfer.note}` : ''}
                      {transfer.createdAt ?? transfer.at
                        ? ` · ${new Date(String(transfer.createdAt ?? transfer.at)).toLocaleDateString('en-GB')}`
                        : ''}
                    </p>
                  </div>
                  <span className="flex items-center gap-3 text-sm font-medium text-accent">
                    <CpAmount value={transfer.amount} variant="compact" />
                    <span className="type-meta text-text-muted">fee <CpAmount value={transfer.fee} variant="compact" /></span>
                  </span>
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

        <Card className="flex flex-col gap-3 p-[var(--app-card-pad)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            <p className="min-w-0 text-sm text-text-secondary sm:flex-1">
              Need more CP? Complete labs, quizzes and missions. Nothing in the core curriculum is paywalled.
            </p>
          </div>
          <Button to="/dashboard/labs" variant="secondary" className="sm:shrink-0">Go to labs</Button>
        </Card>
      </PageBody>
    </div>
  );
};

export default WalletPage;
