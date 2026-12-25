import { Copy, Ban, Unlock, Trash2, Globe, Shield } from 'lucide-react';
import { IconShield } from '@/shared/components/icons';
import type { AdminUser } from '../../types/admin.types';
import { isUserBlocked } from '../../types/admin.types';
import type { SectionStatus, OverviewData } from '../../pages/AdminDashboardPage';
import type { ToastType } from '@/core/contexts/ToastContext';
import CpLogo from '@/shared/components/CpLogo';
import { Tooltip } from '@/shared/components/ui/Tooltip';
import { Badge, Button, IconButton, StatCard } from '@/shared/components/ui';
import { DataTable } from '@/shared/components/dashboard/admin';
import type { Column } from '@/shared/components/dashboard/admin';
import { ErrorState } from '@/shared/components/ui';
import { useTranslation } from './useTranslation';

interface UsersTabProps {
  users: AdminUser[];
  overview?: OverviewData | null;
  status?: SectionStatus;
  onRetry?: () => void;
  addToast: (msg: string, type: ToastType) => void;
  patchUser: (id: string, payload: Record<string, unknown>, msg: string) => Promise<void>;
  handleUserBlockToggle: (target: AdminUser) => Promise<void>;
  handleDeleteUser: (target: AdminUser) => Promise<void>;
}

const isMaskedToken = (token?: string): boolean => {
  const value = String(token ?? '').trim();
  return !value || /^•+$/.test(value);
};

