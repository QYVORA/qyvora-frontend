import { Flame } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export interface StreakCountProps {
  days: number;
  ariaLabel?: string;
  className?: string;
}

const StreakCount = ({ days, ariaLabel, className }: StreakCountProps) => {
  const normalized = Number.isFinite(days) ? Math.max(0, Math.floor(days)) : 0;
  const formatted = normalized.toLocaleString('en-US');
  const label = ariaLabel ?? `${formatted} day streak`;

  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-1 font-medium tabular-nums text-text-secondary',
        className,
      )}
    >
      <Flame aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-warning" />
      <span aria-hidden="true">{formatted}</span>
    </span>
  );
};

export default StreakCount;
