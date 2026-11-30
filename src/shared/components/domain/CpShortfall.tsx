import Button from '@/shared/components/ui/Button';
import InlineAlert from '@/shared/components/ui/InlineAlert';
import { STUDENT_ROUTES } from '@/shared/config/routes';
import { cn } from '@/shared/utils/cn';
import type { CpBalance } from '@/core/services/responseSchemas';
import { formatCpValue } from './CpAmount';

export interface CpShortfallProps {
  balance: CpBalance;
  cost: number;
  earnTo?: string;
  className?: string;
}

const CpShortfall = ({ balance, cost, earnTo, className }: CpShortfallProps) => {
  if (!Number.isFinite(cost) || cost <= balance.balance) return null;

  const shortfall = Math.max(0, cost - balance.balance);

  return (
    <InlineAlert variant="warning" title="Not enough confirmed CP" className={className}>
      <div className="flex flex-wrap items-center gap-3">
        <span>
          You need {formatCpValue(shortfall)} more CP for this purchase.
          {balance.status === 'syncing' || balance.pending > 0
            ? ' Your balance may still be confirming.'
            : ''}
        </span>
        <Button to={earnTo ?? STUDENT_ROUTES.earn} size="sm" variant="secondary">
          Earn CP
        </Button>
      </div>
    </InlineAlert>
  );
};

export default CpShortfall;
