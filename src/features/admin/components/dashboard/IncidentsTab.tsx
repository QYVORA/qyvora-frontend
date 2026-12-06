import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Link2, OctagonAlert, Plus } from 'lucide-react';
import { IconChevronRight } from '@/shared/components/icons';
import request from '@/core/services/request';
import { useToast } from '@/core/contexts/ToastContext';
import { Badge, Button, ErrorState, IconButton, Input, Select, Textarea } from '@/shared/components/ui';
import { type IncidentItem, type IncidentStatus, type IncidentSeverity } from '../../types/admin.types';

const STATUS_VARIANT: Record<IncidentStatus, 'danger' | 'warning' | 'success'> = {
  open: 'danger',
  monitoring: 'warning',
  resolved: 'success',
};

const SEVERITY_VARIANT: Record<IncidentSeverity, 'default' | 'accent' | 'warning' | 'danger'> = {
  low: 'default',
  medium: 'accent',
  high: 'warning',
  critical: 'danger',
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error !== 'object' || error === null) return fallback;
  const response = (error as { response?: { data?: { error?: unknown } } }).response;
  const message = response?.data?.error;
  return typeof message === 'string' && message.trim() ? message : fallback;
};

const IncidentsTab = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const limit = 20;

  // Create form
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', severity: 'medium', isPublic: false, correlationId: '' });

  const fetchIncidents = async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: String(limit), page: String(p) });
      if (statusFilter) params.set('status', statusFilter);
      if (severityFilter) params.set('severity', severityFilter);
      const res = await request.get<{ items?: unknown; pages?: unknown; page?: unknown }>(`/admin/incidents?${params}`);
      setIncidents(Array.isArray(res.data.items) ? res.data.items : []);
      setTotalPages(Math.max(1, Number(res.data.pages || 1)));
      setPage(Math.max(1, Number(res.data.page || p)));
    } catch {
      setError("Incidents could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIncidents(page); }, [page, statusFilter, severityFilter]);

  const handleCreate = async () => {
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      const res = await request.post<{ audited?: boolean }>('/admin/incidents', {
        title: form.title.trim(),
        description: form.description.trim(),
        severity: form.severity,
        isPublic: form.isPublic,
        correlationId: form.correlationId.trim(),
      });
      if (res.data.audited === false) {
        addToast("Action applied, but its audit entry could not be written. Please verify and retry.", 'warning');
      } else {
        addToast("Incident created", 'success');
      }
      setForm({ title: '', description: '', severity: 'medium', isPublic: false, correlationId: '' });
      setShowForm(false);
      await fetchIncidents(1);
    } catch (error: unknown) {
      addToast(getErrorMessage(error, "Could not create incident"), 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleVisibilityToggle = async (incident: IncidentItem) => {
    try {
      const res = await request.patch<{ audited?: boolean }>(`/admin/incidents/${encodeURIComponent(incident.id)}/status`, {
        status: incident.status,
        isPublic: !incident.isPublic,
      });
      if (res.data.audited === false) {
        addToast("Action applied, but its audit entry could not be written. Please verify and retry.", 'warning');
      } else {
        addToast(incident.isPublic ? "Incident unpublished" : "Incident published", 'success');
      }
      await fetchIncidents(page);
    } catch (error: unknown) {
      addToast(getErrorMessage(error, "Could not update incident visibility"), 'error');
    }
  };

  const handleStatusChange = async (incident: IncidentItem, status: IncidentStatus) => {
    try {
      const res = await request.patch<{ audited?: boolean }>(`/admin/incidents/${encodeURIComponent(incident.id)}/status`, { status });
      if (res.data.audited === false) {
        addToast("Action applied, but its audit entry could not be written. Please verify and retry.", 'warning');
      } else {
        addToast("Incident status updated", 'success');
      }
      await fetchIncidents(page);
    } catch (error: unknown) {
      addToast(getErrorMessage(error, "Could not update incident status"), 'error');
    }
  };

  const nextActions = (incident: IncidentItem): Array<{ label: string; status: IncidentStatus }> => {
    switch (incident.status) {
      case 'open': return [{ label: "Monitor", status: 'monitoring' }, { label: "Resolve", status: 'resolved' }];
      case 'monitoring': return [{ label: "Resolve", status: 'resolved' }];
      default: return [{ label: "Reopen", status: 'open' }];
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-auto">
          <Select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            aria-label={"Filter by status"}
            options={[
              { value: '', label: "All statuses" },
              { value: 'open', label: "Open" },
              { value: 'monitoring', label: "Monitoring" },
              { value: 'resolved', label: "Resolved" },
            ]}
          />
        </div>
        <div className="w-full sm:w-auto">
          <Select
            value={severityFilter}
            onChange={(e) => { setSeverityFilter(e.target.value); setPage(1); }}
            aria-label={"Filter by severity"}
            options={[
              { value: '', label: "All severities" },
              { value: 'low', label: "Low" },
              { value: 'medium', label: "Medium" },
              { value: 'high', label: "High" },
              { value: 'critical', label: "Critical" },
            ]}
          />
        </div>
        <Button
          variant={showForm ? 'secondary' : 'primary'}
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowForm((v) => !v)}
          className="px-4"
        >
          {"New incident"}
        </Button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 space-y-4" aria-label={"New incident"}>
          <div>
            <label htmlFor="incident-title" className="block text-xs font-black uppercase tracking-widest text-text-muted mb-1.5">
              {"Title"}
            </label>
            <Input
              id="incident-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder={"Short incident summary"}
            />
          </div>
          <div>
            <label htmlFor="incident-description" className="block text-xs font-black uppercase tracking-widest text-text-muted mb-1.5">
              {"Description"}
            </label>
            <Textarea
              id="incident-description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="resize-none"
              placeholder={"What happened, scope, and current impact"}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="incident-severity" className="block text-xs font-black uppercase tracking-widest text-text-muted mb-1.5">
                {"Severity"}
              </label>
              <Select
                id="incident-severity"
                value={form.severity}
                onChange={(e) => setForm((f) => ({ ...f, severity: e.target.value }))}
                options={[
                  { value: 'low', label: "Low" },
                  { value: 'medium', label: "Medium" },
                  { value: 'high', label: "High" },
                  { value: 'critical', label: "Critical" },
                ]}
              />
            </div>
            <div>
              <label htmlFor="incident-correlation" className="block text-xs font-black uppercase tracking-widest text-text-muted mb-1.5">
                {"Correlation ID (optional)"}
              </label>
              <Input
                id="incident-correlation"
                type="text"
                value={form.correlationId}
                onChange={(e) => setForm((f) => ({ ...f, correlationId: e.target.value }))}
                className="font-mono text-xs"
                placeholder={"Request ID from audit or security events"}
              />
            </div>
          </div>
          <label className="flex min-h-[44px] items-center gap-3 text-xs text-text-secondary">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm((f) => ({ ...f, isPublic: e.target.checked }))}
              className="h-4 w-4 rounded border-border-subtle accent-accent"
            />
            {"Publish this incident on the public status page"}
          </label>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" size="sm" onClick={() => setShowForm(false)} className="px-4">
              {"Cancel"}
            </Button>
            <Button
              size="sm"
              wrap
              onClick={() => void handleCreate()}
              disabled={creating || !form.title.trim()}
              loading={creating}
              className="px-5"
            >
              {creating ? "Synchronizing encrypted data…" : "Create incident"}
            </Button>
          </div>
        </div>
      )}

      {error ? (
        <ErrorState message={error} title={"Incident tracker unavailable"} />
      ) : incidents.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-border py-12 text-center">
          <OctagonAlert size={40} className="mx-auto mb-3 text-text-muted opacity-30" />
          <p className="text-sm text-text-muted font-bold">{"No incidents recorded."}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {incidents.map((incident) => (
            <div key={incident.id} className="rounded-xl border border-border-subtle bg-surface p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={SEVERITY_VARIANT[incident.severity]}>{incident.severity}</Badge>
                <Badge variant={STATUS_VARIANT[incident.status]}>{incident.status}</Badge>
                <Badge variant={incident.isPublic ? 'accent' : 'default'}>
                  {incident.isPublic ? 'public' : 'internal'}
                </Badge>
                <span className="font-bold text-sm text-text-primary truncate">{incident.title}</span>
                <span className="ml-auto text-xs font-mono text-text-muted/60 whitespace-nowrap">
                  {new Date(incident.createdAt).toLocaleString()}
                </span>
              </div>
              {incident.description && (
                <p className="text-xs text-text-secondary break-words">{incident.description}</p>
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-text-muted/70">
                <span>{"Created by"}: {incident.createdBy?.name || "Unknown"}</span>
                {incident.resolvedAt && (
                  <span>{"Resolved"}: {new Date(incident.resolvedAt).toLocaleString()}</span>
                )}
                {incident.correlationId && (
                  <button
                    type="button"
                    onClick={() => navigate(`?tab=security&requestId=${encodeURIComponent(incident.correlationId)}`)}
                    aria-label={"View related security events"}
                    className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap text-accent/80 hover:text-accent transition-colors"
                  >
                    <Link2 size={11} />
                    {incident.correlationId.slice(0, 8)}
                  </button>
                )}
                <span className="ml-auto flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleVisibilityToggle(incident)}
                  >
                    {incident.isPublic ? 'Unpublish' : 'Publish'}
                  </Button>
                  {nextActions(incident).map((action) => (
                    <Button
                      key={action.status}
                      size="sm"
                      variant={action.status === 'resolved' ? 'primary' : 'secondary'}
                      onClick={() => void handleStatusChange(incident, action.status)}
                    >
                      {action.label}
                    </Button>
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!error && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <IconButton
            label="Previous page"
            icon={<ChevronLeft className="w-5 h-5" />}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            variant="raised"
            className="text-text-muted"
            tooltip={false}
          />
          <span className="text-xs font-mono text-text-muted px-2">{`Page ${page} of ${totalPages}`}</span>
          <IconButton
            label="Next page"
            icon={<IconChevronRight size={20} />}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            variant="raised"
            className="text-text-muted"
            tooltip={false}
          />
        </div>
      )}
    </div>
  );
};

export default IncidentsTab;
