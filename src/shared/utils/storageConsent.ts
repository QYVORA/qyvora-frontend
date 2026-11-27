/**
 * storageConsent.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Central utility for managing user consent for different storage categories.
 *
 * Categories:
 * - strictly_necessary: Always true (Auth, CSRF)
 * - functional: User preferences (Theme)
 * - analytics: Performance data (Landing cache)
 */

import { z } from 'zod';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';

export interface CookiePreferences {
  strictly_necessary: boolean;
  functional: boolean;
  analytics: boolean;
  consentedAt?: string;
}

const cookiePreferencesSchema = z.object({
  strictly_necessary: z.boolean().optional(),
  functional: z.boolean().optional(),
  analytics: z.boolean().optional(),
  consentedAt: z.string().optional(),
}).passthrough();

const STORAGE_KEY = 'qyvora_cookie_preferences';

export const DEFAULT_PREFERENCES: CookiePreferences = {
  strictly_necessary: true,
  functional: false,
  analytics: false,
};

/**
 * Reads stored choices. Optional categories never default to true — a missing,
 * partial, or invalid choice means no consent.
 */
export const getCookiePreferences = (): CookiePreferences | null => {
  const stored = readStoredJson(STORAGE_KEY, cookiePreferencesSchema.nullable(), null);
  if (!stored) return null;

  return {
    strictly_necessary: true,
    functional: stored.functional === true,
    analytics: stored.analytics === true,
    ...(typeof stored.consentedAt === 'string' ? { consentedAt: stored.consentedAt } : {}),
  };
};

/**
 * Saves preferences to localStorage with a timestamp.
 */
export const setCookiePreferences = (prefs: Omit<CookiePreferences, 'consentedAt'>) => {
  const payload: CookiePreferences = {
    ...prefs,
    strictly_necessary: true,
    functional: prefs.functional === true,
    analytics: prefs.analytics === true,
    consentedAt: new Date().toISOString(),
  };
  writeStoredJson(STORAGE_KEY, payload);

  window.dispatchEvent(new Event('qyvora_cookie_consent_updated'));
};

/**
 * Helper to check if a specific category is allowed. Necessary storage is always
 * allowed; everything else stays blocked until the user opts in.
 */
export const isCategoryAllowed = (category: keyof Omit<CookiePreferences, 'consentedAt'>): boolean => {
  if (category === 'strictly_necessary') return true;

  const prefs = getCookiePreferences();
  if (!prefs) return false;
  return prefs[category] === true;
};
