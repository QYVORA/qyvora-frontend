import React, { useState } from 'react';
import { RotateCcw, Copy } from 'lucide-react';
import { IconPlay, IconCheck, IconTerminal } from '@/shared/components/icons';
import { Button, IconButton, Textarea } from '@/shared/components/ui';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';

interface CodePlaygroundProps {
  initialCode: string;
  language?: string;
  expectedOutput?: string;
  title?: string;
  className?: string;
}

const RUNNERS: Partial<Record<string, (code: string) => string>> = {
  python: (code) => {
    if (code.includes('print')) {
      const match = code.match(/print\(['"](.+?)['"]\)/);
      return match ? match[1] : '';
    }
    return '';
  },
  bash: (code) => {
    if (code.startsWith('echo ')) return code.slice(5).replace(/['"]/g, '');
    if (code.startsWith('ls')) return 'Desktop  Documents  Downloads  Pictures  Projects';
    if (code.startsWith('pwd')) return '/home/user';
    if (code.startsWith('whoami')) return 'user';
    return '';
  },
  javascript: (code) => {
    if (code.includes('console.log')) {
      const match = code.match(/console\.log\(['"](.+?)['"]\)/);
      return match ? match[1] : '';
    }
    return '';
  },
};

const CodePlayground: React.FC<CodePlaygroundProps> = ({
  initialCode,
  language = 'python',
  expectedOutput,
  title = 'Code Playground',
  className = '',
}) => {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { copied, copy } = useCopyToClipboard();
  const [showHint, setShowHint] = useState(false);

  const handleRun = () => {
    setError(null);
    setOutput(null);

    const runner = RUNNERS[language];
    if (!runner) {
      setError(`Language "${language}" is not supported in this sandbox.`);
      return;
    }

    try {
      const result = runner(code);
      setOutput(result || "(no output)");

      if (expectedOutput !== undefined && result !== expectedOutput) {
        setError(`Expected output: "${expectedOutput}" but got: "${result}"`);
      } else if (expectedOutput !== undefined) {
        setOutput(`${result}\n\n${"✓ Output matches expected!"}`);
      }
    } catch (e) {
      const error = e as { message?: string };
      setError(error.message || "Execution error");
    }
  };

  const handleReset = () => {
    setCode(initialCode);
    setOutput(null);
    setError(null);
  };

  return (
    <div data-theme-persist="dark" className={`wc-interactive border border-border rounded-xl overflow-hidden my-8 ${className}`}>
      <div className="flex items-center justify-between bg-bg-card px-5 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <IconTerminal size={16} className="text-accent" />
          <span className="text-xs font-mono font-black uppercase tracking-widest text-text-muted">{title}</span>
          {language && (
            <span className="px-1.5 py-0.5 rounded-lg bg-accent/10 text-xs font-mono font-black text-accent uppercase">{language}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void copy(code)}
            title="Copy code"
            ariaLabel={copied ? 'Copied' : 'Copy code'}
            icon={copied ? <IconCheck size={14} className="text-accent" /> : <Copy className="h-3.5 w-3.5" />}
            className="min-h-[48px] px-2 !text-xs text-text-muted hover:text-accent"
          >
            <span role="status" aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </Button>
          <IconButton
            label="Reset"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={handleReset}
            className="h-12 w-12 border-transparent text-text-muted"
          />
        </div>
      </div>

      <div className="bg-[var(--color-code-bg, #0d0d0d)]">
        <Textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          aria-label="Code editor"
          className="resize-none rounded-none border-0 bg-transparent p-4 leading-relaxed caret-accent sm:p-5"
          spellCheck={false}
          style={{ tabSize: 2 }}
        />
      </div>

      <div className="flex items-center gap-3 px-5 py-3 bg-bg-card border-t border-border">
        <Button
          size="sm"
          onClick={handleRun}
          icon={<IconPlay size={12} />}
          className="px-5 !text-xs"
        >
          Run
        </Button>
        {expectedOutput && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="px-2 !text-xs font-mono text-text-muted hover:text-accent"
          >
            {showHint ? "Hide hint" : "Show hint"}
          </Button>
        )}
      </div>

      {showHint && expectedOutput && (
        <div className="px-5 py-3 bg-accent-dim border-t border-border/50">
          <p className="text-xs font-mono text-text-muted">
            {"Expected output:"} <span className="text-accent">{expectedOutput}</span>
          </p>
        </div>
      )}

      {output && (
        <div className="px-5 py-4 bg-[#000000] border-t border-border/50">
          <pre className="text-sm font-mono text-accent whitespace-pre-wrap leading-relaxed">{output}</pre>
        </div>
      )}

      {error && (
        <div className="px-5 py-4 bg-red-900/10 border-t border-red-900/20">
          <pre className="text-sm font-mono text-red-400 whitespace-pre-wrap leading-relaxed">{error}</pre>
        </div>
      )}
    </div>
  );
};

export default CodePlayground;
