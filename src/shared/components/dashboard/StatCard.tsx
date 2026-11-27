import type { HTMLAttributes, ReactNode } from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { Button } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';

export interface TrendData {
  direction: 'up' | 'down' | 'flat';
  value: string;
  label?: string;
}

export interface StatCardProps extends HTMLAttributes<HTMLElement> {
  icon?: ReactNode;
  label: string;
  value: ReactNode;
  trend?: TrendData;
  accent?: boolean;
  layout?: 'stack' | 'row';
  onClick?: () => void;
  href?: string;
}

const TrendIcon = ({ direction }: { direction: TrendData['direction'] }) => {
  if (direction === 'up') return <TrendingUp className="h-3 w-3" aria-hidden="true" />;
  if (direction === 'down') return <TrendingDown className="h-3 w-3" aria-hidden="true" />;
  return <Minus className="h-3 w-3" aria-hidden="true" />;
};

const StatCard = ({
  icon,
  label,
  value,
  trend,
  accent,
  layout = 'stack',
  className,
  onClick,
  href,
  ...rest
}: StatCardProps) => {
  const cardClass = cn(
    'flex w-full flex-col items-start justify-start gap-3 rounded-2xl border border-border-subtle bg-surface p-[var(--app-card-pad)] text-left text-text-primary transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)]',
    layout === 'row' && 'flex-row items-center',
    className,
  );
  const interactiveClass = cn(cardClass, 'min-h-[48px] whitespace-normal hover:border-border-strong');
  const trendColor = trend?.direction === 'up'
    ? 'text-accent'
    : trend?.direction === 'down'
      ? 'text-danger'
      : 'text-text-muted';

  const content = (
    <>
      <div className="flex items-center gap-2">
        {icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-text-muted [&_svg]:h-5 [&_svg]:w-5">
            {icon}
          </span>
        )}
        <span className="text-kicker font-medium uppercase text-text-muted">{label}</span>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <span className={cn(
          'min-w-0 truncate font-mono text-lg font-bold leading-none tabular-nums',
          accent ? 'text-accent' : 'text-text-primary',
        )}
        >
          {value}
        </span>
        {trend && (
          <span className={cn('flex items-center gap-1 font-mono text-xs font-medium', trendColor)}>
            <TrendIcon direction={trend.direction} />
            <span className="truncate">{trend.value}</span>
            {trend.label && <span className="text-text-muted">{`(${trend.label})`}</span>}
          </span>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Button href={href} variant="ghost" className={interactiveClass} {...rest}>
        {content}
      </Button>
    );
  }

  if (onClick) {
    return (
      <Button onClick={onClick} variant="ghost" className={interactiveClass} {...rest}>
        {content}
      </Button>
    );
  }

  return <div className={cardClass} {...rest}>{content}</div>;
};

export default StatCard;
