import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  getCookiePreferences,
  isCategoryAllowed,
  setCookiePreferences,
} from './storageConsent';

const KEY = 'qyvora_cookie_preferences';

describe('storageConsent', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('keeps optional categories off when no choice exists', () => {
    expect(getCookiePreferences()).toBeNull();
    expect(DEFAULT_PREFERENCES).toEqual({
      strictly_necessary: true,
      functional: false,
      analytics: false,
    });
    expect(isCategoryAllowed('strictly_necessary')).toBe(true);
    expect(isCategoryAllowed('functional')).toBe(false);
    expect(isCategoryAllowed('analytics')).toBe(false);
  });

  it('honours explicit choices and adds a timestamp', () => {
    const listener = vi.fn();
    window.addEventListener('qyvora_cookie_consent_updated', listener);

    setCookiePreferences({ strictly_necessary: true, functional: true, analytics: false });

    const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    expect(stored).toMatchObject({ strictly_necessary: true, functional: true, analytics: false });
    expect(typeof stored.consentedAt).toBe('string');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(isCategoryAllowed('functional')).toBe(true);
    expect(isCategoryAllowed('analytics')).toBe(false);
    window.removeEventListener('qyvora_cookie_consent_updated', listener);
  });

  it('falls back to false for partial and malformed stored choices', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    localStorage.setItem(KEY, JSON.stringify({ functional: true }));
    expect(getCookiePreferences()).toMatchObject({ functional: true, analytics: false });
    expect(isCategoryAllowed('analytics')).toBe(false);
    expect(isCategoryAllowed('strictly_necessary')).toBe(true);

    localStorage.setItem(KEY, JSON.stringify({ functional: 'yes', analytics: true }));
    expect(getCookiePreferences()).toBeNull();
    expect(isCategoryAllowed('functional')).toBe(false);
    expect(isCategoryAllowed('analytics')).toBe(false);

    localStorage.setItem(KEY, '{not-json');
    expect(getCookiePreferences()).toBeNull();
    expect(isCategoryAllowed('analytics')).toBe(false);
  });

  it('forces strictly necessary on even when a stored value says otherwise', () => {
    localStorage.setItem(KEY, JSON.stringify({
      strictly_necessary: false,
      functional: false,
      analytics: false,
    }));

    expect(getCookiePreferences()?.strictly_necessary).toBe(true);
    expect(isCategoryAllowed('strictly_necessary')).toBe(true);
  });
});
