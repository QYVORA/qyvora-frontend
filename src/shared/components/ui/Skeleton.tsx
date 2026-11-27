import type { HTMLAttributes } from 'react';
import { Card } from '@/shared/components/ui/Card';
import { cn } from '@/shared/utils/cn';

export type SkeletonProps = Omit<HTMLAttributes<HTMLDivElement>, 'aria-hidden' | 'children'> & {
  'aria-hidden'?: boolean;
};

export const Skeleton = ({ className, 'aria-hidden': hidden = true, ...props }: SkeletonProps) => (
  <div
    aria-hidden={hidden}
    className={cn('motion-safe:animate-pulse rounded-md border border-border-subtle bg-bg-card', className)}
    {...props}
  />
);

export interface SkeletonCardProps {
  className?: string;
  media?: boolean;
  lines?: number;
  'aria-hidden'?: boolean;
}

export const SkeletonCard = ({
  className,
  media = true,
  lines = 3,
  'aria-hidden': hidden = true,
}: SkeletonCardProps) => (
  <div aria-hidden={hidden} className={className}>
    <Card className="p-[var(--app-card-pad)]">
      {media ? <Skeleton className="aspect-[16/9] w-full rounded-xl" /> : null}
      <div className={cn('space-y-2', media ? 'mt-4' : undefined)}>
        <Skeleton className="h-4 w-2/3" />
        {Array.from({ length: Math.max(0, lines) }, (_, index) => (
          <Skeleton key={index} className="h-3 w-full" />
        ))}
      </div>
    </Card>
  </div>
);

export interface SkeletonRowProps {
  className?: string;
  avatar?: boolean;
  lines?: number;
  'aria-hidden'?: boolean;
}

export const SkeletonRow = ({
  className,
  avatar = true,
  lines = 2,
  'aria-hidden': hidden = true,
}: SkeletonRowProps) => (
  <div aria-hidden={hidden} className={cn('flex items-center gap-3 p-3', className)}>
    {avatar ? <Skeleton className="h-9 w-9 shrink-0 rounded-full" /> : null}
    <div className="min-w-0 flex-1 space-y-2">
      {Array.from({ length: Math.max(0, lines) }, (_, index) => (
        <Skeleton key={index} className={index === 0 ? 'h-3 w-2/5' : 'h-3 w-full'} />
      ))}
    </div>
    <Skeleton className="h-3 w-12 shrink-0" />
  </div>
);

export interface SkeletonTableProps {
  className?: string;
  rows?: number;
  columns?: number;
  'aria-hidden'?: boolean;
}

export const SkeletonTable = ({
  className,
  rows = 3,
  columns = 4,
  'aria-hidden': hidden = true,
}: SkeletonTableProps) => {
  const columnCount = Math.max(1, columns);

  return (
    <div aria-hidden={hidden} className={className}>
      <Card className="p-[var(--app-card-pad)]">
        <div className="flex gap-4">
          {Array.from({ length: columnCount }, (_, index) => (
            <Skeleton key={index} className="h-3 flex-1" />
          ))}
        </div>
        <div className="mt-4 divide-y divide-border-subtle">
          {Array.from({ length: Math.max(0, rows) }, (_, rowIndex) => (
            <div key={rowIndex} className="flex gap-4 py-3">
              {Array.from({ length: columnCount }, (_, columnIndex) => (
                <Skeleton key={columnIndex} className="h-3 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
