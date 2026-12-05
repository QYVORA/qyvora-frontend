import ProfileLink from '@/shared/components/profile/ProfileLink';
import { ArrowUpRight, Users } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { teamData, type TeamMember } from '@/features/marketing/content/teamData';
import TeamPortrait from '@/features/marketing/components/team/TeamPortrait';
import SocialLinks from '@/shared/components/profile/SocialLinks';
import { LEADERSHIP_PAGE_COPY } from '@/features/marketing/content/seoContent';
import { ProfileCard } from '@/shared/components/ui/card';

const LeaderCard = ({ member }: { member: TeamMember }) => (
  <ProfileCard
    media={
      <TeamPortrait
        name={member.name}
        image={member.image}
        width={member.width}
        height={member.height}
      />
    }
    name={member.name}
    role={member.role}
    handle={member.handle ? `@${member.handle}` : undefined}
    location={member.location}
    bio={member.profile}
    tags={member.disciplines}
    action={
      member.handle ? (
        <ProfileLink
          handle={member.handle}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-accent transition-colors hover:text-text-primary"
        >
          {LEADERSHIP_PAGE_COPY.profileAction} <ArrowUpRight className="h-3.5 w-3.5" />
        </ProfileLink>
      ) : undefined
    }
    socials={<SocialLinks links={member.socials} name={member.name} />}
  />
);

/**
 * Leadership page — QYVORA's founding and executive team only.
 * 
 * The five core leadership positions responsible for the company's direction,
 * strategy, and operations. For the complete team directory including security
 * and tech teams, visit /team.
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

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <section aria-label={LEADERSHIP_PAGE_COPY.teamSectionLabel} className="mt-12 md:mt-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teamData.map((member) => (
              <LeaderCard key={member.id} member={member} />
            ))}
          </div>
        </section>

        {/* Link to complete team directory */}
        <section className="mt-14 md:mt-20">
          <FinalCtaCard
            title={LEADERSHIP_PAGE_COPY.completeTeam.title}
            description={LEADERSHIP_PAGE_COPY.completeTeam.description}
            primaryLabel={LEADERSHIP_PAGE_COPY.completeTeam.action}
            primaryHref="/about/team"
          />
        </section>
      </PublicContainer>
    </div>
  );
};

export default LeadershipPage;
