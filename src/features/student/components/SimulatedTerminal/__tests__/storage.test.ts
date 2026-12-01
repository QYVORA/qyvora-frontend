import { describe, expect, it } from 'vitest';
import { clearTerminalStorage, LS_KEY_LINES, LS_KEY_STATE, terminalStorageKeys } from '../storage';
import { clearTerminalStorage as barrelClearTerminalStorage } from '../index';

describe('terminal storage', () => {
  it('removes both persisted terminal keys', () => {
    localStorage.setItem(LS_KEY_LINES, '[]');
    localStorage.setItem(LS_KEY_STATE, '{}');

    clearTerminalStorage();

    expect(localStorage.getItem(LS_KEY_LINES)).toBeNull();
    expect(localStorage.getItem(LS_KEY_STATE)).toBeNull();
  });

  it('scopes persistence per terminal context', () => {
    const labKeys = terminalStorageKeys({ type: 'lab', labId: 'sqli', scenarioId: 'sqli-time-1' });
    const roomKeys = terminalStorageKeys({
      type: 'bootcamp',
      bootcampId: 'hpb',
      phaseId: 'phase1',
      roomId: 'room1',
    });

    expect(labKeys.lines).not.toBe(roomKeys.lines);
    expect(labKeys.lines).toContain('lab_sqli_sqli-time-1');
    expect(labKeys.state).toContain('lab_sqli_sqli-time-1');
  });

  it('clears legacy and scoped keys', () => {
    localStorage.setItem(LS_KEY_LINES, '[]');
    localStorage.setItem('qyvora_terminal_lines_lab_sqli_sqli-time-1', '[]');
    localStorage.setItem('qyvora_terminal_state_bootcamp_hpb', '{}');

    clearTerminalStorage();

    expect(localStorage.getItem(LS_KEY_LINES)).toBeNull();
    expect(localStorage.getItem('qyvora_terminal_lines_lab_sqli_sqli-time-1')).toBeNull();
    expect(localStorage.getItem('qyvora_terminal_state_bootcamp_hpb')).toBeNull();
  });

  it('keeps the compatibility export from the barrel', () => {
    expect(barrelClearTerminalStorage).toBe(clearTerminalStorage);
  });
});
