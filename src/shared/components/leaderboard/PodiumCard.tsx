import { Crown, Medal } from 'lucide-react';
import { Identicon, BootcampBadge } from '@/shared/components';
import { Badge } from '@/shared/components/ui';
import { Card, CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
import type { LeaderboardEntry } from './types';

interface PodiumCardProps {
  entry: LeaderboardEntry;
  rank: number;
  className?: string;
}

const PODIUM_STYLES = [
  {
    border: '!border-accent/70',
    rankColor: 'text-accent',
    avatarSize: 'h-24 w-24 md:h-28 md:w-28',
    title: 'text-lg md:text-xl',
    chip: '!border-accent/30 !bg-accent/10 !text-accent',
    crown: true,
  },
  {
    border: '!border-accent/30',
    rankColor: 'text-accent/80',
    avatarSize: 'h-20 w-20 md:h-24 md:w-24',
    title: 'text-base md:text-lg',
    chip: '!border-accent/20 !bg-accent/10 !text-accent/80',
    crown: false,
  },
  {
    border: '!border-border/50',
    rankColor: 'text-text-muted',
    avatarSize: 'h-20 w-20 md:h-24 md:w-24',
    title: 'text-base md:text-lg',
    chip: '!border-border/40 !bg-bg-elevated/60 !text-text-muted',
    crown: false,
  },
];

const PodiumCard = ({ entry, rank, className = '' }: PodiumCardProps) => {
  const s = PODIUM_STYLES[rank - 1] ?? PODIUM_STYLES[2];
  const bootcampCompleted = entry.bootcampStatus === 'completed';

  return (
    <Card
      to={`/@${entry.hackerHandle}`}
      className={`group flex h-full min-w-0 flex-col items-center gap-3 overflow-hidden p-6 text-center md:p-8 ${s.border} ${className}`}
    >
      <Badge
        variant={rank <= 2 ? 'accent' : 'default'}
        size="sm"
        icon={s.crown ? <Crown className="h-3 w-3" /> : <Medal className="h-3 w-3" />}
        className={`shrink-0 ${s.chip}`}
      >
        Rank #{rank}
      </Badge>

      <div className={`${s.avatarSize} shrink-0 overflow-hidden rounded-full border border-accent bg-black`}>
        <Identicon
          value={entry.hackerHandle || entry.name}
          size={112}
          className="h-full w-full rounded-full"
        />
      </div>

      <CardHeader className={`min-w-0 flex-col items-center gap-1 ${s.title} font-bold text-text-primary transition-colors group-hover:text-accent`}>
        <div className="flex w-full min-w-0 items-center justify-center gap-1.5">
          <span className="min-w-0 truncate">{entry.hackerHandle || entry.name}</span>
          <BootcampBadge completed={bootcampCompleted} className="h-5 w-5 shrink-0" />
        </div>
        {entry.organization && (
          <CardMeta className="font-mono text-xs text-text-muted">
            {entry.organization}
          </CardMeta>
        )}
      </CardHeader>

      <CardFooter className="!mt-0 w-full flex-col items-center justify-center gap-1 pt-0">
        <span className="font-mono text-base font-bold text-text-primary md:text-xl">
          {Number(entry.cp).toLocaleString()} <span className="text-xs uppercase tracking-widest text-accent">CP</span>
        </span>
        <Badge variant="default" size="sm" className={`shrink-0 ${s.chip}`}>
          {entry.progression?.rank || entry.rankLabel}
        </Badge>
      </CardFooter>
    </Card>
  );
};

export default PodiumCard;
