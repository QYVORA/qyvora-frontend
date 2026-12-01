import { describe, expect, it } from 'vitest';
import {
  PREMIUM_LAB_PRICES,
  getPremiumLabId,
  getPremiumLabScenarioCount,
  getPremiumLabScenarioPrice,
  getPremiumLabStartingPrice,
  isPremiumLab,
  isPremiumLabScenario,
} from '../labPricing';

describe('premium lab pricing', () => {
  it('uses the existing scenario price table as the canonical source', () => {
    expect(PREMIUM_LAB_PRICES['privesc-005']).toBe(150);
    expect(PREMIUM_LAB_PRICES['sqli-time-1']).toBe(200);
    expect(PREMIUM_LAB_PRICES['kc-web-1']).toBe(300);
  });

  it('maps paid scenarios back to discovery Lab ids', () => {
    expect(getPremiumLabId('privesc-005')).toBe('privesc');
    expect(getPremiumLabId('pwd-crack-multi-hash')).toBe('passwords');
    expect(getPremiumLabId('sqli-second-1')).toBe('sqli');
    expect(getPremiumLabId('wac-bola-1')).toBe('web-access-control');
    expect(getPremiumLabId('api-ssrf-1')).toBe('api-security');
    expect(getPremiumLabId('not-a-lab')).toBeNull();
  });

  it('derives premium Lab labels from priced scenarios', () => {
    expect(isPremiumLab('killchain')).toBe(true);
    expect(isPremiumLab('automation')).toBe(false);
    expect(getPremiumLabStartingPrice('privesc')).toBe(150);
    expect(getPremiumLabStartingPrice('killchain')).toBe(300);
    expect(getPremiumLabScenarioCount('passwords')).toBe(2);
    expect(getPremiumLabStartingPrice('automation')).toBeNull();
  });

  it('validates scenario prices', () => {
    expect(isPremiumLabScenario('sqli-time-1')).toBe(true);
    expect(isPremiumLabScenario('sqli-union-1')).toBe(false);
    expect(getPremiumLabScenarioPrice('api-ssrf-1')).toBe(200);
    expect(getPremiumLabScenarioPrice('api-other')).toBeNull();
  });
});
