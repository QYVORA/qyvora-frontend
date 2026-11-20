import { afterEach, describe, expect, it, vi } from 'vitest';
import { getResponseSchema } from '../responseSchemas';
import { safeParse } from '../safeParse';

const overviewPayload = {
  bootcampId: 'hacker-protocol',
  bootcampStatus: 'registered',
  modules: [],
  snapshot: [
    { id: 'modules', label: 'Modules completed', value: '0', icon: 'check' },
    { id: 'rooms', label: 'Labs completed', value: '0', icon: 'code' },
    { id: 'progress', label: 'Overall progress', value: '0%', icon: 'clock' },
  ],
  xpSummary: {
    totalXp: 0,
    rank: 'seeker',
    rankSource: 'progression',
    visitDates: [],
    visitDurations: {},
  },
  terminology: {
    learningUnit: 'Lab',
    learningUnits: 'Labs',
  },
  onboarding: {
    completed: false,
    steps: {},
    startedAt: null,
    completedAt: null,
  },
};

describe('student overview response schema', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('accepts the backend snapshot array and lab terminology', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('GET', '/student/overview');
    const parsed = safeParse(schema, overviewPayload, 'GET /student/overview', { modules: [] });

    expect(parsed).toMatchObject({
      snapshot: overviewPayload.snapshot,
      terminology: overviewPayload.terminology,
    });
    expect(warn).not.toHaveBeenCalled();
  });
});
