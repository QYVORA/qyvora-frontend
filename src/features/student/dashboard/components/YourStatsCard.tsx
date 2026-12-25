import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Flame, Trophy, Zap } from 'lucide-react';
import { Card } from '@/shared/components/ui';
import { CardHeader, CardMeta } from '@/shared/components/ui/Card';
import { ProfileAvatar } from '@/shared/components/profile';
import { formatCompact } from '@/shared/utils/formatCompact';

interface YourStatsCardProps {
  username: string;
  rankName?: string;
  cp?: number;
  streakDays?: number;
  roomsCompleted?: number;
  roomsTotal?: number;
  bootcampStatus?: string | null;
  overviewError?: boolean;
  progression?: {
    progress?: number;
    pointsToNext?: number;
    next?: { name?: string } | null;
  } | null;
}

const YourStatsCard = ({
  username,
  rankName,
  cp,
  streakDays,
  roomsCompleted,
  roomsTotal,
  bootcampStatus,
  overviewError = false,
  progression,
}: YourStatsCardProps) => {
  const progressValue = progression?.progress;
  const progress = typeof progressValue === 'number'
    && Number.isFinite(progressValue)
    && progressValue >= 0
    && progressValue <= 100
    ? Math.round(progressValue)
    : undefined;
  const nextName = progression?.next?.name;
  const statusLabel = bootcampStatus === 'completed'
    ? 'Programme complete'
    : bootcampStatus === 'not_enrolled'
      ? 'Not enrolled'
      : bootcampStatus
        ? 'In training'
        : undefined;

  const metrics = [
    ...(typeof streakDays === 'number' ? [{
      key: 'streak',
      icon: <Flame className="h-5 w-5 text-accent" aria-hidden="true" />,
      label: 'Streak',
      value: `${streakDays}d`,
    }] : []),
    ...(typeof cp === 'number' ? [{
      key: 'cp',
      icon: <Zap className="h-5 w-5 text-accent" aria-hidden="true" />,
      label: 'CP',
      value: formatCompact(cp),
    }] : []),
    ...(typeof roomsCompleted === 'number' ? [{
      key: 'rooms',
      icon: <CheckCircle2 className="h-5 w-5 text-accent" aria-hidden="true" />,
      label: 'Rooms',
      value: typeof roomsTotal === 'number' && roomsTotal > 0
        ? `${roomsCompleted}/${roomsTotal}`
        : String(roomsCompleted),
    }] : []),
  ];

  return (
    <Card as="section" className="overflow-hidden p-0">
      <div className="bg-gradient-feature p-[var(--app-card-pad)] pb-4">
        <h2 className="type-h2 mb-4 text-text-primary">Your Stats</h2>
        <CardHeader className="items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ProfileAvatar handle={username || 'operator'} size="sm" />
          <div className="min-w-0">
            <h3 className="truncate text-base font-medium text-text-primary">@{username || 'operator'}</h3>
            <CardMeta
              icon={rankName ? <Trophy className="h-3 w-3 text-accent" aria-hidden="true" /> : undefined}
              className="mt-0.5 type-meta"
            >
              {overviewError
                ? 'Progress unavailable'
                : (
                    <>
                      {rankName ? `Rank tier · ${rankName}` : 'Rank unavailable'}
                      {statusLabel && <span>· {statusLabel}</span>}
                    </>
                  )}
            </CardMeta>
          </div>
        </div>
        <Link
          to="/dashboard/profile"
          aria-label="Open your profile"
          className="flex h-12 w-12 min-h-[48px] shrink-0 items-center justify-center rounded-full text-text-muted transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-surface-raised hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        </CardHeader>
      </div>

      <div className="p-[var(--app-card-pad)] pt-4">
        {metrics.length > 0 ? (
          <dl className="grid grid-cols-3 gap-2">
            {metrics.map((metric) => (
              <div
                key={metric.key}
                className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-md px-2 py-3 text-center"
              >
                <span className="flex h-9 w-9 items-center justify-center" aria-hidden="true">
                  {metric.icon}
                </span>
                <dt className="text-[11px] font-medium uppercase tracking-normal text-text-muted">
                  {metric.label}
                </dt>
                <dd className="text-base font-bold leading-tight tabular-nums text-text-primary">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : overviewError ? (
          <p role="status" className="type-body-sm text-text-secondary">
            Statistics are unavailable until your progress data can be loaded.
          </p>
        ) : (
          <p className="type-body-sm text-text-secondary">
            Statistics will appear as progress data becomes available.
          </p>
        )}

      {nextName && progress !== undefined && !overviewError && (
        <div className="mt-3 border-t border-border-subtle pt-3">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="type-meta">Progress to {nextName}</span>
            <span className="font-mono text-[11px] font-bold text-accent">{progress}%</span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-surface-raised"
            role="progressbar"
            aria-label={`Progress to ${nextName}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-smooth)] motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      </div>
    </Card>
  );
};

export default YourStatsCard;