const UsersTab: React.FC<UsersTabProps> = ({
  users,
  overview,
  status = 'loaded',
  onRetry,
  addToast,
  patchUser,
  handleUserBlockToggle,
  handleDeleteUser,
}) => {
  const { t } = useTranslation();

  if (status === 'error') {
    return (
      <ErrorState
        title={t('admin.users.loadErrorTitle')}
        message={t('admin.users.loadError')}
        severity="error"
      />
    );
  }

  const adminsCount = users.filter((user) => user.role === 'admin').length;

  const columns: Column<AdminUser>[] = [
    {
      key: 'name',
      header: t('admin.table.user'),
      sortable: true,
      render: (item) => (
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-text-primary group-hover:text-accent transition-colors">
            {item.hackerHandle || item.name || item.email}
          </div>
          <div className="mt-0.5 truncate font-mono text-xs text-text-muted">{item.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: t('admin.table.role'),
      render: (item) => (
        <Badge variant="default" size="sm">
          {item.role === 'admin' ? 'Admin' : 'Student'}
        </Badge>
      ),
    },
    {
      key: 'lastLoginIp',
      header: t('admin.table.lastLogin'),
      sortable: true,
      render: (item) =>
        item.lastLoginAt ? (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-text-primary">
              <Globe className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              {item.lastLoginIp || 'Not available'}
            </div>
            <div className="font-mono text-xs text-text-muted">
              {new Date(item.lastLoginAt).toLocaleString()}
            </div>
            {item.lastLoginUserAgent && (
              <Tooltip content={item.lastLoginUserAgent}>
                <div className="max-w-[140px] truncate font-mono text-xs text-text-muted">
                  {item.lastLoginUserAgent}
                </div>
              </Tooltip>
            )}
          </div>
        ) : (
          <span className="font-mono text-xs text-text-muted">{t('admin.users.notAvailable')}</span>
        ),
    },
    {
      key: 'cpPoints',
      header: t('admin.table.points'),
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-2 font-mono text-sm font-bold text-text-primary">
          <CpLogo className="h-4 w-4 opacity-80" />
          {Number(item.cpPoints || 0).toLocaleString()}
        </div>
      ),
    },
    {
      key: 'bootcampAccessRevoked',
      header: t('admin.table.bootcampAccess'),
      render: (item) => (
        <Button
          type="button"
          variant={item.bootcampAccessRevoked ? 'ghost' : 'secondary'}
          size="sm"
          onClick={() =>
            void patchUser(
              item.id,
              { bootcampAccessRevoked: !item.bootcampAccessRevoked },
              item.bootcampAccessRevoked
                ? t('admin.users.accessRestored')
                : t('admin.users.accessRevoked'),
            )
          }
        >
          {item.bootcampAccessRevoked ? t('admin.users.revoked') : t('admin.users.allowed')}
        </Button>
      ),
    },
    {
      key: 'recoveryToken',
      header: t('admin.table.recovery'),
      render: (item) => {
        const token = String(item.recoveryToken ?? '').trim();
        const masked = isMaskedToken(token);

        if (masked) {
          return (
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-text-muted">
                {token ? t('admin.users.protected') : t('admin.users.notAvailable')}
              </span>
              {item.recoveryTokenAcknowledgedAt && (
                <Tooltip content="Token acknowledged">
                  <IconShield size={16} className="text-accent" />
                </Tooltip>
              )}
            </div>
          );
        }

        return (
          <div className="flex min-w-0 items-center gap-2">
            <div className="max-w-[120px] truncate rounded-md bg-surface-raised px-2.5 py-1.5 font-mono text-xs text-accent">
              {token}
            </div>
            <IconButton
              label={t('admin.users.copyToken')}
              icon={<Copy className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                void Promise.resolve()
                  .then(() => navigator.clipboard.writeText(token))
                  .then(() => addToast(t('admin.users.tokenCopied'), 'success'))
                  .catch(() => addToast(t('admin.users.copyFailed'), 'error'));
              }}
            />
            {item.recoveryTokenAcknowledgedAt && (
              <Tooltip content="Token acknowledged">
                <IconShield size={16} className="text-accent" />
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: t('admin.table.status'),
      render: (item) =>
        isUserBlocked(item) ? (
          <Badge variant="danger" size="sm" icon={<Ban className="h-3.5 w-3.5" aria-hidden="true" />}>
            {t('admin.users.blocked')}
          </Badge>
        ) : (
          <Badge variant="success" size="sm" icon={<Unlock className="h-3.5 w-3.5" aria-hidden="true" />}>
            {t('admin.users.active')}
          </Badge>
        ),
    },
    {
      key: 'actions',
      header: t('admin.table.actions'),
      className: 'text-right',
      headerClassName: 'text-right',
      render: (item) => (
        <div className="flex items-center justify-end gap-2">
          <Tooltip content={isUserBlocked(item) ? t('admin.users.unblock') : t('admin.users.block')} side="left">
            <IconButton
              label={isUserBlocked(item) ? t('admin.users.unblock') : t('admin.users.block')}
              icon={isUserBlocked(item) ? <Unlock className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
              onClick={() => void handleUserBlockToggle(item)}
              variant="raised"
            />
          </Tooltip>
          <Tooltip content={t('admin.users.delete')} side="left">
            <IconButton
              label={t('admin.users.delete')}
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => void handleDeleteUser(item)}
              variant="raised"
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  const searchFilter = (item: AdminUser, query: string) =>
    `${item.name} ${item.hackerHandle} ${item.email} ${item.role} ${item.lastLoginIp ?? ''}`
      .toLowerCase()
      .includes(query);

  const mobileCard = (item: AdminUser) => {
    const blocked = isUserBlocked(item);
    const token = String(item.recoveryToken ?? '').trim();

    return (
      <div className="space-y-4">
        <div>
          <div className="text-lg font-bold text-text-primary">
            {item.hackerHandle || item.name || item.email}
          </div>
          <div className="mt-0.5 break-all font-mono text-xs text-text-muted">{item.email}</div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant="default" size="sm">
              {item.role === 'admin' ? 'Admin' : 'Student'}
            </Badge>
            <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-text-secondary">
              <CpLogo className="h-4 w-4" />
              {Number(item.cpPoints || 0).toLocaleString()}
            </span>
            {blocked && (
              <Badge variant="danger" size="sm" icon={<Ban className="h-3.5 w-3.5" aria-hidden="true" />}>
                {t('admin.users.blocked')}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 font-mono text-xs text-text-muted">
          <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
          <span>
            {item.lastLoginAt
              ? `${item.lastLoginIp || 'Not available'} · ${new Date(item.lastLoginAt).toLocaleString()}`
              : t('admin.users.notAvailable')}
          </span>
        </div>

        {!isMaskedToken(token) ? (
          <div className="flex items-center gap-2 rounded-md bg-surface-raised px-3 py-2">
            <Shield size={16} className="shrink-0 text-accent" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate font-mono text-xs text-accent">{token}</span>
            <IconButton
              label={t('admin.users.copyToken')}
              icon={<Copy className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                void Promise.resolve()
                  .then(() => navigator.clipboard.writeText(token))
                  .then(() => addToast(t('admin.users.tokenCopied'), 'success'))
                  .catch(() => addToast(t('admin.users.copyFailed'), 'error'));
              }}
            />
          </div>
        ) : item.recoveryToken ? (
          <div className="flex items-center gap-2 font-mono text-xs text-text-muted">
            <IconShield size={16} className="shrink-0 text-accent" aria-hidden="true" />
            <span>{t('admin.users.protected')}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button
            type="button"
            variant={item.bootcampAccessRevoked ? 'ghost' : 'secondary'}
            size="sm"
            className="w-full"
            onClick={() =>
              void patchUser(
                item.id,
                { bootcampAccessRevoked: !item.bootcampAccessRevoked },
                item.bootcampAccessRevoked
                  ? t('admin.users.accessRestored')
                  : t('admin.users.accessRevoked'),
              )
            }
          >
            {item.bootcampAccessRevoked ? t('admin.users.revoked') : t('admin.users.allowed')}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => void handleUserBlockToggle(item)}
          >
            {blocked ? t('admin.users.unblock') : t('admin.users.block')}
          </Button>
          <Button
            type="button"
            variant="danger-outline"
            size="sm"
            className="w-full sm:col-span-3"
            onClick={() => void handleDeleteUser(item)}
          >
            {t('admin.users.delete')}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<IconShield size={20} aria-hidden="true" />}
          label={t('admin.users.totalUsers')}
          value={Number(overview?.users.total || 0)}
        />
        <StatCard
          icon={<IconShield size={20} className="text-accent" aria-hidden="true" />}
          label={t('admin.users.active24h')}
          value={Number(overview?.users.active24h || 0)}
          accent
        />
        <StatCard
          icon={<IconShield size={20} aria-hidden="true" />}
          label={t('admin.users.admins')}
          value={adminsCount}
        />
      </div>

      <DataTable
        data={users}
        columns={columns}
        keyExtractor={(user) => user.id}
        searchable
        searchPlaceholder={t('admin.users.searchPlaceholder')}
        searchFilter={searchFilter}
        mobileCard={mobileCard}
        emptyTitle={t('admin.users.empty')}
      />
    </div>
  );
};

export default UsersTab;