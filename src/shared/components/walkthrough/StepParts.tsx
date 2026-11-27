import { useMemo, useState } from 'react';
import { Copy, Terminal } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import { CommandExplanation } from '@/shared/components/learning/CommandExplanation';
import { CodeSurface } from '@/shared/components/courses/markdown/CodeSurface';
import { Notice, type NoticeType } from '@/shared/components/ui';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { extractShellComments } from '@/shared/components/courses/markdown/shellComments';
import { cn } from '@/shared/utils/cn';

export function CommandBlock({ command, labId, showConnect = true }: { command: string; labId: string; showConnect?: boolean }) {
  const { copied, copy } = useCopyToClipboard();
  const code = useMemo(() => extractShellComments(command).code, [command]);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Terminal size={12} className="text-accent" />
        <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-text-muted">Run in terminal</span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface">
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface-raised px-3 py-1.5">
          <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">Terminal</span>
          <button
            type="button"
            onClick={() => void copy(code)}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-md px-2 text-text-muted transition-colors hover:bg-surface hover:text-text-primary"
            aria-label={copied ? 'Copied' : 'Copy command'}
          >
            {copied ? <IconCheck size={12} className="text-accent" /> : <Copy size={12} />}
            <span role="status" aria-live="polite" className="text-xs">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <CodeSurface code={command} language="bash" prompt />
      </div>
      <CommandExplanation command={code} />
      {showConnect && (
        <p className="text-xs text-text-muted">
          Connect: <span className="text-accent">qyvora connect {labId}</span>
        </p>
      )}
    </div>
  );
}

interface FlagInputProps {
  flagId: string;
  disabled: boolean;
  onFlagSubmit: (
    stepId: string,
    flag: string,
  ) => Promise<{ correct: boolean; alreadySolved?: boolean }>;
  onCorrect: () => void;
}

type FlagNotice = { type: NoticeType; title: string; message: string };

export function FlagInput({ flagId, disabled, onFlagSubmit, onCorrect }: FlagInputProps) {
  const [flag, setFlag] = useState('');
  const [notice, setNotice] = useState<FlagNotice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async () => {
    if (!flag.trim()) {
      setNotice({ type: 'warning', title: 'Invalid flag', message: 'Enter a flag before submitting.' });
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      const result = await onFlagSubmit(flagId, flag.trim());
      if (result.correct) {
        setNotice(
          result.alreadySolved
            ? { type: 'info', title: 'Already solved', message: 'This flag was already accepted.' }
            : { type: 'success', title: 'Correct', message: 'Flag accepted. Well done!' },
        );
        onCorrect();
      } else {
        setNotice({ type: 'warning', title: 'Retry', message: 'Incorrect flag. Try again.' });
      }
    } catch {
      setNotice({ type: 'error', title: 'Submission failed', message: 'Submission failed.' });
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="space-y-2">
      <label htmlFor={`flag-input-${flagId}`} className="text-[13px] font-medium text-text-muted">Submit flag</label>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <input id={`flag-input-${flagId}`} type="text" value={flag} onChange={(e) => { setFlag(e.target.value); setNotice(null); }}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} placeholder="QYVORA{...}" disabled={disabled || submitting}
          className={cn('min-h-[48px] w-full rounded-md border bg-canvas px-4 py-3 font-mono text-base text-text-primary placeholder:text-text-muted outline-none transition-colors sm:flex-1',
            notice?.type === 'error' || notice?.type === 'warning' ? 'border-danger/50 focus:border-danger' : 'border-border focus:border-accent', 'disabled:opacity-50')} />
        <button type="button" onClick={handleSubmit} disabled={disabled || submitting}
          className="btn-primary min-h-[48px] w-full disabled:opacity-50 sm:w-auto">
          {submitting ? '...' : 'Submit'}
        </button>
      </div>
      {notice && (
        <Notice type={notice.type} title={notice.title}>
          {notice.message}
        </Notice>
      )}
    </div>
  );
}

export function StepComplete() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-accent/20 bg-accent/10 px-4 py-3">
      <IconCheck size={16} className="shrink-0 text-accent" />
      <span className="text-sm font-medium text-accent">Step completed</span>
    </div>
  );
}
