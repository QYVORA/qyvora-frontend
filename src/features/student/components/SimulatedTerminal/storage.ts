import { removeStoredItem } from '@/shared/utils/safeStorage';

export const LS_KEY_LINES = 'qyvora_terminal_lines';
export const LS_KEY_STATE = 'qyvora_terminal_state';

export function clearTerminalStorage() {
  removeStoredItem(LS_KEY_LINES);
  removeStoredItem(LS_KEY_STATE);
}
