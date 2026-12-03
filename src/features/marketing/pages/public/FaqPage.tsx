import React from 'react';
import { ChevronDown, MessageCircleQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import { FAQ_GROUPS } from '@/features/marketing/content/faqData';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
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

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <nav aria-label={FAQ_PAGE_COPY.categoryNavLabel} className="mt-8 flex flex-wrap gap-2">
          {FAQ_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-border-subtle bg-surface-raised px-4 text-xs font-bold uppercase tracking-widest text-text-secondary transition-colors hover:border-accent/40 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {group.title}
            </a>
          ))}
        </nav>

        <div className="mt-8 flex flex-col gap-10 md:gap-12">
          {FAQ_GROUPS.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-title`}
              className="scroll-mt-24"
            >
              <div className="mb-4">
                <h2
                  id={`${group.id}-title`}
                  className="type-h2 font-bold tracking-tight text-text-primary"
                >
                  {group.title}
                </h2>
                <p className="type-body-sm mt-1 text-text-muted">{group.intro}</p>
              </div>

              <div className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
                {(group.items).map((item) => (
                  <details key={item.id} className="group">
                    <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-text-primary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:px-6">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-accent transition-transform duration-[var(--dur-base)] group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="px-5 pb-5 md:px-6">
                      <p className="type-body-sm max-w-3xl text-text-secondary">{item.answer}</p>
                      {item.links && item.links.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                          {item.links.map((link) => (
                            <Link
                              key={link.to + link.label}
                              to={link.to}
                              className="text-sm font-bold text-accent transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                              {link.label} →
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12">
          <FinalCtaCard
            kicker={FAQ_PAGE_COPY.support.kicker}
            title={FAQ_PAGE_COPY.support.title}
            description={FAQ_PAGE_COPY.support.description}
            primaryLabel={FAQ_PAGE_COPY.support.primaryCta}
            primaryHref="/contact"
            secondaryLabel={FAQ_PAGE_COPY.support.secondaryCta}
            secondaryHref="/contact#book-a-call"
          />
        </div>
      </PublicContainer>
    </div>
  );
};

export default FaqPage;
