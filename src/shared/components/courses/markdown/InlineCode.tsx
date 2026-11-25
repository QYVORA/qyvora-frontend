import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import { tokenizeCode, codeTokenClass, type CodeLang } from '@/shared/components/CodeBlock';
import { cn } from '@/shared/utils/cn';

interface InlineCodeProps {
  code: string;
  lang?: CodeLang;
  className?: string;
  copyable?: boolean;
}

const InlineCode: React.FC<InlineCodeProps> = ({ code, lang = 'text', className, copyable = false }) => {
  const [copied, setCopied] = useState(false);
  const tokens = React.useMemo(() => tokenizeCode(code, lang), [code, lang]);

  const copy = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(code);
    } catch {
      // Clipboard API unavailable (HTTP, mobile WebView)
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const highlighted = tokens.map((token, i) => (
    <span key={i} className={codeTokenClass(token.cls)}>{token.text}</span>
  ));

  if (!copyable) {
    return <code className={cn('font-mono', className)}>{highlighted}</code>;
  }

  return (
    <button
      type="button"
      onClick={copy}
      title="Click to copy"
      className={cn(
        'group/inline mx-0.5 inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-px align-middle font-mono text-sm leading-snug transition-[border-color,background-color,color]',
        copied
          ? 'border-accent/50 bg-accent-dim text-accent'
          : 'border-border bg-code-bg text-accent hover:border-accent/40',
        className,
      )}
    >
      <span className="max-w-[240px] truncate">{highlighted}</span>
      <span className={cn('flex-shrink-0 transition-opacity', copied ? 'opacity-100' : 'opacity-0 group-hover/inline:opacity-60')}>
        {copied ? <IconCheck size={10} /> : <Copy className="h-2.5 w-2.5" />}
      </span>
    </button>
  );
};

export default InlineCode;
