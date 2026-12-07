import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, PhoneCall, ScrollText, Shield, ShieldCheck } from 'lucide-react';
import { ContentCard } from '@/shared/components/ui/card';
import Carousel from '@/shared/components/ui/Carousel';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import SEO from '@/shared/components/SEO';
import TeamMemberCard from '@/features/marketing/components/team/TeamMemberCard';
import { teamData } from '@/features/marketing/content/teamData';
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

      <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
        <section aria-labelledby="about-name-meaning-heading">
          <ContentCard
            eyebrow={ABOUT_NAME_MEANING_COPY.kicker}
            title={<span id="about-name-meaning-heading">{ABOUT_NAME_MEANING_COPY.title}</span>}
            description={ABOUT_NAME_MEANING_COPY.description}
            descriptionClassName="line-clamp-none text-base"
            className="md:p-8"
          />
        </section>

        <section aria-labelledby="about-directory-heading" className="space-y-6">
          <SectionHeader
            titleId="about-directory-heading"
            kicker="Directory"
            title="Explore QYVORA"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {ABOUT_TILES.map((tile) => (
              <ContentCard
                key={tile.key}
                to={tile.to}
                interactive
                icon={aboutTileIcons[tile.key]}
                title={tile.title}
                description={tile.desc}
                descriptionClassName="line-clamp-none"
                actions={
                  <span className="flex min-h-[48px] items-center gap-2 text-sm font-bold text-accent">
                    {tile.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                }
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="about-team-heading" className="space-y-6">
          <SectionHeader
            titleId="about-team-heading"
            kicker="People"
            title="Leadership team"
            description="Meet the operators and engineers building QYVORA."
          />
          <Carousel
            items={teamData}
            keyOf={(member) => member.id}
            ariaLabel="QYVORA leadership team"
            columns={{ base: 1, sm: 2, lg: 3 }}
            showCounter
            previousLabel="Previous team member"
            nextLabel="Next team member"
            renderItem={(member) => <TeamMemberCard member={member} />}
          />
        </section>

        <section
          aria-labelledby="about-trust-heading"
          className="border-t border-border-subtle pt-10 md:pt-12"
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
            <div className="space-y-6">
              <SectionHeader
                titleId="about-trust-heading"
                kicker={ABOUT_TRUST_COPY.kicker}
                title={ABOUT_TRUST_COPY.title}
                description={ABOUT_TRUST_COPY.description}
              />
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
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

            <ContentCard title={ABOUT_TRUST_COPY.practiceTitle} titleClassName="text-lg">
              <ul className="space-y-3">
                {ABOUT_TRUST_COPY.practices.map((practice) => (
                  <li key={practice} className="flex items-start gap-3 text-sm leading-relaxed text-text-secondary">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    {practice}
                  </li>
                ))}
              </ul>
            </ContentCard>
          </div>
        </section>

        <FinalCtaCard
          title="Work with QYVORA"
          description="Explore our security assessments, hands-on training programmes, or reach out directly."
          primaryLabel="Contact us"
          primaryHref="/contact"
          secondaryLabel="Explore services"
          secondaryHref="/services"
        />
      </PublicContainer>
    </div>
  );
};

export default AboutPage;
