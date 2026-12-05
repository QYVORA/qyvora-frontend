import ProfileLink from '@/shared/components/profile/ProfileLink';
import { ArrowUpRight, MapPin, Users } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { teamData, type TeamMember } from '@/features/marketing/content/teamData';
import TeamPortrait from '@/features/marketing/components/team/TeamPortrait';
import SocialLinks from '@/shared/components/profile/SocialLinks';

const TeamMemberCard = ({ member }: { member: TeamMember }) => (
  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface">
    <TeamPortrait
      name={member.name}
      image={member.image}
      width={member.width}
      height={member.height}
    />

    <div className="flex flex-1 flex-col p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-lg border border-accent/30 bg-accent/10 px-2 py-0.5 text-tiny font-bold uppercase tracking-widest text-accent">
          {member.role}
        </span>
        {member.handle && (
          <span className="text-tiny font-bold uppercase tracking-widest text-text-muted">
            @{member.handle}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-lg font-bold tracking-tight leading-tight text-text-primary break-words">
        {member.name}
      </h3>

      {member.location && (
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-tiny font-bold uppercase tracking-widest text-text-muted">
          <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          {member.location}
        </p>
      )}

      <p className="mt-3 text-xs font-mono leading-relaxed text-text-secondary line-clamp-3">
        {member.bio}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {member.disciplines.map((discipline) => (
          <span
            key={discipline}
            className="rounded-md border border-border-subtle bg-surface-raised px-2 py-0.5 text-tiny font-bold uppercase tracking-widest text-text-muted"
          >
            {discipline}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
          {member.handle ? (
            <ProfileLink
              handle={member.handle}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent transition-colors hover:text-text-primary"
            >
              View profile <ArrowUpRight className="h-3.5 w-3.5" />
            </ProfileLink>
          ) : (
            <span />
          )}
          <SocialLinks links={member.socials} name={member.name} />
        </div>
      </div>
    </div>
  </article>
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
