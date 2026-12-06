import { Flame, Swords, Trophy } from 'lucide-react';
import { Card } from '@/shared/components/ui';
import { CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
import Button from '@/shared/components/ui/Button';

interface LeagueCardProps {
  rankName: string;
  cp: number;
  streakDays: number;
  progression?: {
    progress?: number;
    pointsToNext?: number;
    next?: { name?: string } | null;
  } | null;
}

const LeagueCard = ({ rankName, cp, streakDays, progression }: LeagueCardProps) => {
  const safeCp = Number(cp);
  const safeRankName = rankName || 'Unranked';
  const safeStreakDays = Number(streakDays);
  const progress = Math.max(0, Math.min(100, Math.round(Number(progression?.progress ?? 0))));
  const nextName = progression?.next?.name;
  const pointsToNext = Number(progression?.pointsToNext ?? 0);

  return (
    <Card className="flex min-w-0 flex-col p-4 sm:p-5 md:p-6">
      <CardHeader className="mb-4 items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center text-accent">
            <Swords className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="type-h2 truncate text-text-primary">Competitive</h2>
            <CardMeta className="type-meta mt-0.5">Climb the operator leaderboard</CardMeta>
          </div>
        </div>
        <Trophy className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      </CardHeader>

      <div className="grid min-w-0 grid-cols-3 gap-2 rounded-md border border-border-subtle bg-surface-raised/40 p-3 text-center">
        <div className="min-w-0">
          <p className="truncate font-mono text-lg font-bold text-text-primary">{safeCp.toLocaleString()}</p>
          <p className="type-meta mt-0.5">CP</p>
        </div>
        <div className="min-w-0 border-x border-border-subtle">
          <p className="truncate font-mono text-lg font-bold text-accent">{safeRankName}</p>
          <p className="type-meta mt-0.5">Rank</p>
        </div>
        <div className="min-w-0">
          <p className="flex items-center justify-center gap-1 font-mono text-lg font-bold text-text-primary">
            <Flame className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            <span className="truncate">{safeStreakDays}d</span>
          </p>
          <p className="type-meta mt-0.5">Streak</p>
        </div>
      </div>

      {nextName ? (
        <div className="mt-4 min-w-0">
          <div className="mb-1.5 flex min-w-0 items-center justify-between gap-3">
            <span className="type-meta min-w-0 truncate">Progress to {nextName}</span>
            <span className="shrink-0 font-mono text-[11px] font-bold text-accent">
              {pointsToNext > 0 ? `${pointsToNext} XP to go` : `${progress}%`}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised">
            <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <p className="mt-4 type-body-sm text-text-secondary">
          You have reached the top of the current progression ladder. Keep completing learning milestones to earn XP.
        </p>
      )}

      <CardFooter className="!justify-start pt-0">
        <Button to="/dashboard/competitive" variant="secondary" size="sm" className="shrink-0">
          View leaderboard
        </Button>
      </CardFooter>
    </Card>
  );
};

export default LeagueCard;
