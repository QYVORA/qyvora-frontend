import React, { useCallback, useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import ScrollReveal from '@/shared/components/ScrollReveal';
import Button from '@/shared/components/ui/Button';
import IconButton from '@/shared/components/ui/IconButton';
import { useSwipeNav } from '@/core/hooks/useSwipeNav';
import { useAutoPlay } from '@/core/hooks/useAutoPlay';
import {
  LANDING_PATHS_COPY,
  LANDING_PATHWAYS,
  type LandingPathway,
} from '@/features/marketing/content/landingContent';

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -48 : 48, opacity: 0 }),
};

const ART_LAYERS = [
  'left-[-10%] top-[-14%] h-[84%] -rotate-12 opacity-50',
  'right-[-12%] top-[-6%] h-[74%] rotate-[14deg] opacity-40',
  'left-[0%] bottom-[-22%] h-[66%] rotate-[20deg] opacity-30',
  'right-[2%] bottom-[-24%] h-[70%] -rotate-[18deg] opacity-25',
  'left-[30%] top-[18%] h-[48%] -rotate-[6deg] opacity-20',
  'right-[32%] top-[24%] h-[44%] rotate-[8deg] opacity-[0.16]',
] as const;

/** Layered, slanted, faded site artwork behind the pathway card. */
const PathwayArtwork: React.FC<{ pathway: LandingPathway }> = ({ pathway }) => {
  const layers = pathway.artworks.slice(0, ART_LAYERS.length);

  return (
    <div className="absolute inset-0 overflow-hidden bg-canvas">
      {layers.map((src, index) => (
        <img
          key={`${pathway.key}-${index}`}
          src={src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className={`pointer-events-none absolute w-auto max-w-none select-none object-contain ${ART_LAYERS[index]}`}
        />
      ))}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-canvas/70 via-transparent to-canvas/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-canvas/80 to-transparent"
      />
    </div>
  );
};

const PathBlock: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const regionId = useId();
  const total = LANDING_PATHWAYS.length;

  const goTo = useCallback((index: number) => {
    const nextIndex = (index + total) % total;
    setDirection(nextIndex > current ? 1 : -1);
    setCurrent(nextIndex);
  }, [current, total]);

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  const swipeHandlers = useSwipeNav({ onPrevious: prev, onNext: next });

  const autoplay = useAutoPlay({ onNext: next, duration: 6500, disabled: Boolean(prefersReducedMotion) || total < 2 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [next, prev]);

  const active = LANDING_PATHWAYS[current];
  const slideId = `${regionId}-slide-${active.key}`;

  return (
    <section className="relative flex min-h-dvh w-full flex-col bg-surface">
      <div className="my-auto w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
                {LANDING_PATHS_COPY.kicker}
              </p>
              <h2 className="text-3xl font-bold text-text-primary md:text-5xl">
                {LANDING_PATHS_COPY.title}
              </h2>
              <p className="mt-2 max-w-prose text-sm text-text-secondary md:text-base">{LANDING_PATHS_COPY.description}</p>
            </div>
            <p className="type-meta tabular-nums text-text-tertiary" aria-hidden="true">
              {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
          </div>
        </ScrollReveal>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Platform pathways"
          className="relative overflow-x-clip"
          {...autoplay.containerProps}
        >
          <div
            className="h-[580px] touch-pan-y overflow-hidden rounded-2xl border border-border-subtle bg-canvas md:h-[440px]"
            {...swipeHandlers}
          >
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.article
                key={active.key}
                id={slideId}
                role="group"
                aria-roledescription="slide"
                aria-label={`${current + 1} of ${total}: ${active.title}`}
                custom={direction}
                variants={prefersReducedMotion ? undefined : slideVariants}
                initial={prefersReducedMotion ? false : 'enter'}
                animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
                exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="grid h-full grid-cols-1 lg:grid-cols-2"
              >
                <div className="relative h-[210px] overflow-hidden border-b border-border-subtle bg-canvas sm:h-[260px] lg:h-auto lg:border-b-0 lg:border-r">
                  <PathwayArtwork pathway={active} />
                </div>

                <div className="flex flex-col justify-center gap-5 p-[var(--app-card-pad)] sm:p-8 md:p-10 lg:p-12">
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent tabular-nums">
                      {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                    </span>
                    <span className="h-px w-8 bg-border-subtle" aria-hidden="true" />
                    <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-text-tertiary">
                      {active.category}
                    </span>
                  </div>

                  <div>
                    <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-text-tertiary">
                      {LANDING_PATHS_COPY.categoryLabel}
                    </p>
                    <h3 className="text-3xl font-bold text-text-primary md:text-4xl">
                      {active.title}
                    </h3>
                  </div>

                  <p className="line-clamp-4 max-w-xl text-sm leading-relaxed text-text-secondary md:text-base">
                    {active.desc}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <Button
                      to={active.to}
                      size="lg"
                      trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    >
                      {active.cta}
                    </Button>
                    <span className="inline-flex items-center gap-2 text-sm text-text-muted" aria-hidden="true">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                      {LANDING_PATHS_COPY.exploreLabel}
                    </span>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <IconButton
                label="Previous pathway"
                icon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                onClick={prev}
                tooltip={false}
                className="rounded-full"
              />
              <IconButton
                label="Next pathway"
                icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                onClick={next}
                tooltip={false}
                className="rounded-full"
              />
            </div>

            <div className="flex items-center gap-2" role="tablist" aria-label="Pathway slides">
              {LANDING_PATHWAYS.map((path, index) => {
                const isActive = index === current;
                return (
                  <button
                    key={path.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Go to pathway ${index + 1}: ${path.title}`}
                    aria-controls={slideId}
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
          </div>

          <p className="sr-only" aria-live="polite">
            {`Showing pathway ${current + 1} of ${total}: ${active.title}`}
          </p>
        </div>
      </div>
    </section>
  );
};

export default PathBlock;
