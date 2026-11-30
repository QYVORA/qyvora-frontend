import CpLogo from '@/shared/components/CpLogo';
import { cn } from '@/shared/utils/cn';

export type CpAmountVariant = 'full' | 'compact';

export interface CpAmountProps {
  value: number | string;
  variant?: CpAmountVariant;
  ariaLabel?: string;
  className?: string;
}

export const formatCpValue = (value: number | string): string => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value.toLocaleString('en-US') : '0';
  }
  const numeric = Number(value.replace(/,/g, ''));
  return Number.isFinite(numeric) ? numeric.toLocaleString('en-US') : value;
};

const CpAmount = ({ value, variant = 'full', ariaLabel, className }: CpAmountProps) => {
  const formatted = formatCpValue(value);
  const label = ariaLabel ?? `${formatted} CP`;

  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-1 font-medium tabular-nums text-accent',
        className,
      )}
    >
      {variant === 'compact' ? (
        <span aria-hidden="true">{formatted} CP</span>
      ) : (
        <>
          <CpLogo className="h-3.5 w-3.5 shrink-0" alt="" />
          <span aria-hidden="true">{formatted}</span>
        </>
      )}
    </span>
  );
};

export default CpAmount;
