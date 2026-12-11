import { Link } from 'react-router-dom';
import { IconFire, IconTarget } from '@/shared/components/icons';
import type { EngagementResponse } from '@/features/student/dashboard/data/missions';

interface CpEarnHintProps {
  engagement: EngagementResponse | null;
  loading?: boolean;
}

const hintClass =
  'flex items-center gap-3 px-4 py-3 rounded-xl bg-accent/5 border border-accent/10 text-sm font-mono text-accent hover:bg-accent/10 transition-colors';

const CpEarnHint = ({ engagement, loading }: CpEarnHintProps) => {
  if (loading || !engagement) return null;

  const {
    status: dailyStatus,
    mission,
    weeklyOperation: weekly,
    weeklyStatus,
    weeklyProgress,
  } = engagement;

  if (dailyStatus === 'not_started' && mission) {
    return (
      <Link to="/dashboard/labs" className={hintClass}>
        <IconFire size={16} className="shrink-0" />
        <span>{`Complete today's mission for +${mission.cpReward} CP`}</span>
      </Link>
    );
  }

  if (weekly && weeklyStatus !== 'completed' && (weeklyProgress ?? 0) < 1) {
    const remaining = (weekly.steps ?? [])
      .filter((s) => !s.completed)
      .reduce((sum, s) => sum + s.cpReward, 0);
    return (
      <Link to="/dashboard" className={hintClass}>
        <IconTarget size={16} className="shrink-0" />
        <span>{`Continue your weekly operation for +${remaining} CP`}</span>
      </Link>
    );
  }

  return (
    <Link to="/dashboard/labs" className={hintClass}>
      <IconFire size={16} className="shrink-0" />
      <span>{'Complete Labs to earn CP'}</span>
    </Link>
  );
};

export default CpEarnHint;
