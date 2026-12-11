import { Activity, Ban, Database, Link2, Server, ShieldAlert, UserPlus, Users } from 'lucide-react';
import { Badge, Button, EmptyState, ErrorState, Progress, RuleHeading, SectionCard, StatStrip } from '@/shared/components/ui';
import type { StatStripCell } from '@/shared/components/ui';
import { DataTable } from '@/shared/components/dashboard/admin';
import type { Column } from '@/shared/components/dashboard/admin';
import TwoColumn from '@/shared/components/layout/TwoColumn';
import type { AdminSecuritySummary } from '@/core/services/responseSchemas';
import type { AdminTab, SecurityEventItem } from '../../types/admin.types';
import type { OverviewData, SectionStatus } from '../../pages/AdminDashboardPage';
import {
  type AdminTranslationKey,
  useTranslation,
} from './useTranslation';

interface OverviewTabProps {
  data: OverviewData | null;
  status: SectionStatus;
  onRetry: () => void;
  onNavigateTab: (tab: AdminTab) => void;
  securitySummary?: AdminSecuritySummary | null;
  summaryStatus?: SectionStatus;
  securityEvents?: SecurityEventItem[];
  eventsStatus?: SectionStatus;
}

type HealthTone = 'ok' | 'attention' | 'neutral';
type HealthRow = { key: string; label: string; value: string; tone: HealthTone };

const CHAIN_LABEL_KEYS: Record<OverviewData['chainReachable'], AdminTranslationKey> = {
  reachable: 'admin.chain.reachable',
  unreachable: 'admin.chain.unreachable',
  not_configured: 'admin.chain.not_configured',
};

const formatDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
};

const formatDateTime = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleString();
};

