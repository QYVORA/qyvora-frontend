import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { onApiValidationFailure, safeParse } from '../safeParse';

const schema = z.object({ items: z.array(z.string()) });

describe('safeParse', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns validated data', () => {
    const parsed = safeParse(schema, { items: ['one'] }, '/items', { items: [] });
    expect(parsed).toEqual({ items: ['one'] });
  });

  it('returns the fallback for missing data', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const listener = vi.fn();
    const unsubscribe = onApiValidationFailure(listener);
    const parsed = safeParse(schema, {}, '/items', { items: [] });

    expect(parsed).toEqual({ items: [] });
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ endpoint: '/items' }));
    expect(warn).not.toHaveBeenCalled();
    unsubscribe();
  });

  it('returns the fallback for invalid data', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const parsed = safeParse(schema, { items: 'nope' }, '/items', { items: [] });

    expect(parsed).toEqual({ items: [] });
    expect(warn).not.toHaveBeenCalled();
  });

  it('notifies validation listeners and supports unsubscribe', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const listener = vi.fn();
    const unsubscribe = onApiValidationFailure(listener);

    safeParse(schema, { items: 'nope' }, '/items', { items: [] });
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: '/items' }),
    );

    unsubscribe();
    safeParse(schema, { items: 'nope' }, '/items', { items: [] });
    expect(listener).toHaveBeenCalledOnce();
  });
});
