import { useState, useMemo } from 'react';
import { ReceiptText, Loader2 } from 'lucide-react';
import { TransactionCard, type Transaction } from './TransactionCard';
import Button from '@/shared/components/ui/Button';
import { EmptyState, ErrorState } from '@/shared/components/ui';
import { Card } from '@/shared/components/ui/Card';

export type TransactionFilter = 'all' | 'earned' | 'spent' | 'transfers';

interface TransactionHistoryListProps {
  transactions: Transaction[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  onTransactionClick?: (transaction: Transaction) => void;
}

export const TransactionHistoryList = ({
  transactions,
  loading,
  error,
  onRetry,
  onTransactionClick,
}: TransactionHistoryListProps) => {
  const [filter, setFilter] = useState<TransactionFilter>('all');

  const filteredTransactions = useMemo(() => {
    if (filter === 'all') return transactions;
    
    if (filter === 'earned') {
      return transactions.filter(tx => 
        tx.type === 'earn' || tx.type === 'reward' || tx.type === 'transfer_in' || tx.type === 'refund'
      );
    }
    
    if (filter === 'spent') {
      return transactions.filter(tx => 
        tx.type === 'spend' || tx.type === 'purchase'
      );
    }
    
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (filter === 'transfers') {
      return transactions.filter(tx => 
        tx.type === 'transfer_in' || tx.type === 'transfer_out'
      );
    }

    return transactions;
  }, [transactions, filter]);

  const filters: { value: TransactionFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'earned', label: 'Earned' },
    { value: 'spent', label: 'Spent' },
    { value: 'transfers', label: 'Transfers' },
  ];

  if (loading && transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
        <p className="text-sm text-text-muted">Loading transactions…</p>
      </div>
    );
  }

  if (error && transactions.length === 0) {
    return (
      <div className="space-y-4 py-8">
        <ErrorState
          title="Transactions could not be loaded"
          message="Your transaction history is temporarily unavailable. Try again."
          severity="error"
        />
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText className="h-12 w-12" />}
        title="No transactions yet"
        description="Your CP activity will appear here once you earn or spend CP."
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filters.map(({ value, label }) => (
          <Card
            key={value}
            onClick={() => setFilter(value)}
            ariaLabel={`Filter by ${label.toLowerCase()} transactions`}
            interactive
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              filter === value
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-border bg-surface text-text-secondary hover:border-accent/50 hover:text-text-primary'
            }`}
          >
            {label}
          </Card>
        ))}
      </div>

      {/* Transaction List */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          title={`No ${filter === 'all' ? '' : filter} transactions`}
          description={`You haven't ${
            filter === 'earned'
              ? 'earned any CP'
              : filter === 'spent'
                ? 'spent any CP'
                : filter === 'transfers'
                  ? 'made any transfers'
                  : 'recorded any activity'
          } yet.`}
        />
      ) : (
        <div className="space-y-2">
          {filteredTransactions.map((transaction) => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              onClick={onTransactionClick ? () => onTransactionClick(transaction) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
};
