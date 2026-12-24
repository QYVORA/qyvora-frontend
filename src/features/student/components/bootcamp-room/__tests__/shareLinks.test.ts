import { describe, it, expect } from 'vitest';
import { buildShareText, buildShareUrls, fallbackReferralLink } from '../shareLinks';

describe('buildShareText', () => {
  it('mentions the room, CP earned, and QYVORA', () => {
    const text = buildShareText('SQL Injection', 120);
    expect(text).toContain('SQL Injection');
    expect(text).toContain('120 CP');
    expect(text).toContain('QYVORA');
  });
});

describe('buildShareUrls', () => {
  const link = 'https://qyvora.org/register?ref=ABCD2345';

  it('sends text and the referral link to X', () => {
    const urls = buildShareUrls('Hello world', link);
    expect(urls.twitter).toBe(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent('Hello world')}&url=${encodeURIComponent(link)}`,
    );
  });

  it('shares the referral link on LinkedIn and Facebook', () => {
    const urls = buildShareUrls('Hello world', link);
    expect(urls.linkedin).toBe(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`,
    );
    expect(urls.facebook).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
    );
  });

  it('never produces raw spaces or unescaped ampersands in query values', () => {
    const urls = buildShareUrls('a b&c', link);
    expect(urls.twitter).not.toContain(' ');
    expect(urls.twitter).toContain('text=a%20b%26c');
    expect(urls.facebook).not.toContain(' ');
  });
});

describe('fallbackReferralLink', () => {
  it('points at the register page on the current origin', () => {
    expect(fallbackReferralLink()).toBe(`${window.location.origin}/register`);
  });
});
