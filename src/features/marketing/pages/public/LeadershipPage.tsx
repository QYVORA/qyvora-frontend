import { Users } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { teamData } from '@/features/marketing/content/teamData';
import TeamMemberCard from '@/features/marketing/components/team/TeamMemberCard';
import { LEADERSHIP_PAGE_COPY } from '@/features/marketing/content/seoContent';

/**
 * Leadership page — QYVORA's founding and executive team only.
 *
 * The five core leadership positions responsible for the company's direction,
 * strategy, and operations. For the complete team directory including security
 * and tech teams, visit /about/team.
 */
const LeadershipPage = () => {
  return (
    <div className="min-h-dvh bg-canvas">
      <SEO {...LEADERSHIP_PAGE_COPY.seo} />
      <PublicHeroBand
        id="hero"
        {...LEADERSHIP_PAGE_COPY.header}
        meta={
          <span className="type-meta inline-flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="font-bold text-text-primary">{teamData.length}</span>
            {LEADERSHIP_PAGE_COPY.metadataLabel}
          </span>
        }
      />

      <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
        <section aria-label={LEADERSHIP_PAGE_COPY.teamSectionLabel} className="space-y-6">
          <SectionHeader
            kicker="Leadership"
            title={LEADERSHIP_PAGE_COPY.teamSectionLabel}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teamData.map((member) => (
              <TeamMemberCard
                key={member.id}
                member={member}
                bio={member.profile}
                actionLabel={LEADERSHIP_PAGE_COPY.profileAction}
              />
            ))}
          </div>
        </section>

        <FinalCtaCard
          title={LEADERSHIP_PAGE_COPY.completeTeam.title}
          description={LEADERSHIP_PAGE_COPY.completeTeam.description}
          primaryLabel={LEADERSHIP_PAGE_COPY.completeTeam.action}
          primaryHref="/about/team"
        />
      </PublicContainer>
    </div>
  );
};

export default LeadershipPage;
