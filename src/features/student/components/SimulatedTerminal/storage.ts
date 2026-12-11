import { clearTerminalStorage } from '@/core/services/terminalStorage';
import type { TerminalContext } from './types';

export const LS_KEY_LINES = 'qyvora_terminal_lines';
export const LS_KEY_STATE = 'qyvora_terminal_state';

export { clearTerminalStorage };

export interface TerminalStorageKeys {
  lines: string;
  state: string;
}

const scopePart = (value: string | undefined): string =>
  value ? value.replace(/[^a-zA-Z0-9_-]/g, '-') : '';

/** Persist each terminal context separately so a lab cannot leak into another. */
export function terminalStorageKeys(context?: TerminalContext): TerminalStorageKeys {
  const scope = [
    context?.type ?? 'global',
    context?.bootcampId,
    context?.phaseId,
    context?.roomId,
    context?.courseId,
    context?.lessonId,
    context?.labId,
    context?.scenarioId,
  ]
    .map(scopePart)
    .filter(Boolean)
    .join('_');

  return {
    lines: `${LS_KEY_LINES}_${scope || 'global'}`,
    state: `${LS_KEY_STATE}_${scope || 'global'}`,
  };
}
