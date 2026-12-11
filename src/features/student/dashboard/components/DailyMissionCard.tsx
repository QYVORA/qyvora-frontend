import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge, Button } from '@/shared/components/ui';
import MissionBox, { type MissionKind } from '@/shared/components/missions/MissionBox';
import MissionProgressToast from '@/shared/components/missions/MissionProgressToast';
import { STUDENT_ROUTES } from '@/shared/config/routes';
import type { EngagementResponse } from '@/features/student/dashboard/data/missions';

interface DailyMissionCardProps {
  engagement: EngagementResponse | null;
  loading?: boolean;
}

const MISSION_KIND_BY_ACTION: Record<string, MissionKind> = {
  lab_flag: 'lab_push',
  course_quiz: 'precision',
  standalone_check: 'task_run',
};

const MISSION_ROUTE_BY_ACTION: Record<string, string> = {
  lab_flag: STUDENT_ROUTES.labs,
  course_quiz: STUDENT_ROUTES.courses,
  standalone_check: STUDENT_ROUTES.earn,
};

const DailyMissionCard = ({ engagement, loading }: DailyMissionCardProps) => {
  const mission = engagement?.mission;
  const status = engagement?.status;
  const cpAwarded = engagement?.cpAwarded;
  const previousStatus = useRef(status);
  const previousMissionId = useRef(mission?.id);
  const hasSeenData = useRef(false);
  const wasLoading = useRef(loading);
  const [completion, setCompletion] = useState<{ title: string; reward: number } | null>(null);
  const dismissCompletion = useCallback(() => setCompletion(null), []);

  useEffect(() => {
    if (loading) {
      wasLoading.current = true;
      return;
    }

    if (!mission) {
      setCompletion(null);
      return;
    }

    if (wasLoading.current) {
      wasLoading.current = false;
      previousStatus.current = status;
      previousMissionId.current = mission.id;
      setCompletion(null);
      return;
    }

    if (previousMissionId.current !== mission.id) {
      previousMissionId.current = mission.id;
      previousStatus.current = status;
      setCompletion(null);
      return;
    }

    if (!hasSeenData.current) {
      hasSeenData.current = true;
      previousStatus.current = status;
      return;
    }

    const wasCompleted = previousStatus.current === 'completed';
    previousStatus.current = status;

    if (!wasCompleted && status === 'completed') {
      setCompletion({ title: mission.title, reward: cpAwarded ?? mission.cpReward });
      return;
    }

    if (status !== 'completed') setCompletion(null);
  }, [cpAwarded, loading, mission, status]);

  const difficultyVariant = {
    beginner: 'accent' as const,
    intermediate: 'warning' as const,
    advanced: 'danger' as const,
  };

  if (loading) return null;

  if (!mission) return null;

  const kind = MISSION_KIND_BY_ACTION[mission.actionType] ?? 'task_run';
  const route = MISSION_ROUTE_BY_ACTION[mission.actionType] ?? STUDENT_ROUTES.labs;

  return (
    <>
      <MissionBox
        kind={kind}
        title={mission.title}
        reward={mission.cpReward}
        stages={1}
        completedStages={status === 'completed' ? 1 : 0}
        completed={status === 'completed'}
      >
        <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="type-label text-accent">Daily mission</span>
          <Badge variant={difficultyVariant[mission.difficulty]} size="sm" className="shrink-0">
            {mission.difficulty}
          </Badge>
        </div>

        <p className="line-clamp-2 text-sm text-text-secondary">{mission.brief}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="type-meta">{mission.estimatedTime}</span>
        </div>

        {status !== 'completed' && (
          <div className="mt-4">
            <Button to={route} size="sm">
              {status === 'in_progress' ? 'Continue mission' : 'Start mission'}
            </Button>
          </div>
        )}
      </MissionBox>
      {completion && (
        <MissionProgressToast
          kind={kind}
          title={completion.title}
          reward={completion.reward}
          onDismiss={dismissCompletion}
        />
      )}
    </>
  );
};

export default DailyMissionCard;
