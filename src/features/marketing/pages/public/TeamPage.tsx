import ProfileLink from '@/shared/components/profile/ProfileLink';
import { ArrowUpRight, Users } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { teamData, type TeamMember } from '@/features/marketing/content/teamData';
import TeamPortrait from '@/features/marketing/components/team/TeamPortrait';
import SocialLinks from '@/shared/components/profile/SocialLinks';
import { ProfileCard } from '@/shared/components/ui/card';

const TeamMemberCard = ({ member }: { member: TeamMember }) => (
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
    bio={member.bio}
    tags={member.disciplines}
    action={
      member.handle ? (
        <ProfileLink
          handle={member.handle}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-accent transition-colors hover:text-text-primary"
        >
          View profile <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </ProfileLink>
      ) : undefined
    }
    socials={<SocialLinks links={member.socials} name={member.name} />}
  />
);

const TeamPage = () => (
  <div className="min-h-dvh bg-canvas">
    <SEO
      title="Team - QYVORA"
      description="Meet the QYVORA leadership team building Africa's offensive security platform."
      breadcrumbName="Team"
    />
    <PublicHeroBand
      id="hero"
      kicker="Team"
      title="Our Team"
      description="The leadership behind QYVORA, building Africa's offensive security training platform and services."
      meta={
        <span className="type-meta inline-flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span className="font-bold text-text-primary">{teamData.length}</span>
          Team members
        </span>
      }
    />

    <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
      <section aria-label="Leadership Team" className="mt-12 md:mt-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teamData.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))}
        </div>
      </section>

      <section aria-label="Work with QYVORA" className="mt-12 md:mt-16">
        <FinalCtaCard
          title="Want to build with this team?"
          description="Explore our services or reach out to discuss training, assessments, and partnerships."
          primaryLabel="Talk to the team"
          primaryHref="/contact"
          secondaryLabel="Explore services"
          secondaryHref="/services"
        />
      </section>
    </PublicContainer>
  </div>
);

export default TeamPage;
