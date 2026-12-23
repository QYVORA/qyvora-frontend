import { describe, expect, it } from 'vitest';
import { readReferralCode } from './referralCode';

describe('readReferralCode', () => {
  it('returns a valid referral code', () => {
    expect(readReferralCode('?ref=ABC-1234')).toBe('ABC-1234');
  });

  it('trims surrounding whitespace before validating', () => {
    expect(readReferralCode('?ref=%20XY9K%20')).toBe('XY9K');
  });

  it('rejects a code that is too short', () => {
    expect(readReferralCode('?ref=abc')).toBeUndefined();
  });

  it('rejects a code that is too long', () => {
    expect(readReferralCode(`?ref=${'a'.repeat(33)}`)).toBeUndefined();
  });

  it('rejects illegal characters', () => {
    expect(readReferralCode('?ref=abc$def')).toBeUndefined();
    expect(readReferralCode('?ref=hello world')).toBeUndefined();
    expect(readReferralCode('?ref=ref_code')).toBeUndefined();
    expect(readReferralCode('?ref=%3Cscript%3E')).toBeUndefined();
  });

  it('returns undefined when the ref param is missing', () => {
    expect(readReferralCode('?redirect=%2Fdashboard')).toBeUndefined();
    expect(readReferralCode('')).toBeUndefined();
  });

  it('returns undefined when the ref param is empty', () => {
    expect(readReferralCode('?ref=')).toBeUndefined();
  });

  it('decodes encoded values before validating', () => {
    expect(readReferralCode('?ref=AB%2DCD')).toBe('AB-CD');
    expect(readReferralCode('?ref=AB%20CD')).toBeUndefined();
  });

  it('reads the first ref param when several are present', () => {
    expect(readReferralCode('?ref=GOOD1&ref=bad')).toBe('GOOD1');
  });
});
