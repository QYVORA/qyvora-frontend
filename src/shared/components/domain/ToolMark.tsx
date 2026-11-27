import { Library } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export type ToolMarkSize = 'sm' | 'lg';

export interface ToolMarkProps {
  logo?: string;
  label: string;
  size?: ToolMarkSize;
  className?: string;
}

const dimensionClasses: Record<ToolMarkSize, string> = {
  sm: 'h-[18px] w-[18px]',
  lg: 'h-7 w-7',
};

const ToolMark = ({ logo, label, size = 'sm', className }: ToolMarkProps) => {
  const dimension = dimensionClasses[size];

  return logo ? (
    <img
      src={logo}
      alt={label}
      aria-hidden="true"
      loading="lazy"
      className={cn(dimension, 'shrink-0 object-contain', className)}
    />
  ) : (
    <Library aria-hidden="true" className={cn(dimension, 'shrink-0', className)} />
  );
};

export default ToolMark;
