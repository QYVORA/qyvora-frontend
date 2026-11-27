import React from 'react';
import { X } from 'lucide-react';
import { canDismissMessage, type MessageType } from '@/shared/messaging/messagePolicy';
import { cn } from '@/shared/utils/cn';

export type TopStripType = Extract<MessageType, 'beta' | 'coming-soon'>;

interface TopStripBaseProps {
  type: TopStripType;
  children: React.ReactNode;
  className?: string;
}

interface TopStripDismissProps {
  onDismiss: () => void;
  dismissLabel: string;
}

type TopStripProps = TopStripBaseProps &
  (TopStripDismissProps | { onDismiss?: never; dismissLabel?: never });

const TopStrip: React.FC<TopStripProps> = ({
  type,
  children,
  onDismiss,
  dismissLabel,
  className,
}) => {
  const showDismiss = Boolean(onDismiss && dismissLabel && canDismissMessage(type));

  return (
    <aside
      role="status"
      data-message-type={type}
      className={cn(
        'flex w-full items-center gap-3 border-b border-border-subtle bg-surface px-[var(--app-gutter,12px)] py-1',
        className,
      )}
    >
      <p className="min-w-0 flex-1 text-sm text-text-secondary">{children}</p>
      {showDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="flex min-h-[44px] shrink-0 items-center justify-center rounded-md px-2 text-text-muted transition-colors hover:text-text-primary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </aside>
  );
};

TopStrip.displayName = 'TopStrip';

export default TopStrip;
