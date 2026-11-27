import React from 'react';
import { Badge, Card, Progress } from '@/shared/components/ui';
import { CardHeader, CardMeta } from '@/shared/components/ui/Card';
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
      <CardHeader className="min-w-0 gap-3">
        <RankInsignia rank={rank} tierId={tierId} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold text-text-primary">{rank || 'Unranked'}</p>
          <CardMeta className="text-sm text-text-muted">Current rank</CardMeta>
        </div>
        <Badge variant="default" size="sm" icon={<CpLogo className="h-4 w-4" />} className="shrink-0 gap-1 text-sm font-medium text-text-primary">
          <span>{cp.toLocaleString()}</span>
          <span className="text-text-muted">CP</span>
        </Badge>
      </CardHeader>

      <CardMeta className="mt-3 tabular-nums text-[13px] text-text-secondary">
        {safeLifetimeXp.toLocaleString()} lifetime XP
      </CardMeta>

      {safeNextRank ? (
        <div className="mt-4 min-w-0">
          <CardHeader className="mb-2 min-w-0 justify-between gap-3">
            <span className="min-w-0 truncate text-sm font-medium text-text-primary">Next rank: {safeNextRank}</span>
            <span className="shrink-0 text-[13px] tabular-nums text-text-muted">
              {safePointsToNext > 0 ? `${safePointsToNext.toLocaleString()} XP to go` : `${safeProgress}%`}
            </span>
          </CardHeader>
          <Progress label={`Progress to ${safeNextRank}`} hideLabel value={safeProgress} size="strip" />
        </div>
      ) : (
        <p className="mt-4 text-sm text-text-muted">Top rank reached</p>
      )}
    </Card>
  );
};

export default RankLevelCard;
