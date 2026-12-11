import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, KeyRound } from 'lucide-react';
import request from '@/core/services/request';
import SEO from '@/shared/components/SEO';
import PageBody from '@/shared/components/layout/PageBody';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import useCpWallet from '@/features/student/economy/hooks/useCpWallet';
import { usePageDataReady } from '@/shared/components/PageLoader';
import { EmptyState } from '@/shared/components/ui';
import { asArray, asRecord } from '@/shared/utils/safeData';
import { WalletBalanceHero, TransactionHistoryList, type Transaction } from '@/features/student/economy/wallet/components';

function mapToTransaction(value: unknown, index: number): Transaction {
  const row = asRecord(value);
  const metadata = asRecord(row.metadata);
  const id = String(row.eventId ?? row._id ?? row.id ?? `tx-${index}`);
  const points = Number(row.points ?? row.amount ?? 0);
  const type = String(row.type ?? 'transfer').toLowerCase();
  const dateValue = row.at ?? row.createdAt;
  
  // Map backend type to wallet transaction type
  let txType: Transaction['type'] = 'earn';
  if (points < 0) txType = 'spend';
  if (type.includes('purchase') || type.includes('shop')) txType = 'purchase';
  if (type.includes('reward') || type.includes('earn') || type.includes('complete')) txType = 'reward';
  if (type.includes('transfer') && points > 0) txType = 'transfer_in';
  if (type.includes('transfer') && points < 0) txType = 'transfer_out';
  if (type.includes('refund')) txType = 'refund';
  
  return {
    id,
    type: txType,
    label: String(row.label ?? row.type ?? 'Transaction'),
    detail: String(row.sku ?? row.reason ?? metadata.reason ?? row.note ?? ''),
    amount: points,
    status: row.status ? String(row.status) as Transaction['status'] : undefined,
    date: dateValue ? new Date(String(dateValue)).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : '-',
    hash: String(row.txHash ?? row.transactionHash ?? ''),
  };
}

const WalletPage = () => {
  const { balance, entitlements, loading, errors, refresh } = useCpWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState(false);
  const [initialDataReady, setInitialDataReady] = useState(false);
  const [showEntitlements, setShowEntitlements] = useState(false);

  const loadTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    try {
      const response = await request.get<{ items?: unknown[] }>('/cp/transactions?limit=100');
      const rawTxs = asArray<unknown>(response.data.items);
      setTransactions(rawTxs.map(mapToTransaction));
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

  return (
    <div className="min-h-full bg-canvas">
      <SEO 
        title="CP Wallet" 
        description="Your QYVORA CyberPoints wallet: balance, transactions and earning opportunities." 
        noindex 
      />
      
      <PageBody spacing="sections">
        {/* Balance Hero */}
        <WalletBalanceHero
          balance={balance.balance}
          pending={balance.pending}
          updatedAt={balance.updatedAt ?? undefined}
          loading={loading}
          error={errors.balance}
          onRetry={() => void refresh()}
        />

        {/* Transaction History */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-text-primary">Transaction History</h2>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={() => void loadTransactions()}
              disabled={transactionsLoading}
            >
              Refresh
            </Button>
          </div>
          
          <TransactionHistoryList
            transactions={transactions}
            loading={transactionsLoading}
            error={transactionsError}
            onRetry={retryHistory}
          />
        </div>

        {/* Entitlements (Collapsible) */}
        <div className="space-y-3">
          <Card
            onClick={() => setShowEntitlements(!showEntitlements)}
            ariaLabel={`${showEntitlements ? 'Hide' : 'Show'} owned entitlements`}
            interactive
            className="flex w-full items-center justify-between p-4 transition-colors hover:bg-bg-card"
          >
            <div className="flex items-center gap-3">
              <KeyRound className="h-5 w-5 text-accent" />
              <div>
                <h3 className="text-lg font-bold text-text-primary">Owned Entitlements</h3>
                <p className="type-meta text-text-muted">{entitlements.length} items unlocked</p>
              </div>
            </div>
            {showEntitlements ? (
              <ChevronUp className="h-5 w-5 text-text-secondary" />
            ) : (
              <ChevronDown className="h-5 w-5 text-text-secondary" />
            )}
          </Card>

          {showEntitlements && (
            <Card className="p-4">
              {errors.entitlements ? (
                <div className="space-y-3 py-4">
                  <p className="text-sm text-danger">Entitlements could not be loaded.</p>
                  <Button size="sm" variant="secondary" onClick={() => void refresh()}>
                    Retry
                  </Button>
                </div>
              ) : entitlements.length === 0 ? (
                <EmptyState
                  title="No entitlements yet"
                  description="Items you unlock with CP will appear here."
                />
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {entitlements.map((entitlement, index) => (
                    <li 
                      key={`${entitlement.sku}-${index}`} 
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-text-primary">
                          {entitlement.sku}
                        </p>
                        <p className="type-meta text-text-muted">
                          {entitlement.resourceId ?? 'All resources'}
                          {entitlement.expiresAt 
                            ? ` · expires ${new Date(entitlement.expiresAt).toLocaleDateString('en-GB')}` 
                            : ''
                          }
                        </p>
                      </div>
                      <span className="type-meta text-accent">Owned</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </PageBody>
    </div>
  );
};

export default WalletPage;
