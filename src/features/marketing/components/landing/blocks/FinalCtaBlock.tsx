import React from 'react';
import Button from '@/shared/components/ui/Button';
import ScrollReveal from '@/shared/components/ScrollReveal';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import { LANDING_FINAL_CTA_COPY } from '@/features/marketing/content/landingContent';

/**
 * FinalCtaBlock — the last conversion point on the landing. One CTA, calm.
 * The mapped background lands on this final conversion card only — it stays
 * off the normal content sections above.
 */
const FinalCtaBlock: React.FC = () => {

  return (
    <section className="w-full bg-surface">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="wc-cta relative w-full overflow-hidden rounded-2xl border border-accent/40" data-theme-persist="dark">
            <img
              src={finalCtaDobia}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-canvas/70" aria-hidden="true" />
            <div className="relative flex min-h-[360px] flex-col items-start justify-center gap-6 px-6 py-14 md:items-center md:px-12 md:py-16 md:text-center">
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
                {LANDING_FINAL_CTA_COPY.kicker}
              </p>
              <h2 className="type-h2 max-w-2xl text-3xl font-bold text-text-primary md:text-5xl">
                {LANDING_FINAL_CTA_COPY.title}
              </h2>
              <p className="type-body max-w-xl">{LANDING_FINAL_CTA_COPY.description}</p>
              <Button to="/register" size="lg">
                {LANDING_FINAL_CTA_COPY.cta}
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default FinalCtaBlock;