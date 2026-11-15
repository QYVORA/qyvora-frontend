import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import { Button, PageHeader } from '@/shared/components/ui';
import PageBody from '@/shared/components/layout/PageBody';

import CpAnalytics from '../components/CpAnalytics';
import BootcampAccessPanel from '../components/BootcampAccessPanel';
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
import { useAuth } from '@/core/contexts/AuthContext';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import { ConfirmDialog } from '@/shared/components/ui/Dialog';
import { SyncIndicator } from '@/shared/components/dashboard';
import {
  type AdminTab, type AdminUser, type CPProduct,
  type SecurityEventItem,
  isUserBlocked,
} from '../types/admin.types';

export type SectionStatus = 'loading' | 'loaded' | 'error';

export interface OverviewData {
  users: { total: number; active24h: number; byRole: Record<string, number> };
  recentSignups: Array<{ id: string; name: string; email: string; createdAt: string }>;
  newSignupsWeek: number;
  totalCpMinted: number;
  bootcampEnrollmentRate: number;
  chainReachable: boolean | string;
  systemHealth?: {
    mongodb: boolean;
    blockedAccounts: number;
    incidentsOpen: number;
    incidentsCriticalOpen: number;
    authFailures24h: number;
    serverErrors24h: number;
    bootcamp?: { enrolled: number; active: number; engagementCurrentModule: number; currentModuleId: number | null };
  };
}

const INITIAL_STATUSES: Record<'overview' | 'users' | 'cp' | 'securitySummary' | 'securityEvents', SectionStatus> = {
  overview: 'loading',
  users: 'loading',
  cp: 'loading',
  securitySummary: 'loading',
  securityEvents: 'loading',
};

