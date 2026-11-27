import { cn } from '@/shared/utils/cn';

export interface PhaseTagProps {
  phase: number | string;
  ariaLabel?: string;
  className?: string;
}

const toText = (phase: number | string): string => {
  if (typeof phase === 'number') return `Phase ${phase}`;
  const trimmed = phase.trim();
  return /^\d+$/.test(trimmed) ? `Phase ${trimmed}` : trimmed;
};

const PhaseTag = ({ phase, ariaLabel, className }: PhaseTagProps) => {
  const text = toText(phase);

  return (
    <span
      aria-label={ariaLabel ?? text}
      className={cn(
        'inline-flex items-center rounded-md border border-border-subtle bg-surface px-2 py-0.5 text-xs font-medium text-text-secondary',
        className,
      )}
    >
      {text}
    </span>
  );
};

export default PhaseTag;
