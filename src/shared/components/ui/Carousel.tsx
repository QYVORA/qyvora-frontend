import React, { useCallback, useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import IconButton from './IconButton';
import { useSwipeNav } from '@/core/hooks/useSwipeNav';
import { useAutoPlay } from '@/core/hooks/useAutoPlay';
import { cn } from '@/shared/utils/cn';

export interface CarouselColumns {
  base?: number;
  sm?: number;
  lg?: number;
}

export interface CarouselProps<T> {
  items: readonly T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  keyOf: (item: T, index: number) => React.Key;
  ariaLabel: string;
  itemLabel?: (item: T, index: number) => string;
  /** `showcase` = 1-up feature slide; `cards` = responsive multi-card paged viewport. */
  variant?: 'showcase' | 'cards';
  /** Items per page by breakpoint (used when `variant="cards"`). */
  columns?: CarouselColumns;
  autoPlay?: boolean;
  autoPlayMs?: number;
  /** Listen to ArrowLeft/ArrowRight on `document` (showcase hero sections). */
  globalKeys?: boolean;
  showCounter?: boolean;
  showDots?: boolean;
  previousLabel?: string;
  nextLabel?: string;
  onIndexChange?: (index: number, total: number) => void;
  className?: string;
  viewportClassName?: string;
  gridClassName?: string;
  slideClassName?: string;
}

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -48 : 48, opacity: 0 }),
};

function resolvePerPage(columns: CarouselColumns): number {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return columns.lg ?? columns.sm ?? columns.base ?? 3;
  }
  if (window.matchMedia('(min-width: 1024px)').matches) return columns.lg ?? 3;
  if (window.matchMedia('(min-width: 640px)').matches) return columns.sm ?? 2;
  return columns.base ?? 1;
}

function useResponsivePerPage(variant: 'showcase' | 'cards', columns: CarouselColumns): number {
  const [perPage, setPerPage] = useState(() =>
    variant === 'showcase' ? 1 : resolvePerPage(columns),
  );

  useEffect(() => {
    if (variant === 'showcase') {
      setPerPage(1);
      return;
    }
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const update = () => setPerPage(resolvePerPage(columns));
    update();
    const smMq = window.matchMedia('(min-width: 640px)');
    const lgMq = window.matchMedia('(min-width: 1024px)');
    smMq.addEventListener('change', update);
    lgMq.addEventListener('change', update);
    return () => {
      smMq.removeEventListener('change', update);
      lgMq.removeEventListener('change', update);
    };
  }, [variant, columns.base, columns.sm, columns.lg]);

  return perPage;
}

const DEFAULT_COLUMNS: CarouselColumns = { base: 1, sm: 2, lg: 3 };

