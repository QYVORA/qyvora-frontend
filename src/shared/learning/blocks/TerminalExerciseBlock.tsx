import React from 'react';
import { TerminalSquare } from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import type { TerminalExerciseBlock } from '../types/blocks';
import type { BlockRendererProps } from '../utils/blockRegistry';

export interface TerminalExerciseBlockProps extends BlockRendererProps<TerminalExerciseBlock> {
  onOpen?: (options?: { initialCommands?: string[] }) => void;
}

const TerminalExerciseBlockComponent: React.FC<TerminalExerciseBlockProps> = ({ block, context, onOpen }) => {
  const handleOpen = () => {
    const open = onOpen ?? context?.onOpenTerminal;
    if (!open) return;
    open({ initialCommands: block.initialCommands });
    if (block.completesOnOpen && context?.onComplete && context.unitId) {
      context.onComplete(context.unitId);
    }
  };

  return (
    <div className="wc-interactive rounded-2xl border border-border-subtle bg-surface px-4 py-4 sm:px-5">
      <div className="mb-3 flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-accent/25 bg-accent/10 text-accent">
          <TerminalSquare className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium leading-6 text-text-primary sm:text-[15px]">
          {block.title ?? 'Guided terminal exercise'}
        </p>
      </div>
      <ol className="mb-4 space-y-2">
        {block.instructions.map((instruction, index) => (
          <li key={index} className="flex gap-2 text-sm leading-6 text-text-secondary">
            <span className="shrink-0 font-mono text-accent">{index + 1}.</span>
            <span>{instruction}</span>
          </li>
        ))}
      </ol>
      <Button type="button" size="sm" variant="secondary" onClick={handleOpen} disabled={!onOpen && !context?.onOpenTerminal}>
        {block.ctaLabel ?? 'Open terminal'}
      </Button>
    </div>
  );
};

export default TerminalExerciseBlockComponent;
