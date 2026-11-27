/**
 * COMMAND BLOCK
 * =============
 * Terminal command with optional explanation and flag details.
 * Comments are lifted out of the copyable command and shown as prose.
 */

import React, { useMemo } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import type { CommandBlock } from '../types/blocks';
import type { BlockRendererProps } from '../utils/blockRegistry';
import { CommandExplanation } from '@/shared/components/learning/CommandExplanation';
import { CodeSurface } from '@/shared/components/courses/markdown/CodeSurface';
import { TerminalSurface } from '@/shared/components/courses/markdown/TerminalSurface';
import { extractShellComments } from '@/shared/components/courses/markdown/shellComments';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';

export const CommandBlockComponent: React.FC<BlockRendererProps<CommandBlock>> = ({ block }) => {
  const { copied, copy } = useCopyToClipboard();
  const code = useMemo(() => extractShellComments(block.command).code, [block.command]);
  const session = useMemo(
    () => block.session ?? [{ command: block.command, output: block.output }],
    [block.session, block.command, block.output],
  );

  return (
    <div className="wc-code overflow-hidden rounded-xl border border-border/50 bg-bg">
      <div className="flex items-center justify-between border-b border-border/20 bg-bg-elevated px-3 py-1.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-3 w-3 text-accent" aria-hidden="true" />
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-accent">
            Terminal
          </span>
        </div>

        <button
          type="button"
          onClick={() => void copy(code)}
          className="inline-flex min-h-[48px] items-center gap-1.5 rounded-md border border-border/20 bg-bg px-3 text-[10px] font-bold uppercase tracking-normal text-text-muted transition-colors hover:border-accent/40 hover:text-accent"
          aria-label={copied ? 'Copied' : 'Copy command'}
        >
          {copied ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
          <span role="status" aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <TerminalSurface session={session} shell={block.shell} />

      {!block.explanation && (
        <CommandExplanation command={code} collapsible />
      )}

      {block.explanation && (
        <div className="space-y-3 border-t border-border/20 bg-bg-card/50 px-3 py-3">
          {block.explanation.what && (
            <div>
              <p className="mb-1 text-[10px] font-black uppercase tracking-[0.18em] text-text-muted">
                What it does
              </p>
              <p className="text-sm leading-6 text-text-secondary sm:text-[15px] sm:leading-7">
                {block.explanation.what}
              </p>
            </div>
          )}

          {block.explanation.why && (
            <div>
              <p className="mb-1 text-[10px] font-black uppercase tracking-[0.18em] text-text-muted">
                Why
              </p>
              <p className="text-sm leading-6 text-text-secondary sm:text-[15px] sm:leading-7">
                {block.explanation.why}
              </p>
            </div>
          )}

          {block.explanation.watch && (
            <div>
              <p className="mb-1 text-[10px] font-black uppercase tracking-[0.18em] text-text-muted">
                What to watch for
              </p>
              <p className="text-sm leading-6 text-text-secondary sm:text-[15px] sm:leading-7">
                {block.explanation.watch}
              </p>
            </div>
          )}
        </div>
      )}

      {block.flags && block.flags.length > 0 && (
        <div className="border-t border-border/20 bg-bg-card/50 px-3 py-3">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.18em] text-text-muted">
            Flags
          </p>
          <ul className="space-y-2" role="list">
            {block.flags.map((flag, index) => (
              <li key={index} className="flex items-start gap-2 text-sm leading-6">
                <code className="shrink-0 font-mono text-accent">{flag.flag}</code>
                <span className="text-text-secondary">{flag.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {block.expectedOutput && (
        <div className="border-t border-border/20 bg-bg-card/50 px-3 py-3">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.18em] text-text-muted">
            Expected output
          </p>
          <CodeSurface code={block.expectedOutput} language="text" className="px-0 py-0" />
        </div>
      )}
    </div>
  );
};

export default CommandBlockComponent;
