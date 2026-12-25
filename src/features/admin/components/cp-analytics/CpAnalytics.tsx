import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { TrendingUp, RefreshCw, BarChart2, ArrowDownLeft, ArrowUpRight, Activity, Users, Award } from 'lucide-react';
import request from '@/core/services/request';
import { StatCard } from '@/shared/components/dashboard/admin';
import { Button, IconButton } from '@/shared/components/ui';
import { CpTx, Range } from './types';
import { buildKpis } from './utils';
import BarChart from './BarChart';
import PointsControl from './PointsControl';
import TransactionLedger from './TransactionLedger';
import { asArray } from '@/shared/utils/safeData';
import type { ToastType } from '@/core/contexts/ToastContext';

interface CpAnalyticsProps {
  users: Array<{ id: string; hackerHandle?: string; name?: string; email?: string }>;
  addToast: (msg: string, type: ToastType) => void;
}

const fmtShort = (n: number) => {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
};

const CpAnalytics: React.FC<CpAnalyticsProps> = ({ users, addToast }) => {
  const [txs, setTxs] = useState<CpTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<Range>('30d');
  const [txPage, setTxPage] = useState(1);
  const [txTotal, setTxTotal] = useState(0);
  const [txFilter, setTxFilter] = useState<'all' | 'credit' | 'purchase' | 'debit'>('all');
  const [txSearch, setTxSearch] = useState('');
  const [cpAction, setCpAction] = useState<'grant' | 'debit' | 'set'>('grant');
  const [cpUserId, setCpUserId] = useState(users[0]?.id || '');
  const [cpValue, setCpValue] = useState(0);
  const [cpReason, setCpReason] = useState('');
  const [saving, setSaving] = useState(false);
  const TX_PAGE_SIZE = 20;

  const rangeDays = range === '7d' ? 7 : range === '30d' ? 30 : 90;

  const loadTxs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(TX_PAGE_SIZE),
        page: String(page),
      });
      if (txFilter !== 'all') params.set('type', txFilter);
      if (txSearch.trim()) params.set('search', txSearch.trim());
      const res = await request.get<{ items?: unknown; total?: unknown }>(`/admin/cp/transactions?${params}`);
      setTxs(asArray<CpTx>(res.data.items));
      setTxTotal(Number(res.data.total ?? 0));
      setTxPage(page);
    } catch {
      addToast("Failed to load CP transactions", 'error');
    } finally {
      setLoading(false);
    }
  }, [txFilter, txSearch, addToast]);

  useEffect(() => { void loadTxs(1); }, [txFilter, txSearch]);

  const [allTxs, setAllTxs] = useState<CpTx[]>([]);
  useEffect(() => {
    request.get<{ items?: unknown }>('/admin/cp/transactions?limit=500&page=1')
      .then(res => setAllTxs(asArray<CpTx>(res.data.items)))
      .catch(() => {});
  }, []);

  const kpis = useMemo(() => buildKpis(allTxs, rangeDays), [allTxs, rangeDays]);

  const typeBreakdown = useMemo(() => {
    const cutoff = Date.now() - rangeDays * 86_400_000;
    const counts = new Map<string, number>();
    for (const tx of allTxs) {
      const ts = tx.createdAt ? new Date(tx.createdAt).getTime() : 0;
      if (ts < cutoff) continue;
      const t = tx.type || 'unknown';
      counts.set(t, (counts.get(t) ?? 0) + Math.abs(Number(tx.points || 0)));
    }
    const colors: Record<string, string> = {
      credit: 'var(--color-accent)', signup: 'var(--color-accent)', grant: 'var(--color-accent)',
      purchase: 'var(--color-semantic-danger)', debit: 'var(--color-semantic-danger)', deduct: 'var(--color-semantic-danger)',
      adjustment: 'var(--color-semantic-info)', set: 'var(--color-semantic-info)',
    };
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value, color: colors[label] ?? 'var(--color-text-secondary)' }));
  }, [allTxs, rangeDays]);

  const runCpAction = async () => {
    if (!cpUserId) { addToast("Select a user first.", 'error'); return; }
    if (cpAction !== 'set' && cpValue <= 0) { addToast("Points must be > 0.", 'error'); return; }
    const reason = cpReason.trim();
    if (!reason) { addToast("A reason is required for CP changes.", 'error'); return; }
    setSaving(true);
    try {
      if (cpAction === 'grant') await request.post('/admin/cp/grant', { userIds: [cpUserId], points: cpValue, reason });
      else if (cpAction === 'debit') await request.post('/admin/cp/deduct', { userIds: [cpUserId], points: cpValue, reason });
      else await request.post('/admin/cp/set', { userIds: [cpUserId], value: cpValue, reason });
      addToast("Points operation completed", 'success');
      setCpValue(0); setCpReason('');
      void loadTxs(1);
    } catch (error) {
      const response = error && typeof error === 'object'
        ? (error as { response?: { data?: { error?: unknown } } }).response
        : undefined;
      const message = typeof response?.data?.error === 'string' ? response.data.error : "Points operation failed";
      addToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(txTotal / TX_PAGE_SIZE));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold uppercase tracking-normal text-text-primary flex items-center gap-2">
                 <TrendingUp className="h-4 w-4 text-accent" />
                 {"CP Economy"}
               </h2>
          <p className="text-xs text-text-muted mt-0.5">{"Real-time Cyber Points flow: issued, burned, net"}</p>
        </div>
        <div className="flex items-center gap-2">
          {(['7d','30d','90d'] as Range[]).map(r => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? 'primary' : 'secondary'}
              onClick={() => setRange(r)}
              className="px-3"
            >
              {r}
            </Button>
          ))}
          <IconButton
            label="Refresh"
            icon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => void loadTxs(1)}
            tooltip={false}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard
          icon={<ArrowDownLeft className="w-5 h-5 text-accent" />}
          label={`CP Issued (${range})`}
          value={fmtShort(kpis.totalIssued)}
          accent
        />
        <StatCard
          icon={<ArrowUpRight className="w-5 h-5 text-text-muted" />}
          label={`CP Burned (${range})`}
          value={fmtShort(kpis.totalBurned)}
        />
        <StatCard
          icon={<Activity className="w-5 h-5 text-accent" />}
          label={`Net Flow (${range})`}
          value={(kpis.netFlow >= 0 ? '+' : '') + fmtShort(kpis.netFlow)}
          accent={kpis.netFlow >= 0}
        />
        <StatCard
          icon={<Users className="w-5 h-5 text-text-muted" />}
          label={"Active Users"}
          value={String(kpis.uniqueUsers)}
        />
        <StatCard
          icon={<BarChart2 className="w-5 h-5 text-text-muted" />}
          label={"Avg per Tx"}
          value={fmtShort(kpis.avgPerTx)}
        />
        <StatCard
          icon={<Award className="w-5 h-5 text-accent" />}
          label={"Top Earner"}
          value={kpis.topEarner.length > 12 ? kpis.topEarner.slice(0, 12) + '…' : kpis.topEarner}
          accent
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 md:p-6">
          <div className="mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium uppercase tracking-normal text-text-primary">{"By Type"}</span>
          </div>
          {typeBreakdown.length === 0 ? (
            <div className="text-sm text-text-muted py-4 text-center">{"No data"}</div>
          ) : (
            <BarChart data={typeBreakdown} />
          )}
        </div>

        <PointsControl
          users={users}
          cpUserId={cpUserId}
          setCpUserId={setCpUserId}
          cpAction={cpAction}
          setCpAction={setCpAction}
          cpValue={cpValue}
          setCpValue={setCpValue}
          cpReason={cpReason}
          setCpReason={setCpReason}
          runCpAction={runCpAction}
          saving={saving}
        />
      </div>

      <TransactionLedger
        txs={txs}
        txTotal={txTotal}
        txPage={txPage}
        txFilter={txFilter}
        setTxFilter={setTxFilter}
        txSearch={txSearch}
        setTxSearch={setTxSearch}
        loadTxs={loadTxs}
        loading={loading}
        totalPages={totalPages}
      />
    </div>
  );
};

export default CpAnalytics;
