import type { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { IconMinus } from '@/shared/components/icons';

export interface TrendData {
  direction: 'up' | 'down' | 'flat';
  value: string;
  label?: string;
}

export interface StatCardProps extends React.HTMLAttributes<HTMLElement> {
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
  switch (direction) {
    case 'up':
      return <TrendingUp className="w-3 h-3 text-accent" />;
    case 'down':
      return <TrendingDown className="w-3 h-3 text-danger" />;
    default:
      return <IconMinus size={12} className="text-text-muted" />;
  }
};

const StatCard = ({
  icon, label, value, trend, accent, layout = 'stack', className, onClick, href,
  ...rest
}: StatCardProps) => {
  const Tag = href ? 'a' : onClick ? 'button' : 'div';
  const hrefProps = href ? { href } : {};
  const clickProps = onClick ? { onClick, type: 'button' as const } : {};

  if (layout === 'row') {
    return (
      <Tag
        className={`flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 md:p-5 ${accent ? 'border-accent/55' : ''} ${onClick || href ? 'cursor-pointer hover:border-accent/40' : ''} ${className ?? ''}`}
        {...hrefProps}
        {...clickProps}
        {...rest}
      >
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-bg-card">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <div className="text-kicker truncate text-text-muted">{label}</div>
          <div className={`truncate text-base font-bold text-text-primary md:text-lg ${accent ? 'text-accent' : ''}`}>
            {value}
          </div>
        </div>
      </Tag>
    );
  }

  return (
    <Tag
      className={`rounded-2xl border border-border-subtle bg-surface p-5 transition-[border-color,box-shadow,transform] duration-[var(--dur-base)] ease-[var(--ease-smooth)] ${
        accent ? 'border-accent/55' : ''
      } ${onClick || href ? 'cursor-pointer hover:border-accent/40 active:scale-[0.98]' : ''} ${className ?? ''}`}
      {...hrefProps}
      {...clickProps}
      {...rest}
    >
      <div className="flex items-center gap-3 mb-3">
        {icon && (
          <div className="flex h-10 w-10 items-center justify-center">
            {icon}
          </div>
        )}
        <span className="text-xs font-black uppercase tracking-widest text-text-tertiary">{label}</span>
      </div>
      <div className="flex items-end gap-3 min-w-0">
        <div className={`font-mono truncate text-[clamp(14px,4.4vw,18px)] font-bold leading-none tabular-nums min-w-0 ${
          accent ? 'text-accent' : 'text-text-primary'
        }`}>
          {value}
        </div>
        {trend && (
          <div className={`flex shrink-0 items-center gap-1 text-xs font-bold font-mono ${
            trend.direction === 'up' ? 'text-accent' : trend.direction === 'down' ? 'text-danger' : 'text-text-muted'
          }`}>
            <TrendIcon direction={trend.direction} />
            <span className="truncate">{trend.value}</span>
            {trend.label && <span className="text-text-muted/60 text-xs truncate">({trend.label})</span>}
          </div>
        )}
      </div>
    </Tag>
  );
};

export default StatCard;
