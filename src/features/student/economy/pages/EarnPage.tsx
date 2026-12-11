import { Award, Target, TrendingUp } from 'lucide-react';
import { useCpWallet } from '@/features/student/economy/hooks/useCpWallet';
import { useEconomyConfig } from '@/core/hooks/useEconomyConfig';
import { useCpEarnedLeaderboard } from '@/features/student/economy/hooks/useCpEconomy';
import { usePageDataReady } from '@/shared/components/PageLoader';
import SEO from '@/shared/components/SEO';
import PageBody from '@/shared/components/layout/PageBody';
import PageHeader from '@/shared/components/ui/PageHeader';
import SectionCard from '@/shared/components/ui/SectionCard';
import StatStrip from '@/shared/components/ui/StatStrip';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import EmptyState from '@/shared/components/ui/EmptyState';
import InlineAlert from '@/shared/components/ui/InlineAlert';
import { CpAmount, CpBalanceStatus, CpEarningMeter } from '@/shared/components/domain';
import ProfileLink from '@/shared/components/profile/ProfileLink';
import { formatCpValue } from '@/shared/components/domain/CpAmount';
import { STUDENT_ROUTES } from '@/shared/config/routes';

const EarnPage = () => {
  const { balance, loading: walletLoading, refresh } = useCpWallet();
  const {
    config,
    available,
    loading: configLoading,
    error: configError,
    refresh: refreshConfig,
  } = useEconomyConfig();
  const { items: leaders, loading: leadersLoading, error: leadersError, refresh: refreshLeaders } = useCpEarnedLeaderboard('weekly');

  usePageDataReady(!walletLoading && !configLoading && !leadersLoading);

  const taskBases = Object.entries(config.taskBaseByDifficulty).sort(([a], [b]) => a.localeCompare(b));
  const labBonuses = Object.entries(config.labBonusByDifficulty).sort(([a], [b]) => a.localeCompare(b));
  const missions = Object.entries(config.missions).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="min-h-full bg-canvas">
      <SEO title="Earn CP" description="See how CyberPoints are earned and where the weekly CP leaders are." noindex />
      <PageBody spacing="sections">
        <PageHeader
          kicker="CP economy"
          title="Earn CP"
          description="CP is awarded by the server for verified learning work. Rewards, caps and streaks come from the public economy config."
          metadata={<CpAmount value={balance.balance} className="type-meta text-base" />}
          actions={<Button to={STUDENT_ROUTES.wallet} variant="secondary">Open wallet</Button>}
        />

        <StatStrip
          label="CP balance summary"
          cells={[
            { key: 'confirmed', label: 'Confirmed', value: <CpAmount value={balance.confirmed} variant="compact" /> },
            { key: 'pending', label: 'Pending', value: <CpAmount value={balance.pending} variant="compact" /> },
            { key: 'today', label: 'Earned today', value: <CpAmount value={balance.dailyEarned} variant="compact" /> },
            { key: 'streak', label: 'Streak', value: formatCpValue(balance.streak) },
          ]}
        />

        <SectionCard
          title="Balance status"
          icon={<TrendingUp className="h-5 w-5" />}
          actions={<Button type="button" size="sm" variant="ghost" onClick={() => void refresh()}>Refresh</Button>}
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <CpBalanceStatus balance={balance} />
            <CpEarningMeter balance={balance} />
          </div>
        </SectionCard>

        <SectionCard
          title="Ways to earn"
          icon={<Target className="h-5 w-5" />}
          description="Task, lab and mission rewards are read from the server."
        >
          {configError ? (
            <InlineAlert variant="warning" title="Rewards are unavailable">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>Reward rules could not be loaded. Try again.</span>
                <Button type="button" size="sm" variant="secondary" className="sm:shrink-0" onClick={() => void refreshConfig()}>
                  Retry
                </Button>
              </div>
            </InlineAlert>
          ) : !available ? (
            <InlineAlert variant="info" title="Rewards are syncing">
              Limited information is available until the server economy config loads.
            </InlineAlert>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <h3 className="type-label mb-3 text-text-primary">Task base by difficulty</h3>
                <ul className="divide-y divide-border-subtle">
                  {taskBases.map(([key, value]) => (
                    <li key={key} className="flex items-center justify-between gap-3 py-2">
                      <span className="text-sm text-text-secondary">{key}</span>
                      <CpAmount value={value} variant="compact" className="type-meta" />
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="type-label mb-3 text-text-primary">Lab bonus</h3>
                <ul className="divide-y divide-border-subtle">
                  {labBonuses.map(([key, value]) => (
                    <li key={key} className="flex items-center justify-between gap-3 py-2">
                      <span className="text-sm text-text-secondary">{key}</span>
                      <CpAmount value={value} variant="compact" className="type-meta" />
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="type-label mb-3 text-text-primary">Missions</h3>
                <ul className="divide-y divide-border-subtle">
                  {missions.map(([key, value]) => (
                    <li key={key} className="flex items-center justify-between gap-3 py-2">
                      <span className="text-sm text-text-secondary">{key}</span>
                      <CpAmount value={value} variant="compact" className="type-meta" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Top earners this week"
          icon={<Award className="h-5 w-5" />}
          description="Ranked by CP earned in the current weekly window."
          actions={<Button type="button" size="sm" variant="ghost" onClick={() => void refreshLeaders()}>Refresh</Button>}
        >
          {leadersError ? (
            <InlineAlert variant="warning" title="Leaderboard unavailable">
              Weekly CP rankings could not be loaded. Try again.
            </InlineAlert>
          ) : leaders.length === 0 ? (
            <EmptyState title="No ranked earners yet" description="CP rankings appear after verified earnings in this weekly window." />
          ) : (
            <ol className="divide-y divide-border-subtle">
              {leaders.map((entry, index) => (
                <li key={`${entry.userId}-${index}`} className="flex items-center justify-between gap-3 py-3">
                  <ProfileLink handle={entry.hackerHandle || entry.name} className="min-w-0 truncate text-sm font-medium text-text-primary hover:text-accent">
                    #{entry.rank || index + 1} @{entry.hackerHandle || entry.name}
                  </ProfileLink>
                  <CpAmount value={entry.earnedCp} variant="compact" className="type-meta" />
                </li>
              ))}
            </ol>
          )}
        </SectionCard>

        <Card className="flex flex-col gap-3 p-[var(--app-card-pad)] sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 text-sm text-text-secondary sm:flex-1">
            Core learning stays free. Spend CP only on optional unlocks and learning aids.
          </p>
          <Button to={STUDENT_ROUTES.wallet} variant="secondary" className="sm:shrink-0">
            Review wallet
          </Button>
        </Card>
      </PageBody>
    </div>
  );
};

export default EarnPage;
