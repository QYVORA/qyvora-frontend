import React from 'react';
import { cn } from '@/shared/utils/cn';

export interface MarqueeStripProps<T> {
  items: readonly T[];
  renderItem: (item: T, index: number, isDuplicate: boolean) => React.ReactNode;
  keyOf: (item: T, index: number) => React.Key;
  repeatCount?: number;
  fadeEdges?: boolean;
  ariaHidden?: boolean;
  className?: string;
  trackClassName?: string;
}

/**
 * Seamless infinite horizontal marquee strip. Duplicates items across two
 * half-tracks so wide viewports never expose empty space during the -50%
 * CSS keyframe loop, while hiding duplicates under `prefers-reduced-motion`.
 */
function MarqueeStrip<T>({
  items,
  renderItem,
  keyOf,
  repeatCount = 3,
  fadeEdges = true,
  ariaHidden = true,
  className,
  trackClassName,
}: MarqueeStripProps<T>) {
  if (items.length === 0) return null;

  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className={cn(
        fadeEdges && 'marquee-fade-edges',
        'overflow-hidden',
        className,
      )}
    >
      <div className="min-h-20 md:min-h-24">
        <div className={cn('marquee-track', trackClassName)}>
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className={cn(
                'flex shrink-0 items-stretch',
                copy === 1 && 'motion-reduce:hidden',
              )}
            >
              {Array.from({ length: repeatCount }, (_, repeatIndex) =>
                items.map((item, itemIndex) => {
                  const isDuplicate = copy === 1 || repeatIndex > 0;
                  return (
                    <React.Fragment key={`${copy}-${repeatIndex}-${String(keyOf(item, itemIndex))}`}>
                      {renderItem(item, itemIndex, isDuplicate)}
                    </React.Fragment>
                  );
                }),
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MarqueeStrip;
