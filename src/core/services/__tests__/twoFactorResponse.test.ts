import { describe, expect, it, vi } from 'vitest';
import { getResponseSchema, hasExplicitResponseSchema } from '../responseSchemas';
import { safeParse } from '../safeParse';

describe('two-factor response schemas', () => {
  it.each([
    ['GET', '/auth/2fa'],
    ['POST', '/auth/2fa/setup'],
    ['POST', '/auth/2fa/enable'],
    ['POST', '/auth/2fa/disable'],
    ['POST', '/auth/2fa/verify'],
  ])('declares an explicit schema for %s %s', (method, url) => {
    expect(hasExplicitResponseSchema(method, url)).toBe(true);
  });

  it('falls back to a safe status shape for empty API data', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('GET', '/auth/2fa');
    const parsed = safeParse(schema, {}, '/auth/2fa', { enabled: true }) as { enabled: boolean };

    expect(parsed.enabled).toBe(false);
    vi.restoreAllMocks();
  });

  it('falls back to empty strings for an empty setup payload', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('POST', '/auth/2fa/setup');
    const parsed = safeParse(schema, {}, '/auth/2fa/setup', {
      secret: 'keep',
      otpauthUri: 'keep',
      qrDataUrl: 'keep',
    }) as { secret: string; otpauthUri: string; qrDataUrl: string };

    expect(parsed).toEqual({ secret: '', otpauthUri: '', qrDataUrl: '' });
    vi.restoreAllMocks();
  });

  it('keeps enable and disable responses on the status shape', () => {
    const enableSchema = getResponseSchema('POST', '/auth/2fa/enable');
    const disableSchema = getResponseSchema('POST', '/auth/2fa/disable');

    expect((enableSchema as { safeParse: (v: unknown) => { success: boolean } }).safeParse({ enabled: true }).success).toBe(true);
    expect((disableSchema as { safeParse: (v: unknown) => { success: boolean } }).safeParse({ enabled: false }).success).toBe(true);
  });

  it('accepts a session payload for 2FA verify and tolerates an empty body', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('POST', '/auth/2fa/verify');
    const withSession = safeParse(schema, { token: 'abc', user: { id: 'u1' } }, '/auth/2fa/verify', {}) as Record<string, unknown>;
    const empty = safeParse(schema, {}, '/auth/2fa/verify', { failed: true }) as Record<string, unknown>;

    expect(withSession.token).toBe('abc');
    expect(empty).toEqual({});
    vi.restoreAllMocks();
  });
});
