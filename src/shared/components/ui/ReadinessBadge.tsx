import React from 'react';
import Badge from './Badge';
import { cn } from '@/shared/utils/cn';

export type ReadinessStatus =
  | 'AVAILABLE'
  | 'BETA'
  | 'IN_DEVELOPMENT'
  | 'INTERNAL'
  | 'ARCHIVED';

interface ReadinessBadgeProps {
  status: ReadinessStatus;
  className?: string;
}

const statusConfig: Record<ReadinessStatus, { label: string; variant: 'success' | 'warning' | 'info' | 'default' }> = {
  AVAILABLE: { label: 'Available', variant: 'success' },
  BETA: { label: 'Beta', variant: 'warning' },
  IN_DEVELOPMENT: { label: 'In development', variant: 'info' },
  INTERNAL: { label: 'Internal', variant: 'default' },
  ARCHIVED: { label: 'Archived', variant: 'default' },
};

const ReadinessBadge: React.FC<ReadinessBadgeProps> = ({ status, className }) => {
  const config = statusConfig[status];

  return (
    <Badge
      variant={config.variant}
      size="sm"
      pill
      className={cn('text-[10px] font-bold uppercase tracking-[0.08em]', className)}
    >
      {config.label}
    </Badge>
  );
};

export default ReadinessBadge;
