import { describe, expect, it, vi } from 'vitest';
import { isCpSoundMuted, playCpSound, setCpSoundMuted } from '../cpSound';

describe('cpSound', () => {
  it('does not start media playback in jsdom', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());

    expect(() => playCpSound('lab_push')).not.toThrow();
    expect(play).not.toHaveBeenCalled();

    play.mockRestore();
  });

  it('reads and writes the mute preference safely', () => {
    localStorage.clear();

    expect(isCpSoundMuted()).toBe(false);
    setCpSoundMuted(true);
    expect(isCpSoundMuted()).toBe(true);
    setCpSoundMuted(false);
    expect(isCpSoundMuted()).toBe(false);
  });

  it('does not throw when storage is unavailable', () => {
    const original = window.localStorage;
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => { throw new Error('unavailable'); },
        setItem: () => { throw new Error('unavailable'); },
      },
    });

    try {
      expect(isCpSoundMuted()).toBe(true);
      expect(() => setCpSoundMuted(true)).not.toThrow();
      expect(() => playCpSound('purchase')).not.toThrow();
    } finally {
      Object.defineProperty(window, 'localStorage', { configurable: true, value: original });
    }
  });
});
