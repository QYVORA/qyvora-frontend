import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trophy } from 'lucide-react';
import { Card } from '@/shared/components/ui';
import Button from '@/shared/components/ui/Button';
import { Identicon } from '@/shared/components';
import type { LeaderboardEntry } from '@/shared/components/leaderboard';
import ProfileLink from '@/shared/components/profile/ProfileLink';
import { normalizePublicHandle, publicProfileHref } from '@/shared/config/publicProfile';
import { useCpEarnedLeaderboard } from '@/features/student/economy/hooks/useCpEconomy';

interface TopOperatorsCardProps {
  currentUserId?: string;
}

/**
 * TopOperatorsCard — weekly standings from the public leaderboard.
 *
 * This complements CommunityCard's activity feed and follow controls with
 * real operator rankings and links to their public profiles.
 */
const TopOperatorsCard = ({ currentUserId }: TopOperatorsCardProps) => {
  const { items, loading, error } = useCpEarnedLeaderboard('weekly');
  const entries = useMemo<LeaderboardEntry[]>(
    () => items.slice(0, 5).map((entry) => ({
      rank: entry.rank,
      userId: entry.userId,
      name: entry.name,
      hackerHandle: entry.hackerHandle,
      organization: entry.organization ?? '',
      cp: entry.cp,
      rankLabel: entry.rankLabel ?? '',
      roomsCompleted: entry.roomsCompleted,
      streakDays: entry.streakDays,
      bootcampStatus: entry.bootcampStatus ?? undefined,
    })),
    [items],
  );

  if (loading) return null;

  return (
    <Card as="section" className="flex flex-col p-4 sm:p-5 md:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center text-accent">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="type-h2 text-text-primary">Top operators</h2>
            <p className="type-meta mt-0.5">This week</p>
          </div>
        </div>
        <Button to="/dashboard/competitive" variant="ghost" size="sm" className="shrink-0">
          Board
        </Button>
      </div>

      {error && (
        <p className="type-body-sm text-text-secondary">
          Community activity is unavailable right now. Open the leaderboard to try again.
        </p>
      )}

      {!error && (entries).length === 0 && (
        <p className="type-body-sm text-text-secondary">
          No operators are ranked this week yet. Complete a Lab to appear on the board.
        </p>
      )}

      {!error && (entries).length > 0 && (
        <ul>
          {(entries).map((entry, index) => {
            const rawHandle = entry.hackerHandle || entry.name;
            const href = publicProfileHref(rawHandle);
            const displayName = href ? `@${normalizePublicHandle(rawHandle)}` : rawHandle || 'Operator';
            const isYou = currentUserId && entry.userId === currentUserId;
            const rank = Number.isFinite(entry.rank) && entry.rank > 0 ? entry.rank : index + 1;
            const rankLabel = String(entry.progression?.rank || '') || entry.rankLabel || 'Operator';
            return (
              <li key={entry.userId || `${rank}-${displayName}`} className="border-t border-border-subtle py-2.5 first:border-t-0">
                <ProfileLink
                  handle={rawHandle}
                  className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-accent bg-black [&_svg]:h-full [&_svg]:w-full">
                    <Identicon value={displayName} size={36} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="min-w-0 truncate text-sm font-medium text-text-primary">{displayName}</span>
                      {isYou && (
                        <span className="shrink-0 rounded-md bg-accent px-1.5 py-0.5 text-[12px] font-medium text-on-accent">
                          You
                        </span>
                      )}
                    </span>
                    <span className="type-meta block truncate">
                      {rankLabel} · {Number(entry.cp || 0).toLocaleString()} CP
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-text-muted">#{rank}</span>
                </ProfileLink>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        to="/dashboard/competitive"
        className="mt-4 inline-flex min-h-[44px] items-center gap-1 border-t border-border-subtle pt-3 text-sm font-medium text-accent hover:underline"
      >
        View the full leaderboard <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </Link>
    </Card>
  );
};

export default TopOperatorsCard;
