import { describe, expect, it } from 'vitest';
import { clearTerminalStorage, LS_KEY_LINES, LS_KEY_STATE } from '../storage';
import { clearTerminalStorage as barrelClearTerminalStorage } from '../index';

describe('terminal storage', () => {
  it('removes both persisted terminal keys', () => {
    localStorage.setItem(LS_KEY_LINES, '[]');
    localStorage.setItem(LS_KEY_STATE, '{}');

    clearTerminalStorage();

    expect(localStorage.getItem(LS_KEY_LINES)).toBeNull();
    expect(localStorage.getItem(LS_KEY_STATE)).toBeNull();
  });

  it('keeps the compatibility export from the barrel', () => {
    expect(barrelClearTerminalStorage).toBe(clearTerminalStorage);
  });
});
