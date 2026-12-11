import React from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import InlineCode from '@/shared/components/courses/markdown/InlineCode';
import Button from '@/shared/components/ui/Button';
import { cn } from '@/shared/utils/cn';

interface DocCommandProps {
  command: string;
  /** Optional explanation rendered under the command. */
  note?: string;
  /** Small label rendered before the prompt, e.g. `sh` or `go`. */
  label?: string;
  className?: string;
}

/**
 * DocCommand — one copyable shell command, rendered as a single quiet row.
 *
 * This is the only command presentation on documentation pages: a prompt, the
 * command, and a copy control. Multiple commands are stacked as separate rows
 * rather than bundled into one multi-line block, so each one can be copied on
 * its own.
 */
const DocCommand: React.FC<DocCommandProps> = ({ command, note, label, className }) => {
  const { copied, copy } = useCopyToClipboard();

  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex min-w-0 items-center gap-2 rounded-md border border-border-subtle bg-canvas px-3 py-1.5">
        <span className="shrink-0 select-none font-mono text-xs text-text-muted" aria-hidden="true">
          {label ? `${label} $` : '$'}
        </span>
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-xs sm:text-[13px]">
          <InlineCode code={command} lang="sh" />
        </code>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void copy(command)}
          ariaLabel={copied ? 'Copied' : `Copy command: ${command}`}
          className="min-h-[48px] shrink-0 px-2 text-text-muted"
        >
          {copied ? (
            <Check className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Copy className="h-3 w-3" aria-hidden="true" />
          )}
          <span role="status" aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </Button>
      </div>
      {note && <p className="mt-1.5 text-xs font-mono leading-relaxed text-text-muted">{note}</p>}
    </div>
  );
};

export default DocCommand;
