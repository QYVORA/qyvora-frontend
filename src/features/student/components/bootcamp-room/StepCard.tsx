import { useMemo } from 'react';
import type { BootcampStep } from '../../constants/bootcampConfig';
import StepRenderer from '@/shared/components/learning/StepRenderer';
import { LearningUnitDeck, parseMarkdownToBlocks } from '@/shared/learning';
import type { LearningBlock } from '@/shared/learning';
import type { ProgressionStats } from '@/shared/types/profile';

interface Props {
  step: BootcampStep;
  stepNum: number;
  phaseId: string;
  roomId: string;
  isActive: boolean;
  isViewed: boolean;
  hideHeader?: boolean;
  progression?: ProgressionStats;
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
  progression,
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
      <LearningUnitDeck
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
        deckId={`bootcamp-${phaseId}-${roomId}-step-${stepNum}`}
        progression={progression}
        onDeckComplete={onDeckComplete}
        continueLabel={continueLabel}
      />
    </StepRenderer>
  );
};

export default StepCard;
