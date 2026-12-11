import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import ScrollReveal from '@/shared/components/ScrollReveal';
import Button from '@/shared/components/ui/Button';
import Carousel from '@/shared/components/ui/Carousel';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import {
  LANDING_PATHS_COPY,
  LANDING_PATHWAYS,
  type LandingPathway,
} from '@/features/marketing/landing/data/landingContent';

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
  const total = LANDING_PATHWAYS.length;

  return (
    <section className="relative flex min-h-dvh w-full flex-col bg-surface">
      <div className="my-auto w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <SectionHeader
            kicker={LANDING_PATHS_COPY.kicker}
            title={LANDING_PATHS_COPY.title}
            description={LANDING_PATHS_COPY.description}
            className="mb-10"
            actions={
              <p className="type-meta tabular-nums text-text-tertiary" aria-hidden="true">
                {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </p>
            }
          />
        </ScrollReveal>

        <Carousel
          items={LANDING_PATHWAYS}
          keyOf={(path) => path.key}
          variant="showcase"
          ariaLabel="Platform pathways"
          itemLabel={(path) => path.title}
          previousLabel="Previous pathway"
          nextLabel="Next pathway"
          autoPlay
          autoPlayMs={6500}
          globalKeys
          onIndexChange={(idx) => setCurrent(idx)}
          viewportClassName="h-[580px] md:h-[440px]"
          renderItem={(active, index) => (
            <article className="grid h-full grid-cols-1 lg:grid-cols-2">
              <div className="relative h-[210px] overflow-hidden border-b border-border-subtle bg-canvas sm:h-[260px] lg:h-auto lg:border-b-0 lg:border-r">
                <PathwayArtwork pathway={active} />
              </div>

              <div className="flex flex-col justify-center gap-5 p-[var(--app-card-pad)] sm:p-8 md:p-10 lg:p-12">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent tabular-nums">
                    {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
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
            </article>
          )}
        />
      </div>
    </section>
  );
};

export default PathBlock;
