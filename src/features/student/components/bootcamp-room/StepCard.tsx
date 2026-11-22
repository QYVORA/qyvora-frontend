import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { BootcampStep } from '../../constants/bootcampConfig';
import StepRenderer from '@/shared/components/learning/StepRenderer';
import { LearningContentRenderer, parseMarkdownToBlocks } from '@/shared/learning';
import type { LearningBlock } from '@/shared/learning';
import Button from '@/shared/components/ui/Button';

interface Props {
  step: BootcampStep;
  stepNum: number;
  phaseId: string;
  roomId: string;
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
  isActive,
  isViewed,
  hideHeader = false,
  onDeckComplete,
  continueLabel,
}) => {
  const blocks = useMemo<LearningBlock[]>(() => {
    const baseId = `bootcamp-${phaseId}-${roomId}-${stepNum}`;
    const parts = parseMarkdownToBlocks(step.instruction ?? '', baseId, { continuous: true });
    if (step.quiz && step.quiz.length > 0) {
      parts.push({
        type: 'checkpoint',
        id: `${baseId}-quiz`,
        checkpointType: 'quiz',
        title: 'Check your understanding',
        quiz: { questions: step.quiz },
      });
    }
    return parts;
  }, [step, phaseId, roomId, stepNum]);

  return (
    <StepRenderer
      stepNumber={stepNum}
      hideHeader={hideHeader}
      title={step.title}
      isActive={isActive}
      isCompleted={isViewed && !isActive}
      statusLabel={isActive ? 'Current Focus' : undefined}
    >
      <LearningContentRenderer
        unit={{
          id: `${phaseId}-${roomId}-step-${stepNum}`,
          number: stepNum,
          title: step.title,
          blocks,
          completionType: 'view',
        }}
        context={{
          surface: 'bootcamp',
          sequenceId: `${phaseId}-${roomId}`,
          unitId: `${phaseId}-${roomId}-step-${stepNum}`,
        }}
      />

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
