import Badge from '@/shared/components/ui/Badge';
import { cn } from '@/shared/utils/cn';
import { formatCpValue } from './CpAmount';
import type { CpBalance } from '@/core/services/responseSchemas';

export interface CpBalanceStatusProps {
  balance: CpBalance;
  className?: string;
}

const STATUS_MAP: Record<string, { label: string; variant: 'success' | 'info' | 'warning' | 'danger' | 'default' }> = {
  confirmed: { label: 'Confirmed', variant: 'success' },
  ready: { label: 'Confirmed', variant: 'success' },
  pending: { label: 'Pending confirmation', variant: 'warning' },
  queued: { label: 'Queued', variant: 'warning' },
  syncing: { label: 'Syncing', variant: 'info' },
  unavailable: { label: 'Status unavailable', variant: 'default' },
  unavailable_chain: { label: 'Status unavailable', variant: 'default' },
  error: { label: 'Status unavailable', variant: 'danger' },
};

const CpBalanceStatus = ({ balance, className }: CpBalanceStatusProps) => {
  const status = STATUS_MAP[balance.status] ?? { label: 'Status unavailable', variant: 'default' as const };

  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', className)}>
      <Badge variant={status.variant} size="sm">{status.label}</Badge>
      <span className="type-meta text-text-secondary">
        {formatCpValue(balance.confirmed)} confirmed · {formatCpValue(balance.pending)} pending
      </span>
    </div>
  );
};

export default CpBalanceStatus;
