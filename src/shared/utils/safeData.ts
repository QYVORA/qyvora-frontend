export function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value.filter((item) => item != null) as T[]) : [];
}

export function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
