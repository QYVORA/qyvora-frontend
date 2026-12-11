import { removeStoredItem } from '@/shared/utils/safeStorage';

const LS_KEY_LINES = 'qyvora_terminal_lines';
const LS_KEY_STATE = 'qyvora_terminal_state';
const STORAGE_PREFIX = 'qyvora_terminal_';

/** Clear all simulated-terminal state when the owning user session ends. */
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
