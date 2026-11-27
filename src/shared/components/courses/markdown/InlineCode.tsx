import React from 'react';
import { Copy } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import { tokenizeCode, codeTokenClass, type CodeLang } from '@/shared/components/CodeBlock';
import { cn } from '@/shared/utils/cn';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';

interface InlineCodeProps {
  code: string;
  lang?: CodeLang;
  className?: string;
  copyable?: boolean;
}

const InlineCode: React.FC<InlineCodeProps> = ({ code, lang = 'text', className, copyable = false }) => {
  const { copied, copy } = useCopyToClipboard();
  const tokens = React.useMemo(() => tokenizeCode(code, lang), [code, lang]);

  const highlighted = tokens.map((token, i) => (
    <span key={i} className={codeTokenClass(token.cls)}>{token.text}</span>
  ));

  if (!copyable) {
    return <code className={cn('font-mono', className)}>{highlighted}</code>;
  }

  return (
    <button
      type="button"
      onClick={(event) => { event.stopPropagation(); void copy(code); }}
      aria-label={copied ? 'Copied' : `Copy: ${code}`}
      title="Click to copy"
      className={cn(
        'group/inline mx-0.5 inline-flex min-h-[48px] items-center gap-1 rounded-md border px-2 align-middle font-mono text-sm leading-snug transition-[border-color,background-color,color]',
        copied
          ? 'border-accent/50 bg-accent-dim text-accent'
          : 'border-border bg-code-bg text-accent hover:border-accent/40',
        className,
      )}
    >
      <span className="max-w-[240px] truncate">{highlighted}</span>
      <span
        role="status"
        aria-live="polite"
        className={cn('flex-shrink-0 transition-opacity', copied ? 'opacity-100' : 'opacity-0 group-hover/inline:opacity-60')}
      >
        {copied ? <IconCheck size={10} /> : <Copy className="h-2.5 w-2.5" />}
        <span className="sr-only">{copied ? 'Copied' : ''}</span>
      </span>
    </button>
  );
};

export default InlineCode;
