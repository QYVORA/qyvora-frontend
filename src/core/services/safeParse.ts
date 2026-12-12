import type { ZodIssue, ZodType } from 'zod';

export interface ApiValidationFailure {
  endpoint: string;
  issues: ZodIssue[];
}

export type ApiValidationListener = (failure: ApiValidationFailure) => void;

const listeners = new Set<ApiValidationListener>();

/**
 * Subscribe to API contract validation failures.
 *
 * The request client still returns a safe fallback so the UI can keep
 * rendering, but callers can forward these events to telemetry or a toast
 * instead of relying solely on console output.
 */
export function onApiValidationFailure(listener: ApiValidationListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function reportValidationFailure(failure: ApiValidationFailure): void {
  if (import.meta.env.MODE !== 'test') {
    console.warn(`[api] Invalid response from ${failure.endpoint}`, failure.issues);
  }
  for (const listener of listeners) {
    try {
      listener(failure);
    } catch (error) {
      console.warn('[api] Validation failure listener threw', error);
    }
  }
}

export function safeParse<T>(
  schema: ZodType<T>,
  raw: unknown,
  endpoint: string,
  fallback: T,
): T {
  const result = schema.safeParse(raw);
  if (result.success) {
    return result.data;
  }

  reportValidationFailure({ endpoint, issues: result.error.issues });
  return fallback;
}
