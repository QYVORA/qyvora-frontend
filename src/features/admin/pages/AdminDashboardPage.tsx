import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import { Button, PageHeader } from '@/shared/components/ui';
import PageBody from '@/shared/components/layout/PageBody';
import { usePageDataReady } from '@/shared/components/PageLoader';

import CpAnalytics from '../components/cp-analytics/CpAnalytics';
import BootcampAccessPanel from '../components/dashboard/BootcampAccessPanel';
import InstructorTab from '../components/dashboard/InstructorTab';
import UsersTab from '../components/dashboard/UsersTab';
import ZeroDayMarketTab from '../components/dashboard/ZeroDayMarketTab';
import SecurityTab from '../components/dashboard/SecurityTab';
import OverviewTab from '../components/dashboard/OverviewTab';
import InboxTab from '../components/dashboard/InboxTab';
import BroadcastTab from '../components/dashboard/BroadcastTab';
import AuditLogTab from '../components/dashboard/AuditLogTab';
import IncidentsTab from '../components/dashboard/IncidentsTab';
import QoseTab from '../components/dashboard/QoseTab';
import TemplatesPage from './certificates/TemplatesPage';
import ADMIN_PATH from '@/shared/utils/adminPath';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import { ConfirmDialog } from '@/shared/components/ui/Dialog';
import { SyncIndicator } from '@/shared/components/dashboard/admin';
import {
  type AdminOverviewResponse,
  type AdminSecurityEventsResponse,
  type AdminSecuritySummary,
} from '@/core/services/responseSchemas';
import {
  type AdminTab, type AdminUser, type CPProduct,
  type SecurityEventItem,
  isUserBlocked,
} from '../types/admin.types';
import {
  type AdminTranslationKey,
  useTranslation,
} from '../components/dashboard/useTranslation';

export type SectionStatus = 'loading' | 'loaded' | 'error';

export type OverviewData = AdminOverviewResponse;

type SectionKey = 'overview' | 'users' | 'cp' | 'securitySummary' | 'securityEvents';

interface ProductForm {
  id?: string;
  title: string;
  description: string;
  cpPrice: number | string;
  type: string;
  sortOrder: number | string;
  isActive: boolean;
  isFree: boolean;
}

const INITIAL_STATUSES: Record<SectionKey, SectionStatus> = {
  overview: 'loading',
  users: 'loading',
  cp: 'loading',
  securitySummary: 'loading',
  securityEvents: 'loading',
};

const TAB_LABEL_KEYS: Record<AdminTab, AdminTranslationKey> = {
  overview: 'admin.tabs.overview',
  users: 'admin.tabs.users',
  bootcamps: 'admin.tabs.bootcamps',
  instructor: 'admin.tabs.instructor',
  zero_day: 'admin.tabs.zero_day',
  cp: 'admin.tabs.cp',
  inbox: 'admin.tabs.inbox',
  broadcast: 'admin.tabs.broadcast',
  audit: 'admin.tabs.audit',
  security: 'admin.tabs.security',
  incidents: 'admin.tabs.incidents',
  certificates: 'admin.tabs.certificates',
  qose: 'admin.tabs.qose',
};

const isAdminTab = (value: string | null): value is AdminTab =>
  value !== null && value in TAB_LABEL_KEYS;

const errorMessage = (error: unknown, fallback: string): string => {
  if (typeof error !== 'object' || error === null || !('response' in error)) return fallback;
  const response = (error as { response?: { data?: { error?: unknown } } }).response;
  const message = response?.data?.error;
  return typeof message === 'string' && message.trim() ? message : fallback;
};

const buildOverviewData = (payload: AdminOverviewResponse): OverviewData => ({
  ...payload,
  users: {
    ...payload.users,
    byRole: { ...payload.users.byRole },
  },
  recentSignups: payload.recentSignups.slice(0, 5).map((signup) => ({ ...signup })),
  systemHealth: {
    ...payload.systemHealth,
    bootcamp: payload.systemHealth.bootcamp ? { ...payload.systemHealth.bootcamp } : null,
  },
});

const AdminDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const tabParam = new URLSearchParams(location.search).get('tab');
  const activeTab: AdminTab = isAdminTab(tabParam) ? tabParam : 'overview';
  const setActiveTab = (tab: AdminTab) => navigate(`${ADMIN_PATH}/dashboard?tab=${tab}`, { replace: true });

  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncError, setSyncError] = useState('');
  const [statuses, setStatuses] = useState(INITIAL_STATUSES);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [products, setProducts] = useState<CPProduct[]>([]);
  const [securitySummary, setSecuritySummary] = useState<AdminSecuritySummary | null>(null);
  const [securityEvents, setSecurityEvents] = useState<SecurityEventItem[]>([]);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<AdminUser | null>(null);
  const [confirmDeleteProduct, setConfirmDeleteProduct] = useState<string | null>(null);

  usePageDataReady(!loading);

  const loadAll = async () => {
    setLoading(true);
    setSyncError('');
    setStatuses(INITIAL_STATUSES);

    const [ovRes, usersRes, productsRes, summaryRes, eventsRes] = await Promise.allSettled([
      request.get<AdminOverviewResponse>('/admin/overview'),
      request.get('/admin/users'),
      request.get<{ items?: CPProduct[] }>('/admin/cp-products'),
      request.get<AdminSecuritySummary>('/admin/security/summary'),
      request.get<AdminSecurityEventsResponse>('/admin/security/events?limit=50'),
    ]);

    const outcomes: Record<SectionKey, SectionStatus> = {
      overview: ovRes.status === 'fulfilled' ? 'loaded' : 'error',
      users: usersRes.status === 'fulfilled' ? 'loaded' : 'error',
      cp: productsRes.status === 'fulfilled' ? 'loaded' : 'error',
      securitySummary: summaryRes.status === 'fulfilled' ? 'loaded' : 'error',
      securityEvents: eventsRes.status === 'fulfilled' ? 'loaded' : 'error',
    };
    setStatuses(outcomes);

    if (ovRes.status === 'fulfilled') setOverview(buildOverviewData(ovRes.value.data));

    if (usersRes.status === 'fulfilled') {
      setUsers(Array.isArray(usersRes.value.data) ? (usersRes.value.data as AdminUser[]) : []);
    }

    if (productsRes.status === 'fulfilled') {
      setProducts(Array.isArray(productsRes.value.data.items) ? productsRes.value.data.items : []);
    }

    if (summaryRes.status === 'fulfilled') setSecuritySummary(summaryRes.value.data);

    if (eventsRes.status === 'fulfilled') {
      setSecurityEvents(eventsRes.value.data.items.map((item) => ({
        id: item.id,
        createdAt: item.createdAt,
        eventType: item.eventType,
        action: item.action,
        path: item.path,
        statusCode: item.statusCode,
        ipAddress: item.ipAddress,
        requestId: item.requestId,
      })));
    }

    if (Object.values(outcomes).some((status) => status === 'error')) setSyncError(t('admin.syncError'));
    setLastSync(new Date().toLocaleTimeString());
    setLoading(false);
  };

  useEffect(() => { void loadAll(); }, []);

  const patchUser = async (id: string, payload: Record<string, unknown>, msg: string) => {
    try {
      await request.patch(`/admin/users/${encodeURIComponent(id)}`, payload);
      addToast(msg, 'success');
      await loadAll();
    } catch (error) {
      addToast(errorMessage(error, t('admin.updateFailed')), 'error');
    }
  };

  const handleUserBlockToggle = async (target: AdminUser) => {
    const wasBlocked = isUserBlocked(target);
    try {
      const res = await request.patch<{ audited?: boolean }>(`/admin/users/${encodeURIComponent(target.id)}/block`, { blocked: !wasBlocked });
      if (res.data.audited === false) {
        addToast(t('admin.audit.unauditedWarning'), 'warning');
      } else {
        addToast(wasBlocked ? t('admin.users.unblocked') : t('admin.users.blockedToast'), 'success');
      }
      await loadAll();
    } catch (error) {
      addToast(errorMessage(error, t('admin.users.blockFailed')), 'error');
      await loadAll();
    }
  };

  const handleDeleteUserConfirmed = async (target: AdminUser) => {
    try {
      await request.delete(`/admin/users/${encodeURIComponent(target.id)}`);
      addToast(t('admin.users.deletedToast'), 'success');
      await loadAll();
    } catch (error) {
      addToast(errorMessage(error, t('admin.users.deleteFailed')), 'error');
    }
  };

  const saveProduct = async (form: ProductForm, coverFile: File | null, productFile: File | null) => {
    try {
      let coverUrl = '';
      if (coverFile) {
        const fd = new FormData(); fd.append('file', coverFile);
        const res = await request.post<{ relativeUrl?: string; url?: string }>('/admin/uploads/cp-product-images', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        coverUrl = String(res.data.relativeUrl || res.data.url || '');
      }

      let fileMeta: { fileId: string; fileName: string; fileSize: number; fileMime: string } | null = null;
      if (productFile) {
        const fd = new FormData(); fd.append('file', productFile);
        const res = await request.post<{ fileId?: string; originalName?: string; size?: number; mime?: string }>('/admin/uploads/cp-products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        fileMeta = {
          fileId: String(res.data.fileId || ''),
          fileName: String(res.data.originalName || ''),
          fileSize: Number(res.data.size || 0),
          fileMime: String(res.data.mime || ''),
        };
      }

      if (!form.id && !fileMeta) { addToast(t('admin.market.pdfRequired'), 'error'); return; }

      const payload: Record<string, unknown> = {
        title: form.title,
        description: form.description,
        cpPrice: form.isFree ? 0 : Number(form.cpPrice || 0),
        type: form.type,
        sortOrder: Number(form.sortOrder || 0),
        isActive: form.isActive,
        isFree: form.isFree,
      };
      if (coverUrl) payload.coverUrl = coverUrl;
      if (fileMeta) Object.assign(payload, fileMeta);

      if (form.id) {
        await request.patch(`/admin/cp-products/${encodeURIComponent(form.id)}`, payload);
        addToast(t('admin.market.productUpdated'), 'success');
      } else {
        await request.post('/admin/cp-products', payload);
        addToast(t('admin.market.productCreated'), 'success');
      }
      await loadAll();
    } catch (error) {
      addToast(errorMessage(error, t('admin.market.saveFailed')), 'error');
    }
  };

  const deleteProduct = async (id: string) => {
    setConfirmDeleteProduct(id);
  };

  const handleDeleteProductConfirmed = async () => {
    if (!confirmDeleteProduct) return;
    try {
      await request.delete(`/admin/cp-products/${encodeURIComponent(confirmDeleteProduct)}`);
      addToast(t('admin.market.productDeleted'), 'success');
      await loadAll();
    } catch (error) {
      addToast(errorMessage(error, t('admin.market.deleteFailed')), 'error');
    } finally {
      setConfirmDeleteProduct(null);
    }
  };

  const activeLabel = t(TAB_LABEL_KEYS[activeTab]);

  if (loading) return null;

  return (
    <>
      <SEO title={t('admin.seo.title')} description={t('admin.seo.description')} noindex />
      <div className="bg-canvas text-text-primary">
        <PageBody spacing="sections">
          <PageHeader
            kicker={`${t('admin.kicker.admin')} · ${t('admin.kicker.console')}`}
            title={activeLabel}
            description={t('admin.managing', { section: activeLabel.toLowerCase() })}
            actions={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void loadAll()}
                icon={<RefreshCw className="w-4 h-4" />}
              >
                {t('admin.refresh')}
              </Button>
            }
          />

          <div>
            {activeTab === 'overview' && (
              <OverviewTab
                data={overview}
                status={statuses.overview}
                onRetry={() => void loadAll()}
                onNavigateTab={setActiveTab}
                securitySummary={securitySummary}
                summaryStatus={statuses.securitySummary}
                securityEvents={securityEvents}
                eventsStatus={statuses.securityEvents}
              />
            )}

            {activeTab === 'users' && (
              <UsersTab
                users={users}
                overview={overview}
                status={statuses.users}
                onRetry={() => void loadAll()}
                addToast={addToast}
                patchUser={patchUser}
                handleUserBlockToggle={handleUserBlockToggle}
                handleDeleteUser={(target) => { setConfirmDeleteUser(target); return Promise.resolve(); }}
              />
            )}

            {activeTab === 'bootcamps' && <BootcampAccessPanel addToast={addToast} />}

            {activeTab === 'qose' && <QoseTab />}

            {activeTab === 'instructor' && <InstructorTab />}

            {activeTab === 'zero_day' && (
              <ZeroDayMarketTab
                products={products}
                status={statuses.cp}
                onRetry={() => void loadAll()}
                saveProduct={saveProduct}
                deleteProduct={deleteProduct}
              />
            )}

            {activeTab === 'cp' && <CpAnalytics users={users} addToast={addToast} />}

            {activeTab === 'inbox' && <InboxTab />}

            {activeTab === 'broadcast' && <BroadcastTab />}

            {activeTab === 'audit' && <AuditLogTab />}

            {activeTab === 'incidents' && <IncidentsTab />}

            {activeTab === 'certificates' && <TemplatesPage />}

            {activeTab === 'security' && (
              <SecurityTab
                securitySummary={securitySummary}
                securityEvents={securityEvents}
                summaryStatus={statuses.securitySummary}
                eventsStatus={statuses.securityEvents}
                onRetry={() => void loadAll()}
              />
            )}
          </div>

          <div className="mt-6">
            <SyncIndicator lastSync={lastSync} error={syncError} onRetry={() => void loadAll()} />
          </div>
        </PageBody>
      </div>

      <ConfirmDialog
        open={confirmDeleteUser !== null}
        onOpenChange={(open) => { if (!open) setConfirmDeleteUser(null); }}
        title={t('admin.confirm.deleteUserTitle')}
        description={t('admin.confirm.deleteUserDescription')}
        confirmLabel={t('admin.confirm.terminate')}
        cancelLabel={t('admin.confirm.abort')}
        destructive
        onConfirm={() => { if (confirmDeleteUser) void handleDeleteUserConfirmed(confirmDeleteUser); }}
      />

      <ConfirmDialog
        open={confirmDeleteProduct !== null}
        onOpenChange={(open) => { if (!open) setConfirmDeleteProduct(null); }}
        title={t('admin.confirm.deleteProductTitle')}
        description={t('admin.confirm.deleteProductDescription')}
        confirmLabel={t('admin.confirm.delete')}
        cancelLabel={t('admin.confirm.cancel')}
        destructive
        onConfirm={handleDeleteProductConfirmed}
      />
    </>
  );
};

export default AdminDashboardPage;
