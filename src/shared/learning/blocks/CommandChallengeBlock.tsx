import React, { useId, useState } from 'react';
import { CheckCircle2, Lightbulb, TerminalSquare } from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';
import { verifyLabCommand } from '@/core/services/labCommand';
import type { CommandChallengeBlock } from '../types/blocks';
import type { BlockRendererProps } from '../utils/blockRegistry';

export interface CommandChallengeBlockProps extends BlockRendererProps<CommandChallengeBlock> {
  onSolved?: (challengeId: string) => void;
}

const CommandChallengeBlockComponent: React.FC<CommandChallengeBlockProps> = ({ block, context, onSolved }) => {
  const inputId = useId();
  const [command, setCommand] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [visibleHints, setVisibleHints] = useState(0);

  const hints = block.progressiveHints ?? (block.hint ? [{ level: 1, content: block.hint }] : []);
  const placeholderLength = Math.min(Math.max(block.length ?? 12, 4), 32);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = command.trim();
    if (!value || submitting || solved) return;

    const labId = context?.labId;
    if (!labId) {
      setFeedback({ ok: false, message: 'This challenge is unavailable outside a lab.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    const metadataScenarioId = context.metadata?.scenarioId;
    const scenarioId = context.scenarioId ?? (typeof metadataScenarioId === 'string' ? metadataScenarioId : undefined);
    try {
      const result = await verifyLabCommand({
        labId,
        scenarioId,
        challengeId: block.challengeId,
        command: value,
      });
      setFeedback({ ok: result.correct, message: result.message });
      if (result.correct) {
        setSolved(true);
        context.onReward?.(block.id, { solved: true });
        onSolved?.(block.challengeId);
        if (context.onComplete && context.unitId) context.onComplete(context.unitId);
      } else {
        context.onReward?.(block.id, { solved: false });
      }
    } catch {
      setFeedback({ ok: false, message: 'Could not verify the command. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wc-interactive rounded-2xl border border-border-subtle bg-surface px-4 py-4 sm:px-5">
      <div className="mb-3 flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-accent/25 bg-accent/10 text-accent">
          <TerminalSquare className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">Command challenge</p>
          <p className="text-sm font-medium leading-6 text-text-primary sm:text-[15px]">{block.title ?? block.prompt}</p>
        </div>
      </div>

      {block.prompt !== (block.title ?? block.prompt) && (
        <p className="mb-3 text-sm leading-6 text-text-secondary">{block.prompt}</p>
      )}

      {visibleHints > 0 && (
        <div className="mb-3 space-y-2">
          {hints.slice(0, visibleHints).map((hint) => (
            <p key={hint.level} className="rounded-md border border-warning/20 bg-warning/5 px-3 py-2 text-sm leading-6 text-warning/90">
              Hint {hint.level}: {hint.content}
            </p>
          ))}
        </div>
      )}

      {solved ? (
        <div role="status" className="flex items-center gap-2.5 rounded-md border border-accent/30 bg-accent/5 px-3 py-3">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <p className="text-sm leading-6 text-text-secondary">{block.successMessage ?? feedback?.message ?? 'Command accepted.'}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <label htmlFor={inputId} className="block text-[10px] font-medium uppercase tracking-[0.18em] text-text-muted">
            Your command
          </label>
          <Input
            id={inputId}
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            placeholder={'-'.repeat(placeholderLength)}
            disabled={submitting}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="font-mono"
          />
          <p className="font-mono text-[11px] text-text-muted" aria-hidden="true">
            {'-'.repeat(Math.min(command.length, placeholderLength))}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" loading={submitting} disabled={!command.trim()}>
              Submit command
            </Button>
            {visibleHints < hints.length && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                icon={<Lightbulb className="h-3.5 w-3.5" />}
                onClick={() => setVisibleHints((count) => count + 1)}
              >
                {visibleHints === 0 ? 'Need a hint?' : 'Another hint'}
              </Button>
            )}
          </div>
          {feedback && (
            <p role={feedback.ok ? 'status' : 'alert'} className="text-sm leading-6 text-text-secondary">
              {feedback.message}
            </p>
          )}
        </form>
      )}
    </div>
  );
};

export default CommandChallengeBlockComponent;
