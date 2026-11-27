import { Link } from 'react-router-dom';
import { Medal } from 'lucide-react';
import { Identicon, BootcampBadge } from '@/shared/components';
import { CpAmount, StreakCount } from '@/shared/components/domain';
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

  return (
    <Link
      to={`/@${entry.hackerHandle}`}
      className={`
        grid grid-cols-[36px_1fr] md:grid-cols-[48px_minmax(0,1fr)_140px_100px_80px] gap-2 md:gap-4 px-4 md:px-6 py-4 rounded-2xl border transition-[filter,transform,border-color,background-color,box-shadow] duration-[var(--dur-base)] ease-[var(--ease-smooth)] items-center
        ${isCurrentUser
          ? 'border-accent/40 bg-accent-dim/10'
          : isTopThree
          ? 'border-accent/20 bg-accent-dim/5 shadow-[0_0_20px_-8px] shadow-accent/10'
          : `${normalBorderColor} bg-surface hover:border-accent/20`
        }
        hover:brightness-110 active:scale-[0.99]
      `}
    >
      {/* Rank */}
      <div className="flex items-center justify-center">
        {isTopThree ? (
          <Medal className={`w-5 h-5 ${TOP_THREE_COLORS[effectiveRank - 1]}`} />
        ) : (
          <span className="text-sm font-mono font-bold text-text-muted/60">
            {effectiveRank}
          </span>
        )}
      </div>

      {/* Operator info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-11 h-11 md:w-14 md:h-14 ${avatarShape} shrink-0 overflow-hidden border border-accent bg-black [&_svg]:w-full [&_svg]:h-full`}>
          <Identicon value={entry.hackerHandle || entry.name} size={56} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-text-primary truncate flex items-center gap-1.5">
              {entry.hackerHandle || entry.name || anonymousLabel}
              <BootcampBadge completed={bootcampCompleted} className="w-5 h-5 md:w-6 md:h-6 shrink-0" />
            </span>
            {isCurrentUser && (
              <span className="px-1.5 py-0.5 text-xs font-black uppercase tracking-wider rounded bg-accent text-on-accent">
                {youLabel}
              </span>
            )}
          </div>
          {entry.organization && (
            <div className="text-xs font-mono text-text-muted truncate">
              {entry.organization}
            </div>
          )}
        </div>
      </div>

      {/* Rank label (desktop) */}
      <div className="hidden md:flex items-center">
        <RankBadge label={rankLabel} />
      </div>

      {/* CP (desktop) */}
      <div className="hidden md:flex text-right min-w-0 justify-end">
        <CpAmount
          value={formatCompact(entry.cp)}
          className="truncate text-sm font-mono"
        />
      </div>

      {/* Streak (desktop) */}
      <div className="hidden md:flex items-center justify-end">
        <StreakCount days={entry.streakDays} className="text-sm font-mono" />
      </div>

      {/* Mobile stats row */}
      <div className="md:hidden col-span-2 flex items-center justify-between mt-1 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
        <RankBadge label={rankLabel} />
          <span className="text-xs font-mono text-text-muted/60 truncate">
            {entry.roomsCompleted} {roomsLabel}
          </span>
        </div>
        <CpAmount
          value={formatCompact(entry.cp)}
          className="shrink-0 truncate text-sm font-mono"
        />
      </div>
    </Link>
  );
};

export default LeaderboardRow;
