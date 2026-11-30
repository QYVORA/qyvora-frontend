import { Crown, Medal } from 'lucide-react';
import { Identicon, BootcampBadge } from '@/shared/components';
import { Badge } from '@/shared/components/ui';
import { Card, CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
import ProfileLink from '@/shared/components/profile/ProfileLink';
import type { LeaderboardEntry } from './types';
import { normalizePublicHandle, publicProfileHref } from '@/shared/config/publicProfile';

interface PodiumCardProps {
  entry: LeaderboardEntry;
  rank: number;
  className?: string;
}

const PODIUM_STYLES = [
  {
    border: '!border-accent/70',
    rankColor: 'text-accent',
    avatarSize: 'h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28',
    title: 'text-lg md:text-xl',
    chip: '!border-accent/30 !bg-accent/10 !text-accent',
    crown: true,
  },
  {
    border: '!border-accent/30',
    rankColor: 'text-accent/80',
    avatarSize: 'h-20 w-20 sm:h-24 sm:w-24',
    title: 'text-base md:text-lg',
    chip: '!border-accent/20 !bg-accent/10 !text-accent/80',
    crown: false,
  },
  {
    border: '!border-border/50',
    rankColor: 'text-text-muted',
    avatarSize: 'h-20 w-20 sm:h-24 sm:w-24',
    title: 'text-base md:text-lg',
    chip: '!border-border/40 !bg-bg-elevated/60 !text-text-muted',
    crown: false,
  },
];

const PodiumCard = ({ entry, rank, className = '' }: PodiumCardProps) => {
  const displayRank = Number.isFinite(rank) && rank > 0 ? Math.floor(rank) : 1;
  const s = PODIUM_STYLES[displayRank - 1] ?? PODIUM_STYLES[2];
  const bootcampCompleted = entry.bootcampStatus === 'completed';
  const rawHandle = entry.hackerHandle || entry.name;
  const href = publicProfileHref(rawHandle);
  const displayName = href ? normalizePublicHandle(rawHandle) || 'Operator' : rawHandle || 'Operator';
  const rankLabel = entry.progression?.rank || entry.rankLabel || 'Operator';

  return (
    <ProfileLink
      handle={rawHandle}
      className="block h-full min-w-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Card
        className={`group flex h-full min-w-0 flex-col items-center gap-3 overflow-hidden p-4 text-center sm:p-6 md:p-8 ${s.border} ${className}`}
      >
        <Badge
          variant={displayRank <= 2 ? 'accent' : 'default'}
          size="sm"
          icon={s.crown ? <Crown className="h-3 w-3" /> : <Medal className="h-3 w-3" />}
          className={`shrink-0 ${s.chip}`}
        >
          Rank #{displayRank}
        </Badge>

        <div className={`${s.avatarSize} shrink-0 overflow-hidden rounded-full border border-accent bg-black`}>
          <Identicon
            value={displayName}
            size={112}
            className="h-full w-full rounded-full"
          />
        </div>

        <CardHeader className={`w-full min-w-0 flex-col items-center gap-1 ${s.title} font-bold text-text-primary transition-colors group-hover:text-accent`}>
          <div className="flex w-full min-w-0 items-center justify-center gap-1.5">
            <span className="min-w-0 max-w-full truncate">{displayName}</span>
            <BootcampBadge completed={bootcampCompleted} className="h-5 w-5 shrink-0" />
          </div>
          {entry.organization && (
            <CardMeta className="max-w-full font-mono text-xs text-text-muted">
              {entry.organization}
            </CardMeta>
          )}
        </CardHeader>

        <CardFooter className="!mt-0 w-full min-w-0 flex-col items-center justify-center gap-1 pt-0">
          <span className="font-mono text-base font-bold text-text-primary md:text-xl">
            {Number(entry.cp || 0).toLocaleString()} <span className="text-xs uppercase tracking-widest text-accent">CP</span>
          </span>
          <Badge variant="default" size="sm" className={`max-w-full min-w-0 truncate shrink-0 ${s.chip}`}>
            <span className="min-w-0 truncate">{rankLabel}</span>
          </Badge>
        </CardFooter>
      </Card>
    </ProfileLink>
  );
};

export default PodiumCard;
