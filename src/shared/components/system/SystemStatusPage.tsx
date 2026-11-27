import React, { useId } from 'react';
import { useParams } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { Card } from '@/shared/components/ui/Card';
import Button from '@/shared/components/ui/Button';
import {
  SYSTEM_STATUS_ACTION_ICONS,
  SYSTEM_STATUS_CONFIG,
  type SystemStatusAction,
  type SystemStatusKey,
  normalizeSystemStatusKey,
} from '@/shared/config/systemStatus';

const TONE_CLASSES: Record<'default' | 'warning' | 'danger', string> = {
  default: 'border-accent/30 bg-accent/5 text-accent',
  warning: 'border-warning/30 bg-warning/5 text-warning',
  danger: 'border-danger/30 bg-danger/5 text-danger',
};

interface SystemStatusPageProps {
  state: SystemStatusKey;
  onRetry?: () => void;
  seo?: boolean;
}

const SystemStatusPage: React.FC<SystemStatusPageProps> = ({ state, onRetry, seo = true }) => {
  const titleId = useId();
  const config = SYSTEM_STATUS_CONFIG[state];
  const StatusIcon = config.icon;
  const RetryIcon = SYSTEM_STATUS_ACTION_ICONS.retry;
  const OpenIcon = SYSTEM_STATUS_ACTION_ICONS.open;

  const renderAction = (action: SystemStatusAction, primary: boolean) => {
    if (primary && onRetry) {
      return (
        <Button key={action.label} onClick={onRetry} icon={<RetryIcon />}>
          {action.label}
        </Button>
      );
    }
    if (action.reload) {
      return (
        <Button
          key={action.label}
          onClick={() => window.location.reload()}
          icon={<RetryIcon />}
        >
          {action.label}
        </Button>
      );
    }
    return (
      <Button
        key={action.label}
        href={action.href ?? '/'}
        variant={primary ? 'primary' : 'secondary'}
        trailingIcon={primary ? <OpenIcon /> : undefined}
      >
        {action.label}
      </Button>
    );
  };

  return (
    <div className="min-h-dvh w-full bg-canvas">
      {seo && (
        <SEO
          title={`${config.eyebrow} | QYVORA`}
          description={config.description}
          noindex
        />
      )}
      <PublicContainer className="flex min-h-dvh items-center py-24 md:py-28 lg:py-32">
        <div className="my-auto w-full">
          <Card className="w-full rounded-2xl border-border-subtle p-6 md:p-10">
            <div className="grid items-start gap-8 md:grid-cols-[1fr_auto]">
              <div className="min-w-0">
                <p className="text-tiny font-bold uppercase tracking-[0.12em] text-accent">
                  {config.eyebrow}
                </p>
                <h1 id={titleId} className="type-h1 mt-2 text-text-primary">
                  {config.title}
                </h1>
                <p className="type-body mt-4 text-text-secondary">{config.description}</p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {renderAction(config.primary, true)}
                  {config.secondary && renderAction(config.secondary, false)}
                </div>
              </div>
              <div
                className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border ${TONE_CLASSES[config.tone]}`}
                aria-hidden="true"
              >
                <StatusIcon className="h-10 w-10" strokeWidth={1.5} />
              </div>
            </div>

            {config.hints && config.hints.length > 0 && (
              <div className="mt-8 grid gap-3 border-t border-border-subtle pt-6 sm:grid-cols-2">
                {config.hints.map((hint) => (
                  <div key={hint.title} className="rounded-md border border-border-subtle bg-bg p-4">
                    <h2 className="text-sm font-bold text-text-primary">{hint.title}</h2>
                    <p className="type-body-sm mt-2 text-text-secondary">{hint.description}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </PublicContainer>
    </div>
  );
};

export const SystemStatusRoutePage: React.FC = () => {
  const { state } = useParams<{ state: string }>();
  return <SystemStatusPage state={normalizeSystemStatusKey(state)} />;
};

export default SystemStatusPage;
