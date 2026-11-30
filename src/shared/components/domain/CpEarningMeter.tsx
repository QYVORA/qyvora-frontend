import InlineAlert from '@/shared/components/ui/InlineAlert';
import Progress from '@/shared/components/ui/Progress';
import { cn } from '@/shared/utils/cn';
import type { CpBalance } from '@/core/services/responseSchemas';
import CpAmount from './CpAmount';

export interface CpEarningMeterProps {
  balance: CpBalance;
  className?: string;
}

const CpEarningMeter = ({ balance, className }: CpEarningMeterProps) => {
  const cap = balance.dailyCap;
  const earned = balance.dailyEarned;

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="type-label text-text-secondary">Earned today</span>
        <CpAmount value={earned} variant="compact" className="type-meta" />
      </div>
      {cap > 0 ? (
        <>
          <Progress
            value={earned}
            max={cap}
            label="Daily CP earning limit"
            showValue
            size="sm"
          />
          {earned >= cap ? (
            <InlineAlert variant="info" title="Daily soft cap reached">
              Additional CP earned today may be reduced. Limits come from the server economy config.
            </InlineAlert>
          ) : null}
        </>
      ) : (
        <InlineAlert variant="info" title="Earning limit syncing">
          Limited information is available until the server economy config loads.
        </InlineAlert>
      )}
    </div>
  );
};

export default CpEarningMeter;
