import { Link } from 'react-router-dom';
import ProfileLink from '@/shared/components/profile/ProfileLink';
import { ArrowUpRight, MapPin, Users } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { teamData, type TeamMember } from '@/features/marketing/content/teamData';
import TeamPortrait from '@/features/marketing/components/team/TeamPortrait';
import SocialLinks from '@/shared/components/profile/SocialLinks';
import { LEADERSHIP_PAGE_COPY } from '@/features/marketing/content/seoContent';

const LeaderCard = ({ member }: { member: TeamMember }) => (
  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface">
    <TeamPortrait name={member.name} image={member.image} width={member.width} height={member.height} />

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

      <p className="mt-3 text-xs font-mono leading-relaxed text-text-secondary line-clamp-4">
        {member.profile}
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
              {LEADERSHIP_PAGE_COPY.profileAction} <ArrowUpRight className="h-3.5 w-3.5" />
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
          <div className="rounded-2xl border border-border-subtle bg-surface p-8 md:p-12">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex-1">
                <h2 className="text-xl font-bold tracking-tight text-text-primary md:text-2xl">
                  {LEADERSHIP_PAGE_COPY.completeTeam.title}
                </h2>
                <p className="mt-2 type-body text-text-secondary">
                  {LEADERSHIP_PAGE_COPY.completeTeam.description}
                </p>
              </div>
              <Link
                to="/team"
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl border border-border-subtle bg-surface-raised px-6 py-3 text-sm font-bold uppercase tracking-widest text-text-primary transition-colors hover:border-accent/40 hover:text-accent"
              >
                {LEADERSHIP_PAGE_COPY.completeTeam.action}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </PublicContainer>
    </div>
  );
};

export default LeadershipPage;
