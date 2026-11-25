import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Users } from 'lucide-react';
import { BrandGithubIcon, BrandInstagramIcon, BrandLinkedinIcon, BrandMediumIcon, BrandXIcon, BrandYoutubeIcon } from '@/shared/components/icons';
import SEO from '@/shared/components/SEO';
import PageHeader from '@/shared/components/ui/PageHeader';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { teamData, type TeamMember } from '@/features/marketing/content/teamData';
import TeamPortrait from '@/features/marketing/components/team/TeamPortrait';

const SOCIAL_ICONS: Partial<Record<string, React.ElementType>> = {
  github: BrandGithubIcon,
  linkedin: BrandLinkedinIcon,
  twitter: BrandXIcon,
  youtube: BrandYoutubeIcon,
  medium: BrandMediumIcon,
  instagram: BrandInstagramIcon,
};

const SocialLinks = ({ member }: { member: TeamMember }) => {
  const socials = Reflect.has(member, 'socials') ? member.socials : {};
  return (
    <div className="flex items-center gap-2">
      {Object.entries(socials).map(([platform, url]) => {
        if (!url) return null;
        const Icon = SOCIAL_ICONS[platform];
        if (!Icon) return null;
        return (
          <a
            key={platform}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name} on ${platform}`}
            className="flex h-10 w-10 items-center justify-center text-text-muted transition-colors hover:text-accent"
          >
            <Icon className="h-4 w-4" />
          </a>
        );
      })}
    </div>
  );
};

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
        <span className="rounded-lg border border-accent/30 bg-accent/10 px-2 py-0.5 text-tiny font-black uppercase tracking-widest text-accent">
          {member.role}
        </span>
        {member.handle && (
          <span className="text-tiny font-black uppercase tracking-widest text-text-muted">
            @{member.handle}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-lg font-black uppercase tracking-tight leading-tight text-text-primary break-words">
        {member.name}
      </h3>

      {member.location && (
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-tiny font-black uppercase tracking-widest text-text-muted">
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
            className="rounded-md border border-border-subtle bg-surface-raised px-2 py-0.5 text-tiny font-black uppercase tracking-widest text-text-muted"
          >
            {discipline}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
          {member.handle ? (
            <Link
              to={`/@${member.handle}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-black uppercase tracking-widest text-accent transition-colors hover:text-text-primary"
            >
              View profile <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <span />
          )}
          <SocialLinks member={member} />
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
    <PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">
      <PageHeader
        kicker="QYVORA · Team"
        title="Our Team"
        description="The leadership behind QYVORA, building Africa's offensive security training platform and services."
        metadata={
          <span className="type-meta inline-flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="font-bold text-text-primary">{teamData.length}</span>
            Team members
          </span>
        }
      />

      <section aria-label="Leadership Team" className="mt-12 md:mt-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teamData.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))}
        </div>
      </section>
    </PublicContainer>
  </div>
);

export default TeamPage;
