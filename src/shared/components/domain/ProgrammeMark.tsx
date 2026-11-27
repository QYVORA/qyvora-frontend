import type { ComponentType, SVGProps } from 'react';
import { cn } from '@/shared/utils/cn';

export type ProgrammeMarkSize = 'sm' | 'md' | 'lg';

export interface ProgrammeMarkProps {
  Mark: ComponentType<SVGProps<SVGSVGElement>>;
  ariaLabel: string;
  size?: ProgrammeMarkSize;
  className?: string;
}

const sizeClasses: Record<ProgrammeMarkSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-11 w-11',
  lg: 'h-16 w-16',
};

const ProgrammeMark = ({ Mark, ariaLabel, size = 'sm', className }: ProgrammeMarkProps) => (
  <span
    role="img"
    aria-label={ariaLabel}
    className={cn(
      'inline-flex shrink-0 items-center justify-center',
      sizeClasses[size],
      className,
    )}
  >
    <Mark aria-hidden="true" className="h-full w-full object-contain" />
  </span>
);

export default ProgrammeMark;
