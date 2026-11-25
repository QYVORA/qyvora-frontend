import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { LearningStepMeta } from '../../constants/learningStructure';
import StepRenderer from '@/shared/components/learning/StepRenderer';
import { LearningContentRenderer } from '@/shared/learning';
import type { LearningBlock } from '@/shared/learning';
import Button from '@/shared/components/ui/Button';
import learningContentService from '@/core/services/learningContent';

interface Props {
  step: LearningStepMeta;
  stepNum: number;
  phaseId: string;
  roomId: string;
  bootcampId?: string;
  isActive: boolean;
  isViewed: boolean;
  hideHeader?: boolean;
  onDeckComplete?: () => void;
  continueLabel?: string;
}

const StepCard: React.FC<Props> = ({
  step,
  stepNum,
  phaseId,
  roomId,
  bootcampId,
  isActive,
  isViewed,
  hideHeader = false,
  onDeckComplete,
  continueLabel,
}) => {
  const prefix = String(bootcampId || '').trim().toLowerCase() === 'qose' ? 'qose' : 'hpb';
  const lessonId = `${prefix}-${phaseId}-${roomId}-step-${stepNum}`;
  const [lesson, setLesson] = useState<Awaited<ReturnType<typeof learningContentService.getLesson>> | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    setLesson(null);
    setLoadError(false);
    learningContentService.getLesson(lessonId)
      .then((value) => {
        if (active) setLesson(value);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [lessonId]);

  const blocks = useMemo<LearningBlock[]>(() => lesson?.blocks ?? [], [lesson]);

  return (
    <StepRenderer
      stepNumber={stepNum}
      hideHeader={hideHeader}
      title={step.title}
      isActive={isActive}
      isCompleted={isViewed && !isActive}
      statusLabel={isActive ? 'Current Focus' : undefined}
    >
      {!lesson && !loadError && (
        <p className="text-sm text-text-muted font-mono" role="status">Loading learning content…</p>
      )}
      {loadError && (
        <p className="text-sm text-danger font-mono" role="status">
          Learning content is unavailable. Please refresh and try again.
        </p>
      )}
      {lesson && (
        <LearningContentRenderer
          unit={{
            id: lesson.id || lessonId,
            number: stepNum,
            title: lesson.title || step.title,
            blocks,
            completionType: 'view',
          }}
          context={{
            surface: 'bootcamp',
            sequenceId: `${phaseId}-${roomId}`,
            unitId: lesson.id || lessonId,
          }}
        />
      )}

      {onDeckComplete && (
        <div className="mt-6 flex justify-end border-t border-border-subtle pt-5">
          <Button onClick={onDeckComplete} trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            {continueLabel ?? 'Continue'}
          </Button>
        </div>
      )}
    </StepRenderer>
  );
};

export default StepCard;
