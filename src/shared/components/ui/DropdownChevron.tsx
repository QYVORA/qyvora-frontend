import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

type DropdownChevronSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<DropdownChevronSize, { wrapper: string; icon: string }> = {
  sm: { wrapper: 'h-4 w-4', icon: 'h-3 w-3' },
  md: { wrapper: 'h-5 w-5', icon: 'h-3.5 w-3.5' },
  lg: { wrapper: 'h-6 w-6', icon: 'h-4 w-4' },
};

export interface DropdownChevronProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  open?: boolean;
  size?: DropdownChevronSize;
  iconClassName?: string;
}

const DropdownChevron: React.FC<DropdownChevronProps> = ({
  open = false,
  size = 'md',
  className,
  iconClassName,
  ...props
}) => {
  const sizeClasses = SIZE_CLASSES[size];

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent transition-transform duration-fast ease-smooth',
        sizeClasses.wrapper,
        open && 'rotate-180',
        className,
      )}
      aria-hidden="true"
      {...props}
    >
      <ChevronDown className={cn(sizeClasses.icon, iconClassName)} aria-hidden="true" />
    </span>
  );
};

DropdownChevron.displayName = 'DropdownChevron';

export default DropdownChevron;
