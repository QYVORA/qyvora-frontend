import { RefreshCw } from 'lucide-react';
import { Button } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { useTranslation } from './useTranslation';

export interface SyncIndicatorProps {
  lastSync: string | null;
  error?: string;
  onRetry?: () => void;
}

const SyncIndicator = ({ lastSync, error, onRetry }: SyncIndicatorProps) => {
  const { t } = useTranslation();
  const status = error
    ? error
    : lastSync
      ? t('dashboard.sync.lastUpdated', { time: lastSync })
      : t('dashboard.sync.noData');

  return (
    <div className="flex min-h-[48px] items-center justify-between gap-3 rounded-md border border-border-subtle bg-surface px-3 py-2">
      <p
        role="status"
        aria-live="polite"
        className={cn('flex items-center gap-2 type-meta', error ? 'text-danger' : 'text-text-muted')}
      >
        <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
        {status}
      </p>
      {error && onRetry && (
        <Button type="button" variant="secondary" size="sm" onClick={onRetry} className="min-h-[48px] rounded-md">
          {t('dashboard.sync.retry')}
        </Button>
      )}
    </div>
  );
};

export default SyncIndicator;
