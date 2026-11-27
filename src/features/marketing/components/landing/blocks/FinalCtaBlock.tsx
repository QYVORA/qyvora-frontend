import React from 'react';
import ScrollReveal from '@/shared/components/ScrollReveal';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import { LANDING_FINAL_CTA_COPY } from '@/features/marketing/content/landingContent';

const FinalCtaBlock: React.FC = () => (
  <section className="w-full bg-surface">
    <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
      <ScrollReveal>
        <FinalCtaCard
          title={
            <>
              <span className="mb-2 block text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
                {LANDING_FINAL_CTA_COPY.kicker}
              </span>
              {LANDING_FINAL_CTA_COPY.title}
            </>
          }
          description={LANDING_FINAL_CTA_COPY.description}
          primaryLabel={LANDING_FINAL_CTA_COPY.cta}
          primaryHref="/register"
          background={finalCtaDobia}
        />
      </ScrollReveal>
    </div>
  </section>
);

export default FinalCtaBlock;