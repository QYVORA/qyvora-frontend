import { Medal } from 'lucide-react';
import { Identicon, BootcampBadge } from '@/shared/components';
import { CpAmount, StreakCount } from '@/shared/components/domain';
import { Badge } from '@/shared/components/ui';
import { Card, CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
import RankBadge from './RankBadge';
import { TOP_THREE_COLORS } from './types';
import type { LeaderboardEntry } from './types';
import { formatCompact } from '@/shared/utils/formatCompact';

interface LeaderboardRowUser {
  uid: string;
}

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  user: LeaderboardRowUser | null;
  rank?: number;
  anonymousLabel?: string;
  youLabel?: string;
  roomsLabel?: string;
  avatarShape?: 'rounded-md' | 'rounded-full';
  normalBorderColor?: string;
}

const LeaderboardRow = ({
  entry,
  user,
  rank,
  anonymousLabel = 'Anonymous',
  youLabel = 'You',
  roomsLabel = 'rooms',
  avatarShape = 'rounded-full',
  normalBorderColor = 'border-border-subtle',
}: LeaderboardRowProps) => {
  const effectiveRank = rank ?? entry.rank;
  const isTopThree = effectiveRank <= 3;
  const isCurrentUser = user && entry.userId === user.uid;
  const bootcampCompleted = entry.bootcampStatus === 'completed';
  const rankLabel = entry.progression?.rank || entry.rankLabel || '';

  const borderClasses = isCurrentUser
    ? '!border-accent/40 !bg-accent/[0.06]'
    : isTopThree
      ? '!border-accent/20'
      : normalBorderColor;

  return (
    <Card
      to={`/@${entry.hackerHandle}`}
      className={`!grid grid-cols-[36px_minmax(0,1fr)] md:grid-cols-[48px_minmax(0,1fr)_140px_100px_80px] gap-2 px-4 py-4 md:gap-4 md:px-6 ${borderClasses}`}
    >
      <div className="flex items-center justify-center">
        {isTopThree ? (
          <Medal className={`h-5 w-5 ${TOP_THREE_COLORS[effectiveRank - 1]}`} />
        ) : (
          <span className="font-mono text-sm font-bold text-text-muted/60">
            {effectiveRank}
          </span>
        )}
      </div>

      <CardHeader className="min-w-0 items-center gap-2 md:gap-3">
        <div className={`h-11 w-11 shrink-0 overflow-hidden border border-accent bg-black [&_svg]:h-full [&_svg]:w-full md:h-14 md:w-14 ${avatarShape}`}>
          <Identicon value={entry.hackerHandle || entry.name} size={56} />
        </div>
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex min-w-0 items-center gap-1.5 truncate text-sm font-bold text-text-primary">
              <span className="min-w-0 truncate">{entry.hackerHandle || entry.name || anonymousLabel}</span>
              <BootcampBadge completed={bootcampCompleted} className="h-5 w-5 shrink-0 md:h-6 md:w-6" />
            </span>
            {isCurrentUser && (
              <Badge variant="accent" size="sm" className="shrink-0">
                {youLabel}
              </Badge>
            )}
          </div>
          {entry.organization && (
            <CardMeta className="font-mono text-xs text-text-muted">
              {entry.organization}
            </CardMeta>
          )}
        </div>
      </CardHeader>

      <div className="hidden items-center md:flex">
        <RankBadge label={rankLabel} />
      </div>

      <div className="hidden min-w-0 justify-end text-right md:flex">
        <CpAmount
          value={formatCompact(entry.cp)}
          className="truncate font-mono text-sm"
        />
      </div>

      <div className="hidden items-center justify-end md:flex">
        <StreakCount days={entry.streakDays} className="font-mono text-sm" />
      </div>

      <CardFooter className="!mt-0 col-span-2 flex-wrap items-center justify-between gap-2 pt-0 md:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <RankBadge label={rankLabel} />
          <CardMeta className="font-mono text-xs text-text-muted/60">
            {entry.roomsCompleted} {roomsLabel}
          </CardMeta>
        </div>
        <CpAmount
          value={formatCompact(entry.cp)}
          className="shrink-0 truncate font-mono text-sm"
        />
      </CardFooter>
    </Card>
  );
};

export default LeaderboardRow;