// ── Main component ────────────────────────────────────────────────────────────
const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Tab is driven by ?tab= URL param so topbar links work
  const activeTab = (new URLSearchParams(location.search).get('tab') as AdminTab) || 'overview';
  const setActiveTab = (tab: AdminTab) => navigate(`${ADMIN_PATH}/dashboard?tab=${tab}`, { replace: true });

  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncError, setSyncError] = useState('');
  const [statuses, setStatuses] = useState(INITIAL_STATUSES);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [products, setProducts] = useState<CPProduct[]>([]);
  const [securitySummary, setSecuritySummary] = useState<Record<string, unknown> | null>(null);
  const [securityEvents, setSecurityEvents] = useState<SecurityEventItem[]>([]);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<AdminUser | null>(null);
  const [confirmDeleteProduct, setConfirmDeleteProduct] = useState<string | null>(null);

  const loadAll = async () => {
    setLoading(true);
    setSyncError('');
    setStatuses(INITIAL_STATUSES);

    // Each section tracks its own outcome — a failed request renders an
    // explicit "data unavailable" state instead of silently becoming empty.
    const [ovRes, usersRes, productsRes, summaryRes, eventsRes] = await Promise.allSettled([
      request.get('/admin/overview'),
      request.get('/admin/users'),
      request.get<{ items?: CPProduct[] }>('/admin/cp-products'),
      request.get('/admin/security/summary'),
      request.get<{ items?: SecurityEventItem[] }>('/admin/security/events?limit=50'),
    ]);

    const outcomes: Record<string, SectionStatus> = {
      overview: ovRes.status === 'fulfilled' ? 'loaded' : 'error',
      users: usersRes.status === 'fulfilled' ? 'loaded' : 'error',
      cp: productsRes.status === 'fulfilled' ? 'loaded' : 'error',
      securitySummary: summaryRes.status === 'fulfilled' ? 'loaded' : 'error',
      securityEvents: eventsRes.status === 'fulfilled' ? 'loaded' : 'error',
    };
    setStatuses(outcomes as typeof INITIAL_STATUSES);

    if (ovRes.status === 'fulfilled') {
      const ov: any = ovRes.value?.data || {};
      const signups: any[] = Array.isArray(ov.recentSignups) ? ov.recentSignups : [];
      setOverview({
        users: { total: ov.users?.total || 0, active24h: ov.users?.active24h || 0, byRole: ov.users?.byRole || {} },
        recentSignups: signups.slice(0, 5),
        newSignupsWeek: Number(ov.newSignupsWeek ?? 0),
        totalCpMinted: Number(ov.totalCpMinted ?? 0),
        bootcampEnrollmentRate: Number(ov.bootcampEnrollmentRate ?? 0),
        chainReachable: ov.chainReachable ?? true,
        systemHealth: ov.systemHealth,
      });
    }

    if (usersRes.status === 'fulfilled') {
      setUsers(Array.isArray(usersRes.value?.data) ? (usersRes.value.data as AdminUser[]) : []);
    }

    if (productsRes.status === 'fulfilled') {
      setProducts(Array.isArray(productsRes.value?.data?.items) ? productsRes.value.data.items : []);
    }

    if (summaryRes.status === 'fulfilled') {
      setSecuritySummary((summaryRes.value?.data as Record<string, unknown>) || null);
    }

    if (eventsRes.status === 'fulfilled') {
      setSecurityEvents(Array.isArray(eventsRes.value?.data?.items) ? eventsRes.value.data.items : []);
    }

    if (Object.values(outcomes).some((s) => s === 'error')) setSyncError("Failed to sync. Some data may be stale.");
    setLastSync(new Date().toLocaleTimeString());
    setLoading(false);
  };

  useEffect(() => { void loadAll(); }, []);

  // ── Actions ───────────────────────────────────────────────────────────────────

  const patchUser = async (id: string, payload: Record<string, unknown>, msg: string) => {
    try {
      await request.patch(`/admin/users/${encodeURIComponent(id)}`, payload);
      addToast(msg, 'success');
      await loadAll();
    } catch (e: any) { addToast(e?.response?.data?.error || "Update failed", 'error'); }
  };

  const handleUserBlockToggle = async (target: AdminUser) => {
    const wasBlocked = isUserBlocked(target);
    try {
      const res = await request.patch<{ audited?: boolean }>(`/admin/users/${encodeURIComponent(target.id)}/block`, { blocked: !wasBlocked });
      // The action succeeds even when the audit write failed — surface that
      // as a warning instead of reporting silent success.
      if (res?.data?.audited === false) {
        addToast("Action applied, but its audit entry could not be written. Please verify and retry.", 'warning');
      } else {
        addToast(wasBlocked ? "User unblocked" : "User blocked", 'success');
      }
      await loadAll();
    } catch (e: any) {
      addToast(e?.response?.data?.error || "Block action failed", 'error');
      await loadAll();
    }
  };

  const handleDeleteUserConfirmed = async (target: AdminUser) => {
    try {
      await request.delete(`/admin/users/${encodeURIComponent(target.id)}`);
      addToast("User deleted", 'success');
      await loadAll();
    } catch (e: any) { addToast(e?.response?.data?.error || "Delete failed", 'error'); }
  };

  const saveProduct = async (form: any, coverFile: File | null, productFile: File | null) => {
    try {
      let coverUrl = '';
      if (coverFile) {
        const fd = new FormData(); fd.append('file', coverFile);
        const res = await request.post<{ relativeUrl?: string; url?: string }>('/admin/uploads/cp-product-images', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        coverUrl = String(res.data?.relativeUrl || res.data?.url || '');
      }

      let fileMeta = null;
      if (productFile) {
        const fd = new FormData(); fd.append('file', productFile);
        const res = await request.post<{ fileId?: string; originalName?: string; size?: number; mime?: string }>('/admin/uploads/cp-products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        fileMeta = { fileId: String(res.data?.fileId || ''), fileName: String(res.data?.originalName || ''), fileSize: Number(res.data?.size || 0), fileMime: String(res.data?.mime || '') };
      }

      if (!form.id && !fileMeta) { addToast("Product PDF is required for new products.", 'error'); return; }

      const payload: Record<string, unknown> = {
        title: form.title, description: form.description,
        cpPrice: form.isFree ? 0 : Number(form.cpPrice || 0),
        type: form.type, sortOrder: Number(form.sortOrder || 0),
        isActive: form.isActive, isFree: form.isFree,
      };
      if (coverUrl) payload.coverUrl = coverUrl;
      if (fileMeta) Object.assign(payload, fileMeta);

      if (form.id) {
        await request.patch(`/admin/cp-products/${encodeURIComponent(form.id)}`, payload);
        addToast("Product updated", 'success');
      } else {
        await request.post('/admin/cp-products', payload);
        addToast("Product created", 'success');
      }
      await loadAll();
    } catch (e: any) { addToast(e?.response?.data?.error || "Failed to save product", 'error'); }
  };

  const deleteProduct = async (id: string) => {
    setConfirmDeleteProduct(id);
  };

  const handleDeleteProductConfirmed = async () => {
    if (!confirmDeleteProduct) return;
    try { await request.delete(`/admin/cp-products/${encodeURIComponent(confirmDeleteProduct)}`); addToast("Product deleted", 'success'); await loadAll(); }
    catch (e: any) { addToast(e?.response?.data?.error || "Failed to delete product", 'error'); }
    finally { setConfirmDeleteProduct(null); }
  };

  // ── Tab label lookup ─────────────────────────────────────────────────────────
  const TAB_LABELS: Record<AdminTab, string> = {
    overview: 'Overview',
    users: 'Users', bootcamps: 'Bootcamps', instructor: 'Instructor',
    zero_day: 'Market', cp: 'Points',
    inbox: 'Inbox', broadcast: 'Broadcast', audit: 'Audit',
    security: 'Security', incidents: 'Incidents',
    certificates: 'Certificates', qose: 'QOSE',
  };
  const activeLabel = TAB_LABELS[activeTab] ?? 'Overview';

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <>
    <SEO title="Admin Dashboard" description="QYVORA administrator control panel." noindex />
    <div className="bg-canvas text-text-primary">
      <PageBody spacing="sections">

        {/* ── Page header ─────────────────────────────────────────────── */}
        <PageHeader
          kicker={`${"ADMIN"} · ${"Admin Console"}`}
          title={activeLabel}
          description={loading ? "Synchronizing encrypted data…" : `Managing the ${activeLabel.toLowerCase()} module.`}
          actions={
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              {overview && (
                <div className="hidden sm:flex items-center gap-5">
                  <div className="text-right">
                    <div className="font-mono text-sm font-black text-accent leading-none tabular-nums">{overview.users.total}</div>
                    <div className="mt-1 text-xs font-black uppercase tracking-widest text-text-muted">{"Users"}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm font-black text-accent leading-none tabular-nums">{products.length}</div>
                    <div className="mt-1 text-xs font-black uppercase tracking-widest text-text-muted">{"Market"}</div>
                  </div>
                </div>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void loadAll()}
                icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
              >
                {loading ? "Synchronizing encrypted data…" : "Refresh"}
              </Button>
            </div>
          }
        />

        {/* ── MAIN CONTENT ────────────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="status">
            {[0,1,2,3].map(i => (
              <div key={i} className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-4 animate-pulse">
                <div className="h-10 w-10 rounded-xl bg-surface-raised" />
                <div className="h-3 w-20 bg-surface-raised rounded animate-pulse" />
                <div className="h-6 w-24 bg-surface-raised rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div>
            {/* ── OVERVIEW ──────────────────────────────────────────────── */}
            {activeTab === 'overview' && <OverviewTab data={overview} status={statuses.overview} onRetry={() => void loadAll()} />}

            {/* ── USERS ─────────────────────────────────────────────────── */}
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

            {/* ── BOOTCAMPS ─────────────────────────────────────────────── */}
            {activeTab === 'bootcamps' && <BootcampAccessPanel addToast={addToast} />}

            {/* ── QOSE REGISTRATIONS ────────────────────────────────────── */}
            {activeTab === 'qose' && <QoseTab />}

            {activeTab === 'instructor' && <InstructorTab />}

            {/* ── ZERO-DAY MARKET ───────────────────────────────────────── */}
            {activeTab === 'zero_day' && (
              <ZeroDayMarketTab
                products={products}
                status={statuses.cp}
                onRetry={() => void loadAll()}
                saveProduct={saveProduct}
                deleteProduct={deleteProduct}
              />
            )}

            {/* ── POINTS / CP ANALYTICS ────────────────────────────────── */}
            {activeTab === 'cp' && <CpAnalytics users={users} addToast={addToast} />}

            {/* ── INBOX (Contacts + Service Requests) ──────────────────── */}
            {activeTab === 'inbox' && <InboxTab />}

            {/* ── BROADCAST ─────────────────────────────────────────────── */}
            {activeTab === 'broadcast' && <BroadcastTab />}

            {/* ── AUDIT LOG ─────────────────────────────────────────────── */}
            {activeTab === 'audit' && <AuditLogTab />}

            {/* ── INCIDENTS ─────────────────────────────────────────────── */}
            {activeTab === 'incidents' && <IncidentsTab />}

            {/* ── CERTIFICATES ─────────────────────────────────────────── */}
            {activeTab === 'certificates' && <TemplatesPage />}

            {/* ── SECURITY ──────────────────────────────────────────────── */}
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
        )}

        <div className="mt-6">
          <SyncIndicator lastSync={lastSync} error={syncError} onRetry={() => void loadAll()} />
        </div>
      </PageBody>
    </div>

    <ConfirmDialog
      open={confirmDeleteUser !== null}
      onOpenChange={(open) => { if (!open) setConfirmDeleteUser(null); }}
      title={"Authorize User Termination"}
      description={"Are you sure you want to permanently delete this user? This action cannot be undone."}
      confirmLabel={"Terminate"}
      cancelLabel={"Abort"}
      destructive
      onConfirm={() => { if (confirmDeleteUser) void handleDeleteUserConfirmed(confirmDeleteUser); }}
    />

    <ConfirmDialog
      open={confirmDeleteProduct !== null}
      onOpenChange={(open) => { if (!open) setConfirmDeleteProduct(null); }}
      title={"Delete Product"}
      description={"Are you sure you want to delete this product? This action cannot be undone."}
      confirmLabel={"Delete"}
      cancelLabel={"Cancel"}
      destructive
      onConfirm={handleDeleteProductConfirmed}
    />
    </>
  );
};

export default AdminDashboardPage;
