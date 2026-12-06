import { useState } from 'react';
import { ChevronDown, ChevronUp, Award } from 'lucide-react';
import type { ProgressionStats } from '@/shared/types/profile';
import { IconRank } from '@/shared/components/icons';

/**
 * ProgressionPanel — shows the backend-driven rank + progression bar and, on
 * interaction (hover on desktop / tap on mobile), reveals a tier breakdown.
 * All rank names/thresholds come from the backend, never hardcoded here.
 */
interface ProgressionPanelProps {
  progression?: ProgressionStats | null;
  fallbackLabel?: string;
}

export const ProgressionPanel = ({ progression, fallbackLabel }: ProgressionPanelProps) => {
  const [expanded, setExpanded] = useState(false);

  const hasData = Boolean(progression);
  const currentLabel = progression?.rank || fallbackLabel || '';
  const progress = progression ? Math.max(0, Math.min(100, progression.progress || 0)) : 0;
  const points = progression?.points ?? 0;
  const nextName = progression?.next?.name ?? null;
  const pointsToNext = progression?.pointsToNext ?? null;
  const capped = Boolean(progression?.capped);

  return (
    <div className="rounded-2xl border border-accent/20 bg-surface overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full p-4 sm:p-5 md:p-6 text-left"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-text-muted">
            <Award size={16} className="text-accent" />
            {capped
              ? "Rank"
              : "Target:"}
            {nextName && !capped && (
              <span className="text-accent">{nextName}</span>
            )}
          </span>
          <span className="flex items-center gap-2">
            <span className="font-mono text-sm font-black text-accent">
              {points > 0 ? points.toLocaleString() : `${progress}%`}
            </span>
            <span className="text-text-muted">
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>
          </span>
        </div>

        <div className="flex items-center justify-between mb-2">
          <span className="text-lg md:text-xl font-black uppercase tracking-tight text-text-primary">
            {currentLabel}
          </span>
          {!capped && progression?.next && (
            <span className="text-xs font-mono text-text-muted/70">
              {points.toLocaleString()}/{progression.next.points.toLocaleString()}
            </span>
          )}
        </div>

        <div className="h-3 rounded-full bg-accent-dim/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-700"
            style={{ width: `${progress}%`, transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-xs font-mono text-text-muted/60">
          <span className="flex items-center gap-2">
            <IconRank size={12} className="text-accent" />
            {currentLabel}
          </span>
          {nextName && !capped && (
            <span>{pointsToNext?.toLocaleString()} {"pts to next"}</span>
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 md:px-6 md:pb-6 border-t border-border-subtle pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-surface-raised p-3.5">
              <span className="block text-xs font-black uppercase tracking-widest text-text-muted">
                {"Progression Points"}
              </span>
              <span className="mt-1 block font-mono text-xl font-black text-accent">
                {points.toLocaleString()}
              </span>
            </div>
            <div className="rounded-xl bg-surface-raised p-3.5">
              <span className="block text-xs font-black uppercase tracking-widest text-text-muted">
                {"Current Rank"}
              </span>
              <span className="mt-1 block font-mono text-xl font-black text-text-primary">
                {currentLabel || 'N/A'}
              </span>
            </div>
            <div className="rounded-xl bg-surface-raised p-3.5">
              <span className="block text-xs font-black uppercase tracking-widest text-text-muted">
                {capped
                  ? "Max Rank"
                  : "Next Rank"}
              </span>
              <span className="mt-1 block font-mono text-xl font-black text-text-primary">
                {capped ? 'N/A' : (nextName ?? 'N/A')}
              </span>
              {!capped && pointsToNext !== null && (
                <span className="mt-1 block text-xs font-mono text-text-muted/70">
                  {pointsToNext.toLocaleString()} {"remaining"}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressionPanel;
