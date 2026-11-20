import React from 'react';
import RankInsignia from './RankInsignia';

interface ProfileRankProps {
  rank?: string;
  tierId?: string;
  description?: string;
  showDescription?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const ProfileRank: React.FC<ProfileRankProps> = ({
  rank,
  tierId,
  description,
  showDescription = false,
  size = 'md',
  className = '',
}) => (
  <div className={`inline-flex items-center gap-2 ${className}`}>
    <RankInsignia rank={rank} tierId={tierId} size={size === 'lg' ? 'lg' : size} />
    <div className="flex flex-col">
      <span className="text-sm font-medium text-text-primary">
        {rank || ''}
      </span>
      {showDescription && description && (
        <span className="text-[12px] text-text-muted">
          {description}
        </span>
      )}
    </div>
  </div>
);

export default ProfileRank;
