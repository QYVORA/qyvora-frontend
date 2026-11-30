import type { LabTaskBlock as LabTaskBlockType } from '../types/blocks';
import type { BlockRendererProps } from '../utils/blockRegistry';
import { CpAmount } from '@/shared/components/domain';

const displayValue = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(displayValue).filter(Boolean).join(', ');
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, child]) => `${key}: ${displayValue(child)}`)
      .filter(Boolean)
      .join('\n');
  }
  return '';
};

const LabTaskBlockComponent = ({ block }: BlockRendererProps<LabTaskBlockType>) => {
  const { task } = block;
  const payloadEntries = Object.entries(task.payload)
    .map(([key, value]) => ({ key, value: displayValue(value) }))
    .filter((entry) => entry.value.length > 0);

  return (
    <div className="border-l-2 border-accent/40 pl-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="type-label text-accent">Server-validated task</span>
        <span className="type-meta">{task.type}</span>
        <span className="type-meta">{task.difficulty}</span>
      </div>

      <p className="mb-6 text-sm md:text-base text-text-secondary leading-[2] md:leading-[2.2]">
        {task.prompt}
      </p>

      {payloadEntries.length > 0 && (
        <div className="mb-6 space-y-4">
          {payloadEntries.map((entry) => (
            <div key={entry.key} className="min-w-0">
              <p className="type-label mb-1 text-text-primary">{entry.key}</p>
              <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-[2] text-text-secondary">
                {entry.value}
              </pre>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-3 border-t border-border-subtle pt-4 sm:grid-cols-3">
        <div>
          <p className="type-meta text-text-muted">Base reward</p>
          <CpAmount value={task.rewardPreview.base} variant="compact" />
        </div>
        <div>
          <p className="type-meta text-text-muted">Type multiplier</p>
          <span className="type-meta tabular-nums text-text-primary">{task.rewardPreview.multiplier}x</span>
        </div>
        <div>
          <p className="type-meta text-text-muted">Hint penalty</p>
          <span className="type-meta tabular-nums text-text-primary">
            {Math.round(task.rewardPreview.hintPenaltyRate * 100)}%
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="type-meta text-text-muted">Free attempts: {task.maxFreeAttempts}</span>
        <span className="type-meta text-text-muted">
          Hints: {task.hints.length ? task.hints.join(', ') : 'none'}
        </span>
        <span className="type-meta text-text-muted">
          Retries: {task.retrySkus.length ? task.retrySkus.join(', ') : 'none'}
        </span>
      </div>

      <p className="mt-4 type-body-sm text-text-muted">
        Completion is checked by the server. Answers are not graded in the browser.
      </p>
    </div>
  );
};

export default LabTaskBlockComponent;
