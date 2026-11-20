import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { readStoredJson, removeStoredItem, writeStoredJson } from './safeStorage';
import {
  courseProgressSchema,
  deckPersistSchema,
  labProgressSchema,
  marketplaceProductsSchema,
  streakStateSchema,
} from './storageSchemas';

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}

const schema = z.object({ items: z.array(z.string()) });

describe('safeStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns validated JSON', () => {
    const storage = memoryStorage({ items: JSON.stringify({ items: ['one'] }) });
    expect(readStoredJson('items', schema, { items: [] }, storage)).toEqual({ items: ['one'] });
  });

  it('returns the fallback when the key is absent', () => {
    expect(readStoredJson('missing', schema, { items: [] }, memoryStorage())).toEqual({ items: [] });
  });

  it('returns the fallback and warns once for invalid JSON', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = memoryStorage({ broken: '{nope' });

    expect(readStoredJson('broken', schema, { items: [] }, storage)).toEqual({ items: [] });
    expect(readStoredJson('broken', schema, { items: [] }, storage)).toEqual({ items: [] });
    expect(warn).toHaveBeenCalledOnce();
  });

  it('returns the fallback for a schema mismatch', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = memoryStorage({ items: JSON.stringify({ items: 'nope' }) });
    expect(readStoredJson('items-mismatch', schema, { items: [] }, storage)).toEqual({ items: [] });
  });

  it('repairs individual invalid lab progress entries without losing the record', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = memoryStorage({
      labs: JSON.stringify({
        good: { completed: true, completedAt: 1, hintsUsed: 0, steps: ['a'] },
        bad: { completed: 'yes', steps: 'nope' },
      }),
    });

    const result = readStoredJson('labs', labProgressSchema, {}, storage);
    expect(result.good.completed).toBe(true);
    expect(result.bad).toEqual({
      completed: false,
      completedAt: 0,
      hintsUsed: 0,
      steps: [],
      quizzes: {},
      completedCommands: [],
    });
  });

  it('normalizes persisted course and deck progress', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = memoryStorage({
      course: JSON.stringify({ completedLessons: ['a'] }),
      deck: JSON.stringify({ done: ['card-1'], xp: 12, combo: 2, maxCombo: 3 }),
      streak: JSON.stringify({ streak: 4, lastDay: '2026-01-01', daily: { '2026-01-01': 50 } }),
    });

    expect(readStoredJson('course', courseProgressSchema, { completedLessons: [], lastLesson: 0 }, storage)).toEqual({
      completedLessons: ['a'],
      lastLesson: 0,
    });
    expect(readStoredJson('deck', deckPersistSchema, { done: [], xp: 0, combo: 0, maxCombo: 0 }, storage)).toEqual({
      done: ['card-1'],
      xp: 12,
      combo: 2,
      maxCombo: 3,
    });
    expect(readStoredJson('streak', streakStateSchema, { streak: 0, lastDay: null, daily: {} }, storage)).toEqual({
      streak: 4,
      lastDay: '2026-01-01',
      daily: { '2026-01-01': 50 },
    });
  });

  it('rejects malformed marketplace cache and non-finite deck values', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = memoryStorage({
      market: JSON.stringify([{ id: 'p1', title: 'Report' }, { id: 'p2' }]),
      deck: JSON.stringify({ done: [], xp: 10, combo: 0, maxCombo: Number.POSITIVE_INFINITY }),
    });

    expect(readStoredJson('market', marketplaceProductsSchema, [], storage)).toEqual([]);
    expect(readStoredJson('deck', deckPersistSchema, { done: [], xp: 0, combo: 0, maxCombo: 0 }, storage)).toEqual({
      done: [],
      xp: 0,
      combo: 0,
      maxCombo: 0,
    });
  });

  it('returns false when a write cannot be persisted', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = {
      ...memoryStorage(),
      setItem: () => {
        throw new Error('quota exceeded');
      },
    };
    expect(writeStoredJson('quota', { value: 1 }, storage)).toBe(false);
  });

  it('does not throw when removing from an unavailable storage', () => {
    const storage = {
      ...memoryStorage(),
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() => removeStoredItem('blocked', storage)).not.toThrow();
  });
});
