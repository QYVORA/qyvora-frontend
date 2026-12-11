import React, { useId } from 'react';
import { useParams } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import {
  SYSTEM_STATUS_ACTION_ICONS,
  SYSTEM_STATUS_CONFIG,
  type SystemStatusAction,
  type SystemStatusKey,
  normalizeSystemStatusKey,
} from '@/shared/config/systemStatus';

interface SystemStatusPageProps {
  state: SystemStatusKey;
  onRetry?: () => void;
  seo?: boolean;
  illustration?: string;
}

const SystemStatusPage: React.FC<SystemStatusPageProps> = ({ state, onRetry, seo = true, illustration }) => {
  const titleId = useId();
  const config = SYSTEM_STATUS_CONFIG[state];
  const StatusIcon = config.icon;
  const isHttpStatus = /^\d{3}$/.test(state);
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
        <div className={`my-auto grid w-full items-center gap-6 ${
          illustration
            ? 'md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)]'
            : 'md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]'
        } md:gap-10 lg:gap-16`}>
          <div className="min-w-0 border-b border-border-subtle pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8 lg:pr-12">
            <p className={isHttpStatus
              ? 'font-mono text-[clamp(5rem,18vw,15rem)] font-bold leading-[0.82] tracking-[-0.08em] tabular-nums text-text-primary'
              : 'text-3xl font-bold leading-tight text-text-primary md:text-5xl'} aria-hidden="true">
              {state}
            </p>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-accent">
              <StatusIcon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              <p className="text-tiny font-bold uppercase tracking-[0.12em]">{config.eyebrow}</p>
            </div>
            <h1 id={titleId} className="type-h1 mt-3 text-text-primary">
              {config.title}
            </h1>
            <p className="type-body mt-4 max-w-prose text-text-secondary">{config.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {renderAction(config.primary, true)}
              {config.secondary && renderAction(config.secondary, false)}
            </div>
          </div>
          {illustration && (
            <img
              src={illustration}
              alt=""
              aria-hidden="true"
              className="mx-auto w-full max-w-xs object-contain md:max-w-none"
              loading="eager"
            />
          )}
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
