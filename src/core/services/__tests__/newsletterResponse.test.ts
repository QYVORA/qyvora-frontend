import { describe, expect, it, vi } from 'vitest';
import {
  getResponseSchema,
  hasExplicitResponseSchema,
  newsletterResponseSchema,
} from '../responseSchemas';
import { safeParse } from '../safeParse';

describe('newsletter response schema', () => {
  it('falls back to a safe shape for empty API data', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('POST', '/public/newsletter');
    const parsed = safeParse(schema, {}, '/public/newsletter', { success: false }) as {
      success: boolean;
    };

    expect(parsed.success).toBe(false);
    vi.restoreAllMocks();
  });

  it('assigns an explicit schema to the newsletter endpoint', () => {
    expect(hasExplicitResponseSchema('POST', '/public/newsletter')).toBe(true);
  });

  it('keeps the alreadySubscribed flag when the backend returns it', () => {
    expect(newsletterResponseSchema.parse({ success: true, alreadySubscribed: true })).toEqual({
      success: true,
      alreadySubscribed: true,
    });
  });

  it('rejects a payload without a success flag', () => {
    expect(newsletterResponseSchema.safeParse({}).success).toBe(false);
  });
});
