import ProfileLink from '@/shared/components/profile/ProfileLink';
import { ArrowUpRight } from 'lucide-react';
import type { TeamMember } from '@/features/marketing/content/teamData';
import TeamPortrait from '@/features/marketing/components/team/TeamPortrait';
import SocialLinks from '@/shared/components/profile/SocialLinks';
import { ProfileCard } from '@/shared/components/ui/card';

interface TeamMemberCardProps {
  member: TeamMember;
  bio?: string;
  actionLabel?: string;
}

const TeamMemberCard = ({
  member,
  bio,
  actionLabel = 'View profile',
}: TeamMemberCardProps) => (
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
    bio={bio ?? member.bio}
    tags={member.disciplines}
    action={
      member.handle ? (
        <ProfileLink
          handle={member.handle}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-accent transition-colors hover:text-text-primary"
        >
          {actionLabel} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </ProfileLink>
      ) : undefined
    }
    socials={<SocialLinks links={member.socials} name={member.name} />}
  />
);

export default TeamMemberCard;
