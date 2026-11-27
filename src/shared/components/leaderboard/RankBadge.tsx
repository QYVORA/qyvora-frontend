import { PhaseTag } from '@/shared/components/domain';
import { cn } from '@/shared/utils/cn';
import { RANK_COLORS } from './types';

interface RankBadgeProps {
  label: string;
  className?: string;
}

const RankBadge = ({ label, className }: RankBadgeProps) => (
  <PhaseTag
    phase={label}
    ariaLabel={label}
    className={cn(RANK_COLORS[label] ?? 'text-text-muted', className)}
  />
);

export default RankBadge;
