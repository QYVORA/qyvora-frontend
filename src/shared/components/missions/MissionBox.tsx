import type { ReactNode } from 'react';
import { Clock3, Flame, ListChecks, Target, Trophy, Zap } from 'lucide-react';
import { Badge, Card } from '@/shared/components/ui';
import { CpAmount } from '@/shared/components/domain';
import { cn } from '@/shared/utils/cn';

export type MissionKind =
  | 'task_run'
  | 'lab_push'
  | 'precision'
  | 'recall'
  | 'streak_keeper'
  | 'weekly_operation';

export interface MissionBoxProps {
  kind: MissionKind;
  title: string;
  reward: number;
  stages: number;
  completedStages: number;
  completed?: boolean;
  className?: string;
  children?: ReactNode;
}

const MISSION_PRESENTATION: Record<MissionKind, { label: string; icon: ReactNode; badge: 'accent' | 'info' | 'warning' | 'success' }> = {
  task_run: { label: 'Task run', icon: <ListChecks className="h-4 w-4" aria-hidden="true" />, badge: 'accent' },
  lab_push: { label: 'Lab push', icon: <Zap className="h-4 w-4" aria-hidden="true" />, badge: 'warning' },
  precision: { label: 'Precision', icon: <Target className="h-4 w-4" aria-hidden="true" />, badge: 'info' },
  recall: { label: 'Recall', icon: <Clock3 className="h-4 w-4" aria-hidden="true" />, badge: 'info' },
  streak_keeper: { label: 'Streak keeper', icon: <Flame className="h-4 w-4" aria-hidden="true" />, badge: 'warning' },
  weekly_operation: { label: 'Weekly operation', icon: <Trophy className="h-4 w-4" aria-hidden="true" />, badge: 'accent' },
};

const MissionBox = ({
  kind,
  title,
  reward,
  stages,
  completedStages,
  completed = false,
  className,
  children,
}: MissionBoxProps) => {
  const presentation = MISSION_PRESENTATION[kind];
  const stageCount = Math.max(0, Math.floor(stages));
  const done = Math.min(stageCount, Math.max(0, Math.floor(completedStages)));

  return (
    <Card as="section" className={cn('p-[var(--app-card-pad)]', className)}>
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-muted">
          <span aria-hidden="true">{presentation.icon}</span>
          {presentation.label}
        </span>
        <Badge variant={completed ? 'success' : presentation.badge} size="sm" className="shrink-0">
          {completed ? 'Complete' : `${done}/${stageCount || 1}`}
        </Badge>
      </div>
      <h3 className="type-h3 break-words text-text-primary">{title}</h3>
      {stageCount > 0 && (
        <div
          className="mt-4 flex items-center gap-1.5 rounded-full border border-border-subtle p-0.5"
          role="progressbar"
          aria-label={`${done} of ${stageCount} stages complete`}
          aria-valuemin={0}
          aria-valuemax={stageCount}
          aria-valuenow={done}
          aria-valuetext={`${done} of ${stageCount} stages complete`}
        >
          {Array.from({ length: stageCount }, (_, index) => (
            <span
              key={index}
              className={cn(
                'h-1.5 flex-1 rounded-full',
                index < done ? 'bg-accent' : 'bg-surface-raised',
              )}
            />
          ))}
        </div>
      )}
      {children}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
        <CpAmount value={reward} variant="full" ariaLabel={`${reward} CP reward`} />
        <span className="type-meta text-text-muted">reward</span>
      </div>
    </Card>
  );
};

export default MissionBox;
