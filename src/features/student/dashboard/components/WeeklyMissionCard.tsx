import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Clock, Target, Zap } from 'lucide-react';
import { Badge, Button, Card } from '@/shared/components/ui';
import { CpAmount } from '@/shared/components/domain';
import MissionProgressToast from '@/shared/components/missions/MissionProgressToast';
import { STUDENT_ROUTES } from '@/shared/config/routes';
import type { EngagementResponse } from '@/features/student/dashboard/data/missions';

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

const MISSION_ROUTE_BY_ACTION: Record<string, string> = {
  lab_flag: STUDENT_ROUTES.labs,
  course_quiz: STUDENT_ROUTES.courses,
  standalone_check: STUDENT_ROUTES.earn,
};

const WeeklyMissionCard = ({ engagement, loading, error, onRetry }: WeeklyMissionCardProps) => {
  const weeklyStatus = engagement?.weeklyStatus;
  const weeklyCpAwarded = engagement?.weeklyCpAwarded ?? 0;
  const weeklyOperation = engagement?.weeklyOperation ?? null;
  const previousStatus = useRef(weeklyStatus);
  const previousOperationId = useRef(weeklyOperation?.id);
  const hasSeenData = useRef(false);
  const wasLoading = useRef(Boolean(loading || error));
  const [completion, setCompletion] = useState<{ reward: number } | null>(null);
  const dismissCompletion = useCallback(() => setCompletion(null), []);

  useEffect(() => {
    if (loading || error) {
      wasLoading.current = true;
      return;
    }

    if (!weeklyOperation) {
      setCompletion(null);
      return;
    }

    if (wasLoading.current) {
      wasLoading.current = false;
      previousStatus.current = weeklyStatus;
      previousOperationId.current = weeklyOperation.id;
      setCompletion(null);
      return;
    }

    if (previousOperationId.current !== weeklyOperation.id) {
      previousOperationId.current = weeklyOperation.id;
      previousStatus.current = weeklyStatus;
      setCompletion(null);
      return;
    }

    if (!hasSeenData.current) {
      hasSeenData.current = true;
      previousStatus.current = weeklyStatus;
      return;
    }

    const wasCompleted = previousStatus.current === 'completed';
    previousStatus.current = weeklyStatus;

    if (!wasCompleted && weeklyStatus === 'completed') {
      setCompletion({ reward: weeklyCpAwarded });
      return;
    }

    if (weeklyStatus !== 'completed') setCompletion(null);
  }, [error, loading, weeklyCpAwarded, weeklyOperation, weeklyStatus]);

  if (loading) return null;

  if (error) {
    return (
      <Card as="section" className="p-[var(--app-card-pad)]">
        <div role="alert">
          <div className="flex items-center gap-2 text-sm font-medium text-text-muted">
            <Target className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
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

  const operation = weeklyOperation;
  const mission = engagement?.mission ?? null;

  if (!engagement || (!operation && !mission)) {
    return (
      <Card as="section" className="p-[var(--app-card-pad)]">
        <div className="flex items-center gap-2 text-sm font-medium text-text-muted">
          <Target className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
          Weekly Mission
        </div>
        <p className="mt-3 type-body-sm text-text-secondary">
          No mission is available right now. Explore a Lab when you are ready to learn.
        </p>
        <Button to={STUDENT_ROUTES.labs} variant="secondary" size="sm" className="mt-3">
          Explore Labs
        </Button>
      </Card>
    );
  }

  const {
    weeklyDaysRemaining,
    weeklyProgress,
    status: dailyStatus,
    cpAwarded: dailyCpAwarded,
  } = engagement;

  const steps = operation?.steps ?? [];
  const doneSteps = steps.filter((step) => step.completed).length;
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
  const hasFiniteDays =
    typeof weeklyDaysRemaining === 'number' &&
    Number.isFinite(weeklyDaysRemaining) &&
    weeklyDaysRemaining >= 0;
  const dailyRoute = mission
    ? MISSION_ROUTE_BY_ACTION[mission.actionType] ?? STUDENT_ROUTES.labs
    : STUDENT_ROUTES.labs;

  return (
    <>
      <Card as="section" tone="header" className="flex flex-col p-[var(--app-card-pad)]">
        {operation && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-muted">
                <Target className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                Weekly Mission
              </span>
              {hasFiniteDays && (
                <Badge variant="info" size="sm" className="shrink-0">
                  <Clock className="mr-1 h-3 w-3" aria-hidden="true" />
                  {weeklyDaysRemaining} {weeklyDaysRemaining === 1 ? 'day' : 'days'} left
                </Badge>
              )}
              <Badge variant={weeklyStatus === 'completed' ? 'success' : 'accent'} size="sm" className="shrink-0">
                {weeklyStatus === 'completed'
                  ? 'Completed'
                  : weeklyStatus === 'in_progress'
                    ? 'In progress'
                    : 'Not started'}
              </Badge>
            </div>

            <h2 className="type-h2 break-words text-text-primary">{operation.title}</h2>
            <p className="mt-1.5 type-body-sm text-text-secondary">{operation.brief}</p>

            <div className="mb-2 mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <span className="type-meta">
                {doneSteps}/{steps.length} objectives
              </span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true">+</span>
                <CpAmount
                  value={operation.cpReward}
                  ariaLabel={`+${operation.cpReward} CP bonus`}
                  className="type-label"
                />
                <span className="type-meta">bonus</span>
              </span>
            </div>
            {weeklyPercent !== undefined && (
              <div
                className="mb-4 h-1.5 overflow-hidden rounded-full border border-border-subtle bg-surface-raised"
                role="progressbar"
                aria-label="Weekly mission progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(weeklyPercent)}
                aria-valuetext={`${Math.round(weeklyPercent)}% complete`}
              >
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-smooth)] motion-reduce:transition-none"
                  style={{ width: `${weeklyPercent}%` }}
                />
              </div>
            )}

            <ul className="space-y-3">
              {steps.map((step) => (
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
                  <CpAmount
                    value={step.cpReward}
                    ariaLabel={`+${step.cpReward} CP`}
                    className="shrink-0 type-label"
                  />
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-border-subtle pt-4">
              {weeklyStatus === 'completed' ? (
                <>
                  <Badge variant="accent" size="sm" className="shrink-0">{operation.badge}</Badge>
                  <span className="inline-flex items-center gap-1">
                    <span aria-hidden="true">+</span>
                    <CpAmount value={weeklyCpAwarded} ariaLabel={`+${weeklyCpAwarded} CP earned`} />
                    <span className="type-meta">earned</span>
                  </span>
                </>
              ) : (
                <>
                  <Button to={STUDENT_ROUTES.labs} size="sm">
                    {weeklyStatus === 'in_progress' ? 'Continue mission' : 'Start mission'}
                  </Button>
                  <span className="type-meta">remaining</span>
                  <CpAmount value={remainingCp} ariaLabel={`${remainingCp} CP remaining`} className="type-label" />
                </>
              )}
            </div>
          </>
        )}

        {mission && (
          <div className={operation ? 'mt-5 border-t border-border-subtle pt-4' : ''}>
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-muted">
                <Zap className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                Today's Mission
              </span>
              <Badge variant={difficultyVariant[mission.difficulty]} size="sm" className="shrink-0">
                {mission.difficulty}
              </Badge>
            </div>
            <h3 className="break-words text-base font-medium leading-snug text-text-primary">{mission.title}</h3>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-secondary">
              {mission.brief}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="type-meta">{mission.estimatedTime}</span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true">+</span>
                <CpAmount value={mission.cpReward} ariaLabel={`+${mission.cpReward} CP`} className="type-label" />
              </span>
            </div>
            {dailyStatus === 'completed' ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge variant="success" size="sm" className="shrink-0">Completed</Badge>
                <span className="inline-flex items-center gap-1">
                  <span aria-hidden="true">+</span>
                  <CpAmount value={dailyCpAwarded ?? 0} ariaLabel={`+${dailyCpAwarded ?? 0} CP`} className="type-label" />
                </span>
              </div>
            ) : (
              <Button to={dailyRoute} size="sm" variant="secondary" className="mt-3">
                {dailyStatus === 'in_progress' ? "Continue today's mission" : "Start today's mission"}
              </Button>
            )}
          </div>
        )}
      </Card>
      {completion && (
        <MissionProgressToast
          kind="weekly_operation"
          title={operation?.title ?? 'Weekly operation'}
          reward={completion.reward}
          onDismiss={dismissCompletion}
        />
      )}
    </>
  );
};

export default WeeklyMissionCard;
