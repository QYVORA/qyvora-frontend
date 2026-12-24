import { describe, expect, it, vi } from 'vitest';
import {
  getResponseSchema,
  hasExplicitResponseSchema,
  referralStatsSchema,
  referralLeaderboardSchema,
} from '../responseSchemas';
import { safeParse } from '../safeParse';

describe('referral response schemas', () => {
  it.each([
    ['GET', '/student/referral'],
    ['GET', '/public/referral-leaderboard'],
  ])('declares an explicit schema for %s %s', (method, url) => {
    expect(hasExplicitResponseSchema(method, url)).toBe(true);
  });

  it('falls back to safe zeros for an empty referral stats payload', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('GET', '/student/referral');
    const parsed = safeParse(schema, {}, '/student/referral', {
      code: 'keep',
      link: 'keep',
      invited: 99,
      cpEarned: 99,
      rewardPerFriend: 99,
    }) as { code: string; invited: number; cpEarned: number };

    expect(parsed).toEqual({ code: '', link: '', invited: 0, cpEarned: 0, rewardPerFriend: 0 });
    vi.restoreAllMocks();
  });

  it('defaults an empty leaderboard to an empty item list', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schema = getResponseSchema('GET', '/public/referral-leaderboard');
    const parsed = safeParse(schema, {}, '/public/referral-leaderboard', {
      items: [{ handle: 'keep' }],
    }) as { items: unknown[] };

    expect(parsed.items).toEqual([]);
    vi.restoreAllMocks();
  });

  it('keeps valid leaderboard rows', () => {
    const parsed = referralLeaderboardSchema.parse({
      items: [{ handle: 'neo', name: 'Neo', avatarUrl: '', invited: 5 }],
    });
    expect(parsed.items[0]).toEqual({ handle: 'neo', name: 'Neo', avatarUrl: '', invited: 5 });
  });

  it('parses a full referral stats payload', () => {
    const parsed = referralStatsSchema.parse({
      code: 'ABCD2345',
      link: 'https://qyvora.org/register?ref=ABCD2345',
      invited: 3,
      cpEarned: 300,
      rewardPerFriend: 100,
    });
    expect(parsed.code).toBe('ABCD2345');
    expect(parsed.cpEarned).toBe(300);
  });
});
