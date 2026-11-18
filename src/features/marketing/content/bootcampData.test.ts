import { describe, expect, it } from 'vitest';
import { getQoseRegistrationState } from './bootcampData';

describe('getQoseRegistrationState', () => {
  it('keeps registration open in the grace period', () => {
    const state = getQoseRegistrationState();
    expect(state.status).toBe('open');
    expect(state.ctaLabel).toBe('Register & pay');
    expect(state.gracePeriod).toBe(true);
    expect(state.statusNote).toMatch(/grace period/i);
  });
});
