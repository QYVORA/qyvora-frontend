import type { ZodType } from 'zod';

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

  console.warn(`[api] Invalid response from ${endpoint}`, result.error.issues);
  return fallback;
}
