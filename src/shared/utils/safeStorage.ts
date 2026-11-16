import type { ZodType } from 'zod';

type JsonStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const warned = new Set<string>();

function browserStorage(): JsonStorage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function warnOnce(key: string, reason: string, detail?: unknown): void {
  const warningKey = `${key}:${reason}`;
  if (warned.has(warningKey)) return;
  warned.add(warningKey);
  console.warn(`[storage] Ignoring invalid value for "${key}" (${reason})`, detail);
}

/**
 * Reads a JSON value from storage and validates it before returning.
 *
 * Invalid JSON, a failed schema, or an unavailable storage implementation all
 * produce the supplied fallback. Failures are logged once per key/reason so a
 * render loop cannot flood the console.
 */
export function readStoredJson<T>(
  key: string,
  schema: ZodType<T>,
  fallback: T,
  storage: JsonStorage | null = browserStorage(),
): T {
  if (!storage) return fallback;

  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch (error) {
    warnOnce(key, 'read failed', error);
    return fallback;
  }

  if (raw === null) return fallback;

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    warnOnce(key, 'invalid JSON', error);
    return fallback;
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    warnOnce(key, 'schema mismatch', result.error.issues);
    return fallback;
  }

  return result.data;
}

/** Writes JSON to storage, returning false when storage is unavailable/full. */
export function writeStoredJson(
  key: string,
  value: unknown,
  storage: JsonStorage | null = browserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    warnOnce(key, 'write failed', error);
    return false;
  }
}

export function removeStoredItem(
  key: string,
  storage: JsonStorage | null = browserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch (error) {
    warnOnce(key, 'remove failed', error);
  }
}
