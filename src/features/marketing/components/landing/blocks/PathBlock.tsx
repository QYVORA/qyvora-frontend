import React, { useCallback, useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ScrollReveal from '@/shared/components/ScrollReveal';
import { useSwipeNav } from '@/core/hooks/useSwipeNav';

interface PathDef {
  key: 'learn' | 'practice' | 'work';
  to: string;
  title: string;
  desc: string;
  cta: string;
  category: string;
  artwork: string;
  artworkAlt: string;
}

const PATHS: PathDef[] = [
  {
    key: 'learn',
    to: '/learn',
    title: 'Learn',
    desc: 'Master foundations with self-paced labs covering Linux, networking, web security, and exploitation, one skill at a time.',
    cta: 'Browse learning',
    category: 'Foundations',
    artwork: '/assets/images/illustrations/learning.svg',
    artworkAlt: 'Illustration representing cybersecurity learning',
  },
  {
    key: 'practice',
    to: '/learn?tab=labs',
    title: 'Practice',
    desc: 'Execute real exploits in simulated attack labs. Capture flags and chain vulnerabilities in production-mirror environments.',
    cta: 'Browse labs',
    category: 'Attack labs',
    artwork: '/assets/images/illustrations/online-security.svg',
    artworkAlt: 'Illustration representing security practice and defense',
  },
  {
    key: 'work',
    to: '/services',
    title: 'Work with us',
    desc: 'Penetration testing, red team exercises, and security awareness training for African organizations, scoped to your stack.',
    cta: 'Start an engagement',
    category: 'Professional services',
    artwork: '/assets/images/illustrations/teamwork.svg',
    artworkAlt: 'Illustration representing security team collaboration',
  },
];

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -48 : 48, opacity: 0 }),
};

const PathBlock: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const regionId = useId();
  const total = PATHS.length;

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [next, prev]);

  const active = PATHS[current];
  const slideId = `${regionId}-slide-${active.key}`;

  return (
    <section className="w-full bg-surface">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
                {"Choose your path"}
              </p>
              <h2 className="text-3xl font-bold text-text-primary md:text-5xl">
                {"Learn. Practice. Prove."}
              </h2>
              <p className="mt-2 max-w-prose text-sm text-text-secondary md:text-base">{"Three ways in. Your journey through the platform depends on what you want out of it."}</p>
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
          className="relative"
        >
          <div
            className="overflow-hidden rounded-2xl border border-border-subtle bg-canvas"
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
                className="grid min-h-[420px] md:min-h-[440px] lg:grid-cols-2"
              >
                <div className="relative flex items-center justify-center overflow-hidden border-b border-border-subtle bg-surface-raised/40 p-8 sm:p-10 lg:border-b-0 lg:border-r lg:p-12">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ background: 'radial-gradient(ellipse 70% 55% at 50% 40%, rgba(6, 182, 111, 0.14), transparent 72%)' }}
                  />
                  <div className="relative flex h-full w-full max-w-[420px] items-center justify-center">
                    <img
                      src={active.artwork}
                      alt={active.artworkAlt}
                      width={640}
                      height={480}
                      loading="lazy"
                      decoding="async"
                      className="max-h-[260px] w-full object-contain sm:max-h-[320px] lg:max-h-[360px]"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 md:p-10 lg:p-12">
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
                      {"Pathway"}
                    </p>
                    <h3 className="text-3xl font-bold text-text-primary md:text-4xl">
                      {active.title}
                    </h3>
                  </div>

                  <p className="max-w-xl text-sm leading-relaxed text-text-secondary md:text-base">
                    {active.desc}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <Link
                      to={active.to}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {active.cta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <span className="inline-flex items-center gap-2 text-sm text-text-muted" aria-hidden="true">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                      {"Explore"}
                    </span>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous pathway"
                aria-controls={slideId}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-text-secondary transition-colors hover:border-accent/40 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next pathway"
                aria-controls={slideId}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-text-secondary transition-colors hover:border-accent/40 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2" role="tablist" aria-label="Pathway slides">
              {PATHS.map((path, index) => {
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
                    className={`h-2.5 rounded-full transition-[width,background-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      isActive ? 'w-8 bg-accent' : 'w-2.5 bg-border hover:bg-text-muted'
                    }`}
                  />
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
