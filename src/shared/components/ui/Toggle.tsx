import React from 'react';
import { cn } from '@/shared/utils/cn';
import Switch from './Switch';

interface ToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: React.ReactNode;
}

/**
 * Labelled switch row: label + description on the left, bare Switch on the
 * right. Keeps the `onCheckedChange` API.
 */
const Toggle: React.FC<ToggleProps> = ({
  checked,
  onCheckedChange,
  label,
  description,
  className,
  disabled,
}) => (
  <div className={cn('flex min-h-[44px] items-center gap-4 py-2', className)}>
    <span className="flex-1 min-w-0">
      <span className="block text-base font-medium text-text-primary">{label}</span>
      {description && (
        <span className="mt-0.5 block text-sm text-text-muted">{description}</span>
      )}
    </span>
    <Switch
      checked={checked}
      onCheckedChange={onCheckedChange}
      label={label}
      disabled={disabled}
    />
  </div>
);

export default Toggle;
