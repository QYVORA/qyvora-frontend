import { ArrowDownLeft, ArrowUpRight, Clock, CheckCircle2, XCircle, ShoppingBag, Trophy, Gift } from 'lucide-react';
import { CpAmount } from '@/shared/components/domain';
import { Card } from '@/shared/components/ui/Card';
import { cn } from '@/shared/utils/cn';

export interface Transaction {
  id: string;
  type: 'earn' | 'spend' | 'transfer_in' | 'transfer_out' | 'reward' | 'purchase' | 'refund';
  label: string;
  detail?: string;
  amount: number;
  status?: 'pending' | 'confirmed' | 'failed';
  date: string;
  hash?: string;
}

interface TransactionCardProps {
  transaction: Transaction;
  onClick?: () => void;
}

const getTransactionIcon = (type: Transaction['type'], status?: Transaction['status']) => {
  if (status === 'pending') return <Clock className="h-5 w-5" />;
  if (status === 'failed') return <XCircle className="h-5 w-5" />;
  
  switch (type) {
    case 'earn':
    case 'reward':
      return <Trophy className="h-5 w-5" />;
    case 'spend':
    case 'purchase':
      return <ShoppingBag className="h-5 w-5" />;
    case 'transfer_in':
      return <ArrowDownLeft className="h-5 w-5" />;
    case 'transfer_out':
      return <ArrowUpRight className="h-5 w-5" />;
    case 'refund':
      return <Gift className="h-5 w-5" />;
    default:
      return <CheckCircle2 className="h-5 w-5" />;
  }
};

const getStatusBadge = (status?: Transaction['status']) => {
  if (!status || status === 'confirmed') return null;
  
  const styles = {
    pending: 'bg-accent/10 text-accent border-accent/20',
    failed: 'bg-danger/10 text-danger border-danger/20',
  };
  
  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
      styles[status]
    )}>
      {status === 'pending' ? <Clock className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export const TransactionCard = ({ transaction, onClick }: TransactionCardProps) => {
  const isPositive = transaction.amount > 0;
  const isNegative = transaction.amount < 0;
  
  return (
    <Card
      onClick={onClick}
      ariaLabel={onClick ? `View ${transaction.label} transaction details` : undefined}
      interactive={!!onClick}
      className={cn(
        'flex w-full items-center justify-between gap-4 p-3 transition-colors hover:bg-bg-card sm:p-4',
        onClick && 'cursor-pointer',
        !onClick && 'cursor-default'
      )}
    >
      {/* Left: Icon + Info */}
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className={cn(
          'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
          transaction.status === 'failed' && 'bg-danger/10 text-danger',
          transaction.status === 'pending' && 'bg-accent/10 text-accent',
          !transaction.status && isPositive && 'bg-accent/10 text-accent',
          !transaction.status && isNegative && 'bg-bg-card text-text-secondary',
        )}>
          {getTransactionIcon(transaction.type, transaction.status)}
        </div>
        
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-medium text-text-primary">
              {transaction.label}
            </p>
            {getStatusBadge(transaction.status)}
          </div>
          
          {transaction.detail && (
            <p className="type-meta mt-0.5 truncate text-text-muted">
              {transaction.detail}
            </p>
          )}
          
          <p className="type-meta mt-1 text-text-tertiary">
            {transaction.date}
          </p>
        </div>
      </div>

      {/* Right: Amount */}
      <div className="flex shrink-0 flex-col items-end gap-1">
        <div className={cn(
          'text-lg font-bold',
          isPositive && 'text-accent',
          isNegative && 'text-text-primary',
          transaction.status === 'failed' && 'text-danger opacity-60'
        )}>
          {isPositive && <span aria-hidden="true">+</span>}
          <CpAmount
            value={Math.abs(transaction.amount)}
            variant="compact"
            ariaLabel={`${isPositive ? '+' : ''}${transaction.amount} CP`}
          />
        </div>
      </div>
    </Card>
  );
};
