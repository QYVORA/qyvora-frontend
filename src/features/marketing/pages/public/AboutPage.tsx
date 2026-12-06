import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, FlaskConical, PhoneCall, ScrollText, Shield, ShieldCheck } from 'lucide-react';
import { Card } from '@/shared/components/ui/Card';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import SEO from '@/shared/components/SEO';
import { ABOUT_NAME_MEANING_COPY, ABOUT_TILES, ABOUT_TRUST_COPY } from '@/features/marketing/content/aboutPageData';
import { ABOUT_PAGE_HEADER, ABOUT_PAGE_SEO } from '@/features/marketing/content/seoContent';

const aboutTileIcons = {
  team: <Users className="h-5 w-5" aria-hidden="true" />,
  leadership: <Shield className="h-5 w-5" aria-hidden="true" />,
  contact: <PhoneCall className="h-5 w-5" aria-hidden="true" />,
  security: <ShieldCheck className="h-5 w-5" aria-hidden="true" />,
  legal: <ScrollText className="h-5 w-5" aria-hidden="true" />,
};

/**
 * AboutPage — calm discovery hub for the team, the research collective,
 * contact, and legal. One tile per destination, all within the public shell.
 */
const AboutPage: React.FC = () => {
  return (
    <div className="w-full bg-canvas">
      <SEO {...ABOUT_PAGE_SEO} />
      <PublicHeroBand id="hero" {...ABOUT_PAGE_HEADER} />

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <section aria-labelledby="about-name-meaning-heading" className="mt-10">
          <Card as="div" className="p-[var(--app-card-pad)] md:p-8">
            <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
              {ABOUT_NAME_MEANING_COPY.kicker}
            </p>
            <h2
              id="about-name-meaning-heading"
              className="text-2xl font-bold tracking-tight text-text-primary md:text-3xl"
            >
              {ABOUT_NAME_MEANING_COPY.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-text-secondary">
              {ABOUT_NAME_MEANING_COPY.description}
            </p>
          </Card>
        </section>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {ABOUT_TILES.map((tile) => (
            <Card key={tile.key} to={tile.to} interactive className="flex h-full min-h-[160px] flex-col gap-3 p-[var(--app-card-pad)]">
              <span className="flex h-11 w-11 items-center justify-center text-accent">
                {aboutTileIcons[tile.key]}
              </span>
              <h3 className="type-h3 font-bold tracking-tight text-text-primary">
                {tile.title}
              </h3>
              <p className="type-body-sm flex-1">{tile.desc}</p>
              <span className="flex min-h-[48px] items-center gap-2 text-sm font-bold text-accent">
                {tile.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Card>
          ))}
        </div>

        <section
          aria-labelledby="about-trust-heading"
          className="mt-16 border-t border-border-subtle pt-10 md:pt-12"
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
            <div>
              <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
                {ABOUT_TRUST_COPY.kicker}
              </p>
              <h2
                id="about-trust-heading"
                className="text-3xl font-bold tracking-tight text-text-primary md:text-4xl"
              >
                {ABOUT_TRUST_COPY.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text-secondary">
                {ABOUT_TRUST_COPY.description}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link
                  to="/security#compliance"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {ABOUT_TRUST_COPY.complianceLink}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/privacy"
                  className="inline-flex min-h-[44px] items-center text-sm font-bold text-text-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {ABOUT_TRUST_COPY.privacyLink}
                </Link>
              </div>
            </div>

            <Card as="div" className="p-[var(--app-card-pad)]">
              <h3 className="text-lg font-bold text-text-primary">{ABOUT_TRUST_COPY.practiceTitle}</h3>
              <ul className="mt-4 space-y-3">
                {ABOUT_TRUST_COPY.practices.map((practice) => (
                  <li key={practice} className="flex items-start gap-3 text-sm leading-relaxed text-text-secondary">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    {practice}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </section>
      </PublicContainer>
    </div>
  );
};

export default AboutPage;