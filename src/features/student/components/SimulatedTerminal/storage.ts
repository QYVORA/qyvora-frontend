import { removeStoredItem } from '@/shared/utils/safeStorage';
import type { TerminalContext } from './types';

export const LS_KEY_LINES = 'qyvora_terminal_lines';
export const LS_KEY_STATE = 'qyvora_terminal_state';

const STORAGE_PREFIX = 'qyvora_terminal_';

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

export function clearTerminalStorage() {
  removeStoredItem(LS_KEY_LINES);
  removeStoredItem(LS_KEY_STATE);

  if (typeof window === 'undefined') return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage can be unavailable in private windows.
  }
}
