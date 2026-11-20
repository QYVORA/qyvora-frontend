import React from 'react';
import { Card, Progress } from '@/shared/components/ui';
import CpLogo from '@/shared/components/CpLogo';
import RankInsignia from './RankInsignia';

interface RankLevelCardProps {
  rank?: string;
  tierId?: string;
  lifetimeXp?: number;
  nextRank?: string;
  progress?: number;
  pointsToNext?: number;
  cp?: number;
}

const clamp = (value: number, max = 100) => Math.max(0, Math.min(max, value));

const RankLevelCard: React.FC<RankLevelCardProps> = ({
  rank,
  tierId,
  lifetimeXp = 0,
  nextRank,
  progress = 0,
  pointsToNext = 0,
  cp = 0,
}) => {
  const safeLifetimeXp = Number.isFinite(lifetimeXp) ? Math.max(0, Math.floor(lifetimeXp)) : 0;
  const safeProgress = Number.isFinite(progress) ? clamp(Math.round(progress)) : 0;
  const safePointsToNext = Number.isFinite(pointsToNext) ? Math.max(0, Math.floor(pointsToNext)) : 0;
  const safeNextRank = typeof nextRank === 'string' ? nextRank.trim() : '';

  return (
    <Card tone="feature" className="p-[var(--app-card-pad)]">
      <div className="flex items-center gap-3">
        <RankInsignia rank={rank} tierId={tierId} size="sm" />
        <div className="min-w-0">
          <p className="text-base font-bold text-text-primary">{rank || 'Unranked'}</p>
          <p className="text-sm text-text-muted">Current rank</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-sm font-medium text-text-primary">
          <CpLogo className="h-4 w-4" />
          {cp.toLocaleString()}
          <span className="text-text-muted">CP</span>
        </div>
      </div>

      <p className="mt-3 text-[13px] tabular-nums text-text-secondary">
        {safeLifetimeXp.toLocaleString()} lifetime XP
      </p>

      {safeNextRank ? (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-text-primary">Next rank: {safeNextRank}</span>
            <span className="text-[13px] tabular-nums text-text-muted">
              {safePointsToNext > 0 ? `${safePointsToNext.toLocaleString()} XP to go` : `${safeProgress}%`}
            </span>
          </div>
          <Progress label={`Progress to ${safeNextRank}`} hideLabel value={safeProgress} size="strip" />
        </div>
      ) : (
        <p className="mt-4 text-sm text-text-muted">Top rank reached</p>
      )}
    </Card>
  );
};

export default RankLevelCard;
