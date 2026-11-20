import { describe, expect, it, vi } from 'vitest';
import { getResponseSchema, roomQuizResponseSchema } from '../responseSchemas';
import { safeParse } from '../safeParse';

describe('room quiz response schema', () => {
  it('falls back to an empty question list for empty API data', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('GET', '/student/quiz');
    const parsed = safeParse(schema, {}, '/student/quiz', { success: false, questions: [], items: [] }) as {
      questions: unknown[];
      items: unknown[];
    };

    expect(parsed.questions).toEqual([]);
    expect(parsed.items).toEqual([]);
    vi.restoreAllMocks();
  });

  it('strips answer keys from question payloads', () => {
    const parsed = roomQuizResponseSchema.parse({
      success: true,
      questions: [{ id: 'q1', text: 'Prompt', options: ['A', 'B'], correctIndex: 1 }],
    });

    expect(parsed.questions[0]).toEqual({ id: 'q1', text: 'Prompt', options: ['A', 'B'] });
    expect(parsed.questions[0]).not.toHaveProperty('correctIndex');
  });
});
