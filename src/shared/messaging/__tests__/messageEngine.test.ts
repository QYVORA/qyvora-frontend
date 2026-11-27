import { describe, expect, it } from 'vitest';
import {
  getMessagePolicy,
  MESSAGE_TYPES,
  scoreMessage,
  type MessageType,
} from '../messagePolicy';
import { selectMessageSurface } from '../messageEngine';

describe('message policy', () => {
  it.each(MESSAGE_TYPES)('scores %s on all four dimensions', (type) => {
    const policy = getMessagePolicy(type);

    expect(policy.scores).toHaveProperty('urgency');
    expect(policy.scores).toHaveProperty('persistence');
    expect(policy.scores).toHaveProperty('userAction');
    expect(policy.scores).toHaveProperty('interruption');
    expect(policy.score).toBe(scoreMessage(policy.scores));
    expect(policy.priority).toBeGreaterThanOrEqual(1);
  });

  it('gives higher priority to more urgent messages', () => {
    expect(getMessagePolicy('error').priority).toBeLessThan(getMessagePolicy('warning').priority);
    expect(getMessagePolicy('warning').priority).toBeLessThan(getMessagePolicy('success').priority);
  });
});

describe('selectMessageSurface', () => {
  it.each(MESSAGE_TYPES)('selects a default surface for %s', (type) => {
    const policy = getMessagePolicy(type);
    const decision = selectMessageSurface({ type });

    expect(decision.surface).toBe(policy.preferredSurface);
    expect(policy.allowedSurfaces).toContain(decision.surface);
    expect(decision.priority).toBe(policy.priority);
    expect(decision.reason).toContain(type);
  });

  it.each(MESSAGE_TYPES)('rejects popup for %s', (type) => {
    const policy = getMessagePolicy(type);
    const decision = selectMessageSurface({ type, requestedSurface: 'popup' });

    expect(decision.surface).not.toBe('popup');
    expect(decision.surface).toBe(policy.preferredSurface);
    expect(decision.reason).toContain('not a message surface');
  });

  it.each(['beta', 'coming-soon'] as const)('%s never becomes a toast', (type) => {
    const policy = getMessagePolicy(type);
    const requested = selectMessageSurface({ type, requestedSurface: 'toast' });

    expect(policy.allowedSurfaces).not.toContain('toast');
    expect(requested.surface).not.toBe('toast');
    expect(requested.surface).toBe(policy.preferredSurface);
    expect(requested.reason).toContain('not allowed');
  });

  it('honours an allowed requested surface', () => {
    const decision = selectMessageSurface({
      type: 'beta',
      requestedSurface: 'top-strip',
    });

    expect(decision.surface).toBe('top-strip');
    expect(decision.reason).toContain('is allowed for beta');
  });

  it('routes new-feature messages to the top strip, never a toast or popup', () => {
    const decision = selectMessageSurface({ type: 'coming-soon' });

    expect(decision.surface).toBe('top-strip');
    expect(
      selectMessageSurface({ type: 'coming-soon', requestedSurface: 'toast' }).surface,
    ).toBe('top-strip');
    expect(
      selectMessageSurface({ type: 'coming-soon', requestedSurface: 'popup' }).surface,
    ).toBe('top-strip');
  });

  it('falls back when a requested surface is not allowed', () => {
    const decision = selectMessageSurface({
      type: 'error',
      requestedSurface: 'top-strip',
    });

    expect(decision.surface).toBe('inline');
    expect(decision.reason).toContain('not allowed for error');
  });

  it('keeps requested surfaces within the allowed set for every type', () => {
    const types: MessageType[] = [...MESSAGE_TYPES];
    for (const type of types) {
      const policy = getMessagePolicy(type);
      for (const surface of policy.allowedSurfaces) {
        expect(selectMessageSurface({ type, requestedSurface: surface }).surface).toBe(surface);
      }
    }
  });
});
