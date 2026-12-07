import React from 'react';
import { MessageCircleQuestion } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import { PublicHeroBand, FinalCtaCard, FaqAccordion } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { FAQ_GROUPS } from '@/features/marketing/content/faqData';
import { FAQ_PAGE_COPY } from '@/features/marketing/content/seoContent';

const FaqPage: React.FC = () => {
  return (
    <div className="w-full bg-canvas">
      <SEO {...FAQ_PAGE_COPY.seo} />
      <PublicHeroBand
        id="hero"
        {...FAQ_PAGE_COPY.header}
        actions={
          <Button
            to="/contact"
            size="lg"
            trailingIcon={<MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />}
          >
            {FAQ_PAGE_COPY.headerAction}
          </Button>
        }
      />

      <PublicContainer className="space-y-10 pb-20 pt-10 md:space-y-12 md:pb-24 md:pt-12">
        <nav aria-label={FAQ_PAGE_COPY.categoryNavLabel} className="flex flex-wrap gap-2">
          {FAQ_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-border-subtle bg-surface-raised px-4 text-xs font-bold uppercase tracking-[0.12em] text-text-secondary transition-colors hover:border-accent/40 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {group.title}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-10 md:gap-12">
          {FAQ_GROUPS.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-title`}
              className="scroll-mt-24 space-y-4"
            >
              <SectionHeader
                titleId={`${group.id}-title`}
                title={group.title}
                description={group.intro}
              />
              <FaqAccordion items={group.items} />
            </section>
          ))}
        </div>

        <FinalCtaCard
          kicker={FAQ_PAGE_COPY.support.kicker}
          title={FAQ_PAGE_COPY.support.title}
          description={FAQ_PAGE_COPY.support.description}
          primaryLabel={FAQ_PAGE_COPY.support.primaryCta}
          primaryHref="/contact"
          secondaryLabel={FAQ_PAGE_COPY.support.secondaryCta}
          secondaryHref="/contact#book-a-call"
        />
      </PublicContainer>
    </div>
  );
};

export default FaqPage;
