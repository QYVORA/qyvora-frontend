import React from 'react';
import { Unlock, Users, Activity, Zap } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import { StatCard } from '@/shared/components/dashboard/admin';
import { ErrorState } from '@/shared/components/ui';
import request from '@/core/services/request';
import { HACKER_PROTOCOL_ID, BOOTCAMP_MODULES } from '@/features/admin/constants/bootcampModules';
import type { ToastType } from '@/core/contexts/ToastContext';

interface Props {
  addToast: (msg: string, type: ToastType) => void;
}

interface BootcampModuleInfo {
  moduleId?: number;
  title?: string;
  roomCount?: number;
}

interface BootcampPanel {
  bootcampStarted?: unknown;
  unlockedModules?: number[];
  enrolledStudents?: unknown;
  activeStudents?: unknown;
  currentModule?: BootcampModuleInfo | null;
  nextModule?: BootcampModuleInfo | null;
  engagement?: { studentsInCurrentModule?: unknown };
}

interface BootcampPanelResponse extends BootcampPanel {
  controlPanel?: Partial<BootcampPanel>;
  access?: { started?: boolean; unlockedModules?: number[] };
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error !== 'object' || error === null) return fallback;
  const response = (error as { response?: { data?: { error?: unknown } } }).response;
  const message = response?.data?.error;
  return typeof message === 'string' && message.trim() ? message : fallback;
};

const BootcampAccessPanel: React.FC<Props> = ({ addToast }) => {
  const [panel, setPanel] = React.useState<BootcampPanel | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const load = () => {
    setLoading(true);
    setError(false);
    request.get<BootcampPanelResponse>(`/admin/bootcamp/control-panel?bootcampId=${HACKER_PROTOCOL_ID}`)
      .then(res => setPanel(Reflect.has(res, 'data') ? res.data : null))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  React.useEffect(() => { load(); }, []);

  const patch = async (body: Record<string, unknown>, msg: string) => {
    setSaving(true);
    try {
      const res = await request.patch<BootcampPanelResponse>('/admin/bootcamp/access', { bootcampId: HACKER_PROTOCOL_ID, ...body });
      setPanel((p) => ({
        ...p,
        ...res.data.controlPanel,
        bootcampStarted: res.data.access?.started,
        unlockedModules: res.data.access?.unlockedModules,
      }));
      addToast(msg, 'success');
    } catch (error: unknown) {
      addToast(getErrorMessage(error, "Failed to load"), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  if (error) {
    return <ErrorState message={"Bootcamp control panel could not be loaded."} title={"Bootcamp control panel unavailable"} />;
  }

  if (!panel) return null;

  const started = Boolean(panel.bootcampStarted);
  const unlockedModules: number[] = Array.isArray(panel.unlockedModules) ? panel.unlockedModules : [];
  const enrolledStudents = Number(panel.enrolledStudents || 0);
  const activeStudents = Number(panel.activeStudents || 0);
  const currentModule = panel.currentModule || null;
  const nextModule = panel.nextModule || null;
  const engagement = Number(panel.engagement?.studentsInCurrentModule || 0);

  return (
    <div className="w-full space-y-8">
      {/* Key metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={<Users className="w-5 h-5 text-text-muted" />} label={"Enrolled students"} value={enrolledStudents} />
        <StatCard icon={<Activity className="w-5 h-5 text-accent" />} label={"Active students"} value={activeStudents} accent />
        <StatCard icon={<Zap className="w-5 h-5 text-text-muted" />} label={"Engaged in current phase"} value={engagement} />
      </div>

      {/* Live toggle */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 md:p-6">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-base font-black uppercase tracking-wide text-text-primary md:text-lg">{"Bootcamp live"}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-black uppercase tracking-widest ${started ? 'bg-accent/20 text-accent' : 'bg-border text-text-muted'}`}>
              {started ? "Live" : "Paused"}
            </span>
          </div>
          <div className="text-sm text-text-muted md:text-base">{"Turn off when bootcamp is not active"}</div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={started}
          onClick={() => void patch({ started: !started }, started ? "Bootcamp paused" : "Bootcamp started")}
          disabled={saving}
          className={`relative flex h-7 w-12 flex-none cursor-pointer items-center rounded-full px-0.5 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 ${started ? 'bg-accent' : 'bg-border'}`}
        >
          <span className={`pointer-events-none block h-6 w-6 shrink-0 rounded-full bg-surface shadow-md transition-transform duration-200 ease-out ${started ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
      </div>

      {/* Phase control */}
      <div className="space-y-5 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 md:p-6">
        <div>
          <div className="mb-1 text-base font-black uppercase tracking-wide text-text-primary md:text-lg">{"Phase control"}</div>
          <div className="text-sm text-text-muted md:text-base">
            {`${unlockedModules.length} of ${BOOTCAMP_MODULES.length} phases unlocked · unlock adds all rooms in that phase`}
          </div>
        </div>

        {currentModule && (
          <div className="flex items-center gap-4 rounded-2xl border border-accent/25 bg-accent-dim/40 p-4 md:p-5">
            <div className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-accent" />
<div className="min-w-0">
               <div className="text-base font-black uppercase tracking-wide text-text-primary">
                 {currentModule.title}
               </div>
               <div className="mt-1 text-sm text-text-muted">{`${currentModule.roomCount} rooms in this phase`}</div>
             </div>
          </div>
        )}

        {nextModule ? (
          <button
            type="button"
            onClick={() => void patch({ unlockNext: true }, "Module unlocked")}
            disabled={saving || !started}
            className="group btn-secondary flex w-full items-center justify-between gap-4 p-4 transition-[background-color,border-color,transform] duration-[var(--dur-base)] ease-[var(--ease-smooth)] hover:border-accent/40 hover:bg-accent-dim/20 disabled:opacity-50 md:p-5"
          >
<div className="min-w-0 text-left">
               <div className="mb-1 text-xs font-black uppercase tracking-widest text-text-muted">{"Unlock next phase"}</div>
               <div className="text-base font-black uppercase tracking-wide text-text-primary group-hover:text-accent transition-colors">
                 {nextModule.title}
               </div>
             </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center">
              <Unlock className="h-5 w-5 text-accent" />
            </div>
          </button>
        ) : (
          <div className="rounded-2xl border border-border p-4 text-center text-sm text-text-muted md:text-base">
            {"All phases are unlocked"}
          </div>
        )}

        {/* Module list */}
        <div className="space-y-2 pt-1">
          <div className="text-xs font-black uppercase tracking-widest text-text-muted">{"All phases"}</div>
          {BOOTCAMP_MODULES.map(mod => {
            const unlocked = unlockedModules.includes(mod.moduleId);
            const isCurrent = currentModule?.moduleId === mod.moduleId;
            return (
              <div
                key={mod.moduleId}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors md:px-5 md:py-3.5 ${
                  isCurrent ? 'border-accent/30 bg-accent-dim/30' : unlocked ? 'border-border-subtle bg-surface-raised' : 'border-border-subtle bg-surface opacity-50'
                }`}
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black ${unlocked ? 'bg-accent text-on-accent' : 'border border-border-subtle bg-surface text-text-muted'}`}>
                  {unlocked ? <IconCheck size={16} /> : String(mod.moduleId).padStart(2, '0')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-text-primary md:text-base">{mod.title}</div>
                  <div className="text-xs text-text-muted">{`${mod.rooms} Rooms`}</div>
                </div>
                {unlocked && <span className="shrink-0 text-xs font-black uppercase tracking-widest text-accent">{"Unlocked"}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BootcampAccessPanel;
