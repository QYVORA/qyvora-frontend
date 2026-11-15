import { Check, Clock, Target, Zap } from 'lucide-react';
import { Badge, Button, Card, Skeleton } from '@/shared/components/ui';
import type { EngagementResponse } from '@/features/student/data/missions';

interface WeeklyMissionCardProps {
  engagement: EngagementResponse | null;
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

const difficultyVariant = {
  beginner: 'accent' as const,
  intermediate: 'warning' as const,
  advanced: 'danger' as const,
};

/**
 * WeeklyMissionCard — the dashboard's short-term goal card.
 *
 * Combines the current weekly operation (multi-step objectives, progress and
 * bonus reward) with today's mission in one container. All values come from
 * `/student/engagement`; no mission, deadline or reward is invented here.
 *
 * Either half can be absent (new user, no active week, no daily mission);
 * each section renders only when its data exists.
 */
const WeeklyMissionCard = ({ engagement, loading, error, onRetry }: WeeklyMissionCardProps) => {
  if (loading) {
    return (
      <Card as="section" className="p-5 md:p-6">
        <Skeleton className="mb-4 h-4 w-32" />
        <Skeleton className="mb-3 h-6 w-48" />
        <Skeleton className="mb-5 h-4 w-full" />
        <Skeleton className="mb-2 h-3 w-full" />
        <Skeleton className="h-10 w-28" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card as="section" className="p-5 md:p-6">
        <div role="alert">
          <div className="flex items-center gap-2 text-sm font-medium text-text-muted">
            <Target className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Weekly Mission
          </div>
          <p className="mt-3 type-body-sm text-semantic-danger">
            The mission could not be loaded. Please try again.
          </p>
          {onRetry && (
            <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      </Card>
    );
  }

  const operation = engagement?.weeklyOperation ?? null;
  const mission = engagement?.mission ?? null;

  if (!engagement || (!operation && !mission)) {
    return (
      <Card as="section" className="p-5 md:p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-text-muted">
          <Target className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Weekly Mission
        </div>
        <p className="mt-3 type-body-sm text-text-secondary">
          No mission is available right now. Explore a Lab when you are ready to learn.
        </p>
        <Button to="/dashboard/labs" variant="secondary" size="sm" className="mt-3">
          Explore Labs
        </Button>
      </Card>
    );
  }

  const {
    weeklyStatus,
    weeklyDaysRemaining,
    weeklyProgress,
    weeklyCpAwarded,
    status: dailyStatus,
    cpAwarded: dailyCpAwarded,
  } = engagement;

  const steps = operation?.steps ?? [];
  const doneSteps = (steps ?? []).filter((step) => step.completed).length;
  const remainingCp = steps
    .filter((step) => !step.completed)
    .reduce((sum, step) => sum + step.cpReward, 0);
  const weeklyPercent =
    typeof weeklyProgress === 'number' &&
    Number.isFinite(weeklyProgress) &&
    weeklyProgress >= 0 &&
    weeklyProgress <= 1
      ? weeklyProgress * 100
      : undefined;

  return (
    <Card as="section" tone="header" className="flex flex-col p-[var(--app-card-pad)]">
      {operation && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 text-sm font-medium text-text-muted">
              <Target className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Weekly Mission
            </span>
            <Badge variant="info" size="sm">
              <Clock className="mr-1 h-3 w-3" aria-hidden="true" />
              {weeklyDaysRemaining ?? 0} {(weeklyDaysRemaining ?? 0) === 1 ? 'day' : 'days'} left
            </Badge>
            <Badge variant={weeklyStatus === 'completed' ? 'success' : 'accent'} size="sm">
              {weeklyStatus === 'completed'
                ? 'Completed'
                : weeklyStatus === 'in_progress'
                  ? 'In progress'
                  : 'Not started'}
            </Badge>
          </div>

          <h2 className="type-h2 text-text-primary">{operation.title}</h2>
          <p className="mt-1.5 type-body-sm text-text-secondary">{operation.brief}</p>

          <div className="mt-4 mb-2 flex items-center justify-between gap-3">
            <span className="type-meta">
              {doneSteps}/{(steps ?? []).length} objectives
            </span>
            <span className="font-mono text-xs font-bold text-accent">
              +{operation.cpReward} CP bonus
            </span>
          </div>
          {weeklyPercent !== undefined && (
            <div
              className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-raised"
              role="progressbar"
              aria-label="Weekly mission progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={weeklyPercent}
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-smooth)] motion-reduce:transition-none"
                style={{ width: `${weeklyPercent}%` }}
              />
            </div>
          )}

          <ul className="space-y-3">
            {(steps ?? []).map((step) => (
              <li key={step.id} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    step.completed ? 'border-accent bg-accent' : 'border-border-subtle'
                  }`}
                  aria-hidden="true"
                >
                  {step.completed && <Check className="h-3 w-3 text-on-accent" strokeWidth={3} />}
                </span>
                <span
                  className={`min-w-0 flex-1 text-sm leading-snug ${
                    step.completed ? 'text-text-muted line-through' : 'text-text-primary'
                  }`}
                >
                  {step.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] font-bold text-accent">
                  +{step.cpReward}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
            {weeklyStatus === 'completed' ? (
              <>
                <Badge variant="success" size="sm">Completed</Badge>
                <Badge variant="accent" size="sm">{operation.badge}</Badge>
                <span className="font-mono text-xs font-bold text-accent">
                  +{weeklyCpAwarded ?? 0} CP earned
                </span>
              </>
            ) : (
              <>
                <Button to="/dashboard/labs" size="sm">
                  {weeklyStatus === 'in_progress' ? 'Continue mission' : 'Start mission'}
                </Button>
                <span className="type-meta">+{remainingCp} CP remaining</span>
              </>
            )}
          </div>
        </>
      )}

      {mission && (
        <div className={operation ? 'mt-5 border-t border-border-subtle pt-4' : ''}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 text-sm font-medium text-text-muted">
              <Zap className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Today's Mission
            </span>
            <Badge variant={difficultyVariant[mission.difficulty] ?? 'accent'} size="sm">
              {mission.difficulty}
            </Badge>
          </div>
          <h3 className="text-base font-medium leading-snug text-text-primary">{mission.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-secondary">
            {mission.brief}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="type-meta">{mission.estimatedTime}</span>
            <span className="font-mono text-[11px] font-bold text-accent">
              +{mission.cpReward} CP
            </span>
          </div>
          {dailyStatus === 'completed' ? (
            <div className="mt-3 flex items-center gap-2">
              <Badge variant="success" size="sm">Completed</Badge>
              <span className="font-mono text-xs font-bold text-accent">+{dailyCpAwarded ?? 0} CP</span>
            </div>
          ) : (
            <Button to="/dashboard/labs" size="sm" variant="secondary" className="mt-3">
              {dailyStatus === 'in_progress' ? "Continue today's mission" : "Start today's mission"}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
};

export default WeeklyMissionCard;