const OverviewTab = ({
  data,
  status,
  onRetry,
  onNavigateTab,
  securitySummary,
  summaryStatus = 'loaded',
  securityEvents = [],
  eventsStatus = 'loaded',
}: OverviewTabProps) => {
  const { t } = useTranslation();

  if (status === 'error') {
    return (
      <div className="space-y-4">
        <ErrorState
          title={t('admin.overview.unavailableTitle')}
          message={t('admin.overview.unavailable')}
          severity="error"
        />
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t('admin.common.retry')}
        </Button>
      </div>
    );
  }

  if (status === 'loading' || !data) return null;

  const health = data.systemHealth;
  const bootcamp = health.bootcamp;
  const chainLabel = t(CHAIN_LABEL_KEYS[data.chainReachable]);
  const chainVariant: 'accent' | 'danger' | 'default' =
    data.chainReachable === 'reachable'
      ? 'accent'
      : data.chainReachable === 'unreachable'
        ? 'danger'
        : 'default';

  const primaryStats: StatStripCell[] = [
    { key: 'users', label: t('admin.overview.totalUsers'), value: data.users.total, icon: <Users />, accent: true },
    { key: 'active', label: t('admin.overview.active24h'), value: data.users.active24h, icon: <Activity /> },
    { key: 'week', label: t('admin.overview.newThisWeek'), value: data.newSignupsWeek, icon: <UserPlus /> },
    { key: 'cp', label: t('admin.overview.totalCpMinted'), value: data.totalCpMinted.toLocaleString(), icon: <Activity /> },
    {
      key: 'enrollment',
      label: t('admin.overview.bootcampEnrollment'),
      value: `${Math.round(data.bootcampEnrollmentRate * 100)}%`,
      icon: <Users />,
      accent: true,
    },
  ];

  const roles = Object.entries(data.users.byRole)
    .filter(([, count]) => count > 0)
    .sort(([, left], [, right]) => right - left);

  const healthRows: HealthRow[] = [
    {
      key: 'database',
      label: t('admin.overview.databaseStatus'),
      value: health.mongodb ? t('admin.overview.connected') : t('admin.overview.degraded'),
      tone: health.mongodb ? 'ok' : 'attention',
    },
    {
      key: 'chain',
      label: t('admin.overview.chainStatus'),
      value: chainLabel,
      tone: data.chainReachable === 'reachable' ? 'ok' : data.chainReachable === 'unreachable' ? 'attention' : 'neutral',
    },
    {
      key: 'incidents',
      label: t('admin.overview.openIncidents'),
      value: `${health.incidentsOpen}${health.incidentsCriticalOpen > 0 ? ` · ${t('admin.overview.critical', { count: health.incidentsCriticalOpen })}` : ''}`,
      tone: health.incidentsOpen > 0 ? 'attention' : 'ok',
    },
    {
      key: 'blocked',
      label: t('admin.overview.blockedAccounts'),
      value: String(health.blockedAccounts),
      tone: health.blockedAccounts > 0 ? 'attention' : 'neutral',
    },
    {
      key: 'auth',
      label: t('admin.overview.authFailures24h'),
      value: String(health.authFailures24h),
      tone: health.authFailures24h > 0 ? 'attention' : 'ok',
    },
    {
      key: 'server',
      label: t('admin.overview.serverErrors24h'),
      value: String(health.serverErrors24h),
      tone: health.serverErrors24h > 0 ? 'attention' : 'ok',
    },
  ];

  const topPaths = (securitySummary?.topPaths ?? []).slice(0, 3);
  const latestEvents = securityEvents.slice(0, 3);

  const signupColumns: Column<OverviewData['recentSignups'][number]>[] = [
    {
      key: 'name',
      header: t('admin.table.name'),
      render: (signup) => (
        <div className="min-w-0">
          <div className="truncate text-sm text-text-primary">{signup.name || t('admin.common.unknown')}</div>
          <div className="truncate type-meta text-text-muted">{signup.email}</div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: t('admin.table.date'),
      className: 'text-right',
      render: (signup) => <span className="type-meta text-text-muted tabular-nums">{formatDate(signup.createdAt)}</span>,
    },
  ];

  const signupMobileCard = (signup: OverviewData['recentSignups'][number]) => (
    <div className="rounded-2xl border border-border-subtle bg-surface p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-sm text-text-primary">{signup.name || t('admin.common.unknown')}</div>
          <div className="truncate type-meta text-text-muted">{signup.email}</div>
        </div>
        <span className="shrink-0 type-meta text-text-muted tabular-nums">{formatDate(signup.createdAt)}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <RuleHeading
          action={<Badge pill variant={chainVariant}>{chainLabel}</Badge>}
        >
          {t('admin.sections.platform')}
        </RuleHeading>
        <p className="type-body-sm text-text-muted">{t('admin.overview.platformDescription')}</p>
        <StatStrip cells={primaryStats} label={t('admin.sections.platform')} />
      </section>

      <TwoColumn split="dash">
        <div className="min-w-0 space-y-6">
          <SectionCard
            title={t('admin.sections.recentSignups')}
            icon={<UserPlus />}
            actions={
              <Button variant="ghost" size="sm" onClick={() => onNavigateTab('users')}>
                {t('admin.common.viewAll')}
              </Button>
            }
          >
            <DataTable
              data={data.recentSignups}
              columns={signupColumns}
              keyExtractor={(signup) => signup.id || signup.email}
              mobileCard={signupMobileCard}
              emptyTitle={t('admin.overview.noRecentSignups')}
              pageSize={5}
              minWidth="min-w-[400px]"
            />
          </SectionCard>

          <SectionCard title={t('admin.sections.roles')} icon={<Users />}>
            {roles.length === 0 ? (
              <EmptyState icon={<Users className="h-5 w-5" />} title={t('admin.overview.noRoleData')} />
            ) : (
              <div className="space-y-4">
                {roles.map(([role, count]) => (
                  <Progress
                    key={role}
                    label={role}
                    value={count}
                    max={data.users.total}
                    showValue
                    size="strip"
                  />
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        <div className="min-w-0 space-y-6">
          <SectionCard title={t('admin.sections.health')} icon={<Activity />}>
            <dl className="space-y-3">
              {healthRows.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-3 border-b border-border-subtle pb-3 last:border-0 last:pb-0">
                  <dt className="type-label text-text-secondary">{row.label}</dt>
                  <dd>
                    <Badge
                      pill
                      variant={row.tone === 'ok' ? 'accent' : row.tone === 'attention' ? 'danger' : 'default'}
                    >
                      {row.value}
                    </Badge>
                  </dd>
                </div>
              ))}
            </dl>
          </SectionCard>

          <SectionCard title={t('admin.sections.bootcamp')} icon={<Users />}>
            {bootcamp ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="type-label text-text-secondary">{t('admin.overview.currentModule')}</span>
                  <Badge variant="accent">
                    {bootcamp.currentModuleId == null
                      ? t('admin.common.notAvailable')
                      : t('admin.overview.moduleValue', { id: String(bootcamp.currentModuleId) })}
                  </Badge>
                </div>
                <Progress
                  label={t('admin.overview.bootcampEnrolled')}
                  value={bootcamp.enrolled}
                  max={data.users.total}
                  showValue
                  size="strip"
                />
                <Progress
                  label={t('admin.overview.bootcampActive')}
                  value={bootcamp.active}
                  max={Math.max(bootcamp.enrolled, 1)}
                  showValue
                  size="strip"
                />
                <Progress
                  label={t('admin.overview.bootcampEngagement')}
                  value={bootcamp.engagementCurrentModule}
                  max={Math.max(bootcamp.active, 1)}
                  showValue
                  size="strip"
                />
              </div>
            ) : (
              <EmptyState icon={<Users className="h-5 w-5" />} title={t('admin.overview.noBootcampData')} />
            )}
          </SectionCard>

          <SectionCard
            title={t('admin.sections.security')}
            icon={<ShieldAlert />}
            actions={
              <Button variant="ghost" size="sm" onClick={() => onNavigateTab('security')}>
                {t('admin.common.viewAll')}
              </Button>
            }
          >
            <div className="space-y-5">
              {summaryStatus === 'error' ? (
                <ErrorState message={t('admin.overview.securityUnavailable')} severity="error" />
              ) : securitySummary ? (
                <StatStrip
                  cells={[
                    { key: 'events', label: t('admin.overview.events24h'), value: securitySummary.events24h, icon: <Activity /> },
                    { key: 'ips', label: t('admin.overview.uniqueIps24h'), value: securitySummary.uniqueIps24h, icon: <Server /> },
                    { key: 'auth', label: t('admin.overview.authFailures24h'), value: securitySummary.authFailures24h, icon: <Ban /> },
                  ]}
                  label={t('admin.sections.security')}
                />
              ) : (
                <EmptyState icon={<ShieldAlert className="h-5 w-5" />} title={t('admin.overview.securityUnavailable')} />
              )}

              <div className="space-y-2">
                <p className="type-label text-text-secondary">{t('admin.overview.topPaths')}</p>
                {topPaths.length === 0 ? (
                  <EmptyState icon={<Server className="h-5 w-5" />} title={t('admin.overview.noTopPaths')} />
                ) : (
                  topPaths.map((entry) => (
                    <div key={entry.path} className="flex items-center justify-between gap-3">
                      <span className="truncate type-meta text-text-primary">{entry.path}</span>
                      <span className="shrink-0 type-meta text-text-muted tabular-nums">{entry.count}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <p className="type-label text-text-secondary">{t('admin.overview.latestEvents')}</p>
                {eventsStatus === 'error' ? (
                  <ErrorState message={t('admin.overview.eventsUnavailable')} severity="error" />
                ) : latestEvents.length === 0 ? (
                  <EmptyState icon={<ShieldAlert className="h-5 w-5" />} title={t('admin.overview.noLatestEvents')} />
                ) : (
                  latestEvents.map((event) => (
                    <div key={event.id} className="rounded-md border border-border-subtle bg-surface-raised px-3 py-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm text-text-primary">{event.action || t('admin.common.unknown')}</span>
                        <span className="shrink-0 type-meta text-text-muted tabular-nums">{formatDateTime(event.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-2 type-meta text-text-muted">
                        <Link2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{event.eventType}{event.path ? ` · ${event.path}` : ''}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </SectionCard>
        </div>
      </TwoColumn>
    </div>
  );
};

export default OverviewTab;
