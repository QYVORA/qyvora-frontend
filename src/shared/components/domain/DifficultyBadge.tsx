import { Star } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export interface DifficultyBadgeProps {
  difficulty: string;
  className?: string;
}

const DIFFICULTY_CLASSES: Record<string, string> = {
  beginner: 'badge-beginner',
  intermediate: 'badge-intermediate',
  advanced: 'badge-advanced',
};

const DifficultyBadge = ({ difficulty, className }: DifficultyBadgeProps) => {
  const baseDifficulty = difficulty.split('-')[0].toLowerCase();
  const difficultyClass = DIFFICULTY_CLASSES[baseDifficulty] ?? 'badge-accent';

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[12px] font-medium',
        difficultyClass,
        className,
      )}
    >
      <Star aria-hidden="true" className="h-2.5 w-2.5" />
      {baseDifficulty}
    </span>
  );
};

export default DifficultyBadge;
