import { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyRound, ReceiptText, ShoppingBag, Wallet } from 'lucide-react';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import SEO from '@/shared/components/SEO';
import PageHeader from '@/shared/components/ui/PageHeader';
import PageBody from '@/shared/components/layout/PageBody';
import SectionCard from '@/shared/components/ui/SectionCard';
import Button from '@/shared/components/ui/Button';
import CpLogo from '@/shared/components/CpLogo';
import CpCatalogItemCard from '@/shared/components/cp/CpCatalogItemCard';
import useCpWallet from '@/features/student/hooks/useCpWallet';
import { asArray, asRecord } from '@/shared/utils/safeData';

interface HistoryRow {
  id: string;
  label: string;
  detail: string;
  points: number;
  date: string;
}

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
  const { balance, catalog, entitlements, receipts, loading, refresh } = useCpWallet();
  const [transactions, setTransactions] = useState<unknown[]>([]);

  const loadTransactions = useCallback(async () => {
    try {
      const response = await request.get<{ items?: unknown[] }>('/cp/transactions?limit=100');
      setTransactions(asArray<unknown>(response.data.items));
    } catch {
      setTransactions([]);
    }
  }, []);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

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
            <span className="type-meta inline-flex items-center gap-1.5">
              <CpLogo className="h-4 w-4" alt="" />
              <span className="text-base font-medium text-accent">{balance}</span>
              CP
            </span>
          }
          actions={<Button to="/dashboard/marketplace" variant="secondary">Browse marketplace</Button>}
        />

        {loading ? (
          <p role="status" className="text-sm text-text-muted">Loading your wallet…</p>
        ) : (
          <>
            <SectionCard
              title="Shop"
              icon={<ShoppingBag className="h-5 w-5" />}
              description="Prices come from the server. Purchases are confirmed before any CP is spent."
              actions={<span className="type-meta text-text-secondary">{shopItems.length} items</span>}
            >
              {shopItems.length === 0 ? (
                <p className="text-sm text-text-secondary">No standalone catalog items are available right now.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {shopItems.map((item) => (
                    <CpCatalogItemCard
                      key={item.sku}
                      item={item}
                      owned={entitlements.some((owned) => owned.sku === item.sku)}
                      balance={balance}
                      onPurchased={(result) => {
                        void Promise.all([refresh(), loadTransactions()]).then(() => {
                          addToast(result.alreadyOwned ? 'Already owned. No CP was spent.' : `${item.title} unlocked.`, 'success');
                        });
                      }}
                    />
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="Owned entitlements"
              icon={<KeyRound className="h-5 w-5" />}
              actions={<span className="type-meta text-text-secondary">{entitlements.length} owned</span>}
            >
              {entitlements.length === 0 ? (
                <p className="text-sm text-text-secondary">You have not unlocked anything yet.</p>
              ) : (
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
              )}
            </SectionCard>

            <SectionCard
              title="CP history"
              icon={<ReceiptText className="h-5 w-5" />}
              description="Recent receipts and CP transactions."
            >
              {history.length === 0 ? (
                <p className="text-sm text-text-secondary">No CP activity recorded yet.</p>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {history.map((row, index) => (
                    <li key={`${row.id}-${index}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-text-primary">{row.label}</p>
                        <p className="type-meta truncate text-text-muted">{row.detail} · {row.date}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-accent">
                        {row.points > 0 ? '+' : ''}{row.points}
                        <CpLogo className="h-3.5 w-3.5" alt="" />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border-subtle bg-surface p-[var(--app-card-pad)]">
              <Wallet className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <p className="min-w-0 flex-1 text-sm text-text-secondary">
                Need more CP? Complete labs, quizzes and missions. Nothing in the core curriculum is paywalled.
              </p>
              <Button to="/dashboard/labs" variant="secondary">Go to labs</Button>
            </div>
          </>
        )}
      </PageBody>
    </div>
  );
};

export default WalletPage;
