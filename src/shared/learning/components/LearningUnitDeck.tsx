import type { LearningUnit } from '../types/content';
import type { BlockRenderContext } from '../utils/blockRegistry';
import type { ProgressionStats } from '@/shared/types/profile';
import { CardDeckSurface } from './CardDeckSurface';

export interface LearningUnitDeckProps {
  unit: LearningUnit;
  context: Omit<BlockRenderContext, 'onReward'>;
  deckId?: string;
  onDeckComplete?: () => void;
  continueLabel?: string;
  enabled?: boolean;
  progression?: ProgressionStats;
  className?: string;
}

export const LearningUnitDeck = ({
  unit,
  context,
  deckId = unit.id,
  onDeckComplete,
  continueLabel,
  enabled = true,
  progression,
  className,
}: LearningUnitDeckProps) => {
  if (unit.blocks.length === 0) return null;

  return (
    <CardDeckSurface
      deckId={deckId}
      surface={context.surface}
      sequenceId={context.sequenceId}
      unitId={context.unitId}
      blocks={unit.blocks}
      onCheckpointSubmit={context.onCheckpointSubmit}
      onComplete={context.onComplete}
      onDeckComplete={onDeckComplete}
      continueLabel={continueLabel}
      enabled={enabled}
      labId={context.labId}
      scenarioId={context.scenarioId}
      onOpenTerminal={context.onOpenTerminal}
      progression={progression}
      className={className}
    />
  );
};

export default LearningUnitDeck;
