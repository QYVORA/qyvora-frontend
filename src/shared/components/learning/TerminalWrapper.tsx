import React, { useState, useCallback } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { TerminalShell } from '@/features/student/components/SimulatedTerminal/TerminalShell';
import type { TerminalContext } from '@/features/student/components/SimulatedTerminal/types';
import { cn } from '@/shared/utils/cn';
import { useAuth } from '@/core/contexts/AuthContext';

export interface TerminalWrapperProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context?: TerminalContext;
  initialCommands?: string[];
  mode?: 'modal' | 'inline' | 'raw';
  title?: string;
  isFullscreen?: boolean;
  onFullscreenChange?: (fullscreen: boolean) => void;
  showChrome?: boolean;
  className?: string;
  onExit?: () => void;
}

export const TerminalWrapper: React.FC<TerminalWrapperProps> = ({
  open,
  onOpenChange,
  context,
  initialCommands,
  mode = 'modal',
  title,
  isFullscreen: controlledFullscreen,
  onFullscreenChange,
  showChrome = true,
  className,
  onExit,
}) => {
  const { user } = useAuth();
  const [internalFullscreen, setInternalFullscreen] = useState(false);
  const isFullscreen = controlledFullscreen ?? internalFullscreen;

  const handleToggleFullscreen = useCallback(() => {
    if (controlledFullscreen !== undefined) {
      onFullscreenChange?.(!controlledFullscreen);
      return;
    }
    setInternalFullscreen((prev) => !prev);
  }, [controlledFullscreen, onFullscreenChange]);

  const handleClose = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const contextKey = context
    ? [
        context.type,
        context.bootcampId,
        context.phaseId,
        context.roomId,
        context.courseId,
        context.lessonId,
        context.labId,
        context.scenarioId,
      ]
        .filter(Boolean)
        .join(':')
    : 'global';

  const shell = (
    <TerminalShell
      key={contextKey}
      context={context}
      initialCommands={initialCommands}
      onClose={mode === 'raw' ? onExit : handleClose}
      onToggleFullscreen={mode === 'raw' ? undefined : handleToggleFullscreen}
      isFullscreen={isFullscreen}
      showChrome={showChrome}
      title={title}
      username={user?.username || 'kali'}
    />
  );

  if (mode === 'modal') {
    return (
      <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-dialog bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <RadixDialog.Content
            aria-label="Terminal"
            onKeyDown={(e) => {
              if (e.key === 'Tab') e.stopPropagation();
            }}
            className={cn(
              'fixed z-dialog-content flex flex-col overflow-hidden rounded-2xl',
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              'duration-150',
              isFullscreen
                ? 'inset-2 sm:inset-4 rounded-2xl'
                : 'inset-x-2 mx-auto sm:inset-x-6 top-1/2 -translate-y-1/2 w-auto max-w-5xl h-[60vh] md:h-[75vh] max-h-[90vh]',
            )}
          >
            <RadixDialog.Title className="sr-only">Terminal</RadixDialog.Title>
            {shell}
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    );
  }

  if (mode === 'raw') {
    if (!open) return null;
    return <div className={cn('h-full min-h-0', className)}>{shell}</div>;
  }

  // mode === 'inline'
  if (!open) return null;

  return (
    <div className="wc-terminal w-full h-full">
      <div
        className={cn(
          'w-full h-full',
          !isFullscreen && 'rounded-2xl overflow-hidden',
        )}
      >
        {shell}
      </div>
    </div>
  );
};

export default TerminalWrapper;
