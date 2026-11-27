import React from 'react';
import { Clock, Sparkles } from 'lucide-react';
import type { MessageType } from '@/shared/messaging/messagePolicy';
import { cn } from '@/shared/utils/cn';
import { Card } from './Card';

export type InlineCardType = Extract<MessageType, 'beta' | 'coming-soon'>;

interface InlineCardProps {
  type: InlineCardType;
  title: React.ReactNode;
  description?: React.ReactNode;
  label?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const INLINE_CARD_PRESENTATION: Record<
  InlineCardType,
  { icon: React.ReactNode; iconClassName: string }
> = {
  beta: { icon: <Sparkles className="h-4 w-4" />, iconClassName: 'text-accent' },
  'coming-soon': { icon: <Clock className="h-4 w-4" />, iconClassName: 'text-text-muted' },
};

const InlineCard: React.FC<InlineCardProps> = ({
  type,
  title,
  description,
  label,
  action,
  className,
}) => {
  const presentation = INLINE_CARD_PRESENTATION[type];

  return (
    <Card as="section" className={cn('p-[var(--app-card-pad)]', className)}>
      <div data-message-type={type} className="flex items-start gap-3">
        <span
          className={cn(
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle',
            presentation.iconClassName,
          )}
          aria-hidden="true"
        >
          {presentation.icon}
        </span>
        <div className="min-w-0 flex-1">
          {label && <p className={cn('type-label', presentation.iconClassName)}>{label}</p>}
          <h3 className="text-base font-bold text-text-primary">{title}</h3>
          {description && <p className="type-body-sm mt-1">{description}</p>}
          {action && <div className="mt-3 flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      </div>
    </Card>
  );
};

InlineCard.displayName = 'InlineCard';

export default InlineCard;
