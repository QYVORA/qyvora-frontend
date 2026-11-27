import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Clock, Info, Sparkles } from 'lucide-react';
import type { MessageType } from '@/shared/messaging/messagePolicy';
import { cn } from '@/shared/utils/cn';

export type NoticeType = MessageType;

interface NoticeProps {
  type: NoticeType;
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const NOTICE_PRESENTATION: Record<
  NoticeType,
  { icon: React.ReactNode; iconClassName: string }
> = {
  info: { icon: <Info className="h-4 w-4" />, iconClassName: 'text-info' },
  success: { icon: <CheckCircle2 className="h-4 w-4" />, iconClassName: 'text-success' },
  warning: { icon: <AlertTriangle className="h-4 w-4" />, iconClassName: 'text-warning' },
  error: { icon: <AlertOctagon className="h-4 w-4" />, iconClassName: 'text-danger' },
  beta: { icon: <Sparkles className="h-4 w-4" />, iconClassName: 'text-accent' },
  'coming-soon': { icon: <Clock className="h-4 w-4" />, iconClassName: 'text-text-muted' },
};

const Notice: React.FC<NoticeProps> = ({ type, title, children, className }) => {
  const presentation = NOTICE_PRESENTATION[type];

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      data-message-type={type}
      className={cn(
        'flex items-start gap-3 rounded-2xl border border-border-subtle bg-surface p-[var(--app-card-pad)]',
        className,
      )}
    >
      <span className={cn('mt-0.5 shrink-0', presentation.iconClassName)} aria-hidden="true">
        {presentation.icon}
      </span>
      <div className="min-w-0">
        {title && <p className="text-sm font-bold text-text-primary">{title}</p>}
        <div className="type-body-sm mt-0.5">{children}</div>
      </div>
    </div>
  );
};

Notice.displayName = 'Notice';

export default Notice;
