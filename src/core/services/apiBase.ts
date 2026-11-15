/**
 * apiBase.ts
 *
 * Resolves the backend API base URL once and shares it between the axios
 * clients, OAuth redirect builders and image helpers.
 *
 * `VITE_API_BASE_URL` is inlined at build time. A misconfigured environment
 * (for example a masked secret value made of asterisks, or a typo)
 * silently breaks every request — the app boots but login and all data calls
 * fail. Reject unusable values and fall back to the documented production API
 * host so a bad deploy cannot lock users out.
 */

export const PRODUCTION_API_BASE = 'https://api.qyvora.org/api';
export const DEV_API_BASE = '/api';

/** Characters that only appear in masked/placeholder secrets or broken values. */
const INVALID_API_BASE = /[*\u2022\s]/;

const ABSOLUTE_URL = /^https?:\/\/[^/\s]+/i;

/**
 * Normalises a configured API base.
 *
 * Accepts only a root-relative path (`/api`) or an absolute http(s) URL
 * (`https://api.qyvora.org/api`). Everything else falls back to the
 * environment default so a bad value cannot take the whole app offline.
 */
export function normalizeApiBase(raw: unknown, isProduction: boolean): string {
  const fallback = isProduction ? PRODUCTION_API_BASE : DEV_API_BASE;
  const value = String(raw ?? '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/\/+$/, '');

  if (!value || value === 'undefined' || value === 'null') {
    return fallback;
  }

  const isRootRelative = value.startsWith('/') && !value.startsWith('//');
  if (INVALID_API_BASE.test(value) || (!isRootRelative && !ABSOLUTE_URL.test(value))) {
    console.warn(
      `[api] Ignoring invalid VITE_API_BASE_URL "${value}". Falling back to ${fallback}. ` +
        'Fix the deploy environment variable (it looks like a masked secret or a typo).',
    );
    return fallback;
  }

  return value;
}

export const API_BASE_URL = normalizeApiBase(
  import.meta.env.VITE_API_BASE_URL,
  import.meta.env.PROD,
);