function Carousel<T>({
  items,
  renderItem,
  keyOf,
  ariaLabel,
  itemLabel,
  variant = 'cards',
  columns = DEFAULT_COLUMNS,
  autoPlay = false,
  autoPlayMs = 6500,
  globalKeys = false,
  showCounter = false,
  showDots = true,
  previousLabel = 'Previous slide',
  nextLabel = 'Next slide',
  onIndexChange,
  className,
  viewportClassName,
  gridClassName,
  slideClassName,
}: CarouselProps<T>) {
  const prefersReducedMotion = useReducedMotion();
  const regionId = useId();
  const perPage = useResponsivePerPage(variant, columns);
  const totalPages = Math.max(1, Math.ceil(items.length / Math.max(1, perPage)));
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  const safeCurrent = Math.min(current, totalPages - 1);

  useEffect(() => {
    if (current !== safeCurrent) setCurrent(safeCurrent);
  }, [current, safeCurrent]);

  useEffect(() => {
    onIndexChange?.(safeCurrent, totalPages);
  }, [onIndexChange, safeCurrent, totalPages]);

  const goTo = useCallback(
    (index: number) => {
      const nextIndex = (index + totalPages) % totalPages;
      setDirection(nextIndex > safeCurrent ? 1 : -1);
      setCurrent(nextIndex);
    },
    [safeCurrent, totalPages],
  );

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % totalPages);
  }, [totalPages]);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + totalPages) % totalPages);
  }, [totalPages]);

  const swipeHandlers = useSwipeNav({ onPrevious: prev, onNext: next });
  const autoplay = useAutoPlay({
    onNext: next,
    duration: autoPlayMs,
    disabled: !autoPlay || Boolean(prefersReducedMotion) || totalPages < 2,
  });

  useEffect(() => {
    if (!globalKeys || totalPages < 2) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [globalKeys, next, prev, totalPages]);

  if (items.length === 0) return null;

  const start = safeCurrent * perPage;
  const pageItems = variant === 'showcase'
    ? [items[safeCurrent]]
    : items.slice(start, start + perPage);

  const activeSlideId = `${regionId}-slide-${safeCurrent}`;
  const activeAnnouncement =
    variant === 'showcase' && itemLabel
      ? `Showing ${safeCurrent + 1} of ${totalPages}: ${itemLabel(items[safeCurrent], safeCurrent)}`
      : `Showing page ${safeCurrent + 1} of ${totalPages}`;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={cn('relative overflow-x-clip', className)}
      onKeyDown={
        !globalKeys && totalPages > 1
          ? (e) => {
              if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                prev();
              }
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                next();
              }
            }
          : undefined
      }
      {...autoplay.containerProps}
    >
      <div
        className={cn(
          'touch-pan-y',
          variant === 'showcase' && 'overflow-hidden rounded-2xl border border-border-subtle bg-canvas',
          viewportClassName,
        )}
        {...(totalPages > 1 ? swipeHandlers : undefined)}
      >
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={activeSlideId}
            id={activeSlideId}
            role="group"
            aria-roledescription="slide"
            aria-label={
              variant === 'showcase' && itemLabel
                ? `${safeCurrent + 1} of ${totalPages}: ${itemLabel(items[safeCurrent], safeCurrent)}`
                : `Slide ${safeCurrent + 1} of ${totalPages}`
            }
            custom={direction}
            variants={prefersReducedMotion ? undefined : slideVariants}
            initial={prefersReducedMotion ? false : 'enter'}
            animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
            exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              variant === 'showcase'
                ? 'h-full'
                : cn(
                    'grid gap-4',
                    perPage === 1 ? 'grid-cols-1' : perPage === 2 ? 'grid-cols-2' : 'grid-cols-3',
                    gridClassName,
                  ),
              slideClassName,
            )}
          >
            {pageItems.map((item, idx) => {
              const absoluteIndex = variant === 'showcase' ? safeCurrent : start + idx;
              return (
                <React.Fragment key={keyOf(item, absoluteIndex)}>
                  {renderItem(item, absoluteIndex)}
                </React.Fragment>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {totalPages > 1 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <IconButton
              label={previousLabel}
              icon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              onClick={prev}
              tooltip={false}
              className="rounded-full"
            />
            <IconButton
              label={nextLabel}
              icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              onClick={next}
              tooltip={false}
              className="rounded-full"
            />
            {showCounter && (
              <span className="ml-2 type-meta tabular-nums text-text-tertiary" aria-hidden="true">
                {String(safeCurrent + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
              </span>
            )}
          </div>

          {showDots && (
            <div className="flex items-center gap-1" role="tablist" aria-label={`${ariaLabel} slides`}>
              {Array.from({ length: totalPages }, (_, index) => {
                const isActive = index === safeCurrent;
                const label =
                  variant === 'showcase' && itemLabel
                    ? `Go to slide ${index + 1}: ${itemLabel(items[index], index)}`
                    : `Go to page ${index + 1} of ${totalPages}`;
                return (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={label}
                    aria-controls={activeSlideId}
                    onClick={() => goTo(index)}
                    className="group flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-2.5 rounded-full transition-[width,background-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] ${
                        isActive ? 'w-8 bg-accent' : 'w-2.5 bg-border group-hover:bg-text-muted'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {activeAnnouncement}
      </p>
    </div>
  );
}

export default Carousel;
