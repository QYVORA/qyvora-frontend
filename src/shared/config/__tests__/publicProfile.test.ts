import { describe, expect, it } from 'vitest';
import {
  isPublicHandleFormatValid,
  isPublicHandleLinkable,
  isReservedPublicHandle,
  normalizePublicHandle,
  publicProfileHref,
  publicProfilePath,
} from '../publicProfile';

describe('public profile handles', () => {
  it('normalizes handles from legacy and encoded routes', () => {
    expect(normalizePublicHandle('@Ada_Lovelace')).toBe('ada_lovelace');
    expect(normalizePublicHandle('%40Operator')).toBe('operator');
    expect(publicProfilePath('@Operator')).toBe('/@operator');
  });

  it('rejects invalid and reserved handles', () => {
    expect(isPublicHandleFormatValid('ada_lovelace')).toBe(true);
    expect(isPublicHandleFormatValid('a b')).toBe(false);
    expect(isReservedPublicHandle('dashboard')).toBe(true);
    expect(isReservedPublicHandle('ada_lovelace')).toBe(false);
  });

  it('only builds public profile links for linkable handles', () => {
    expect(isPublicHandleLinkable('@Ada_Lovelace')).toBe(true);
    expect(isPublicHandleLinkable('alhassan osman')).toBe(false);
    expect(isPublicHandleLinkable('')).toBe(false);
    expect(isPublicHandleLinkable('dashboard')).toBe(false);
    expect(publicProfileHref('@Ada')).toBe('/@ada');
    expect(publicProfileHref('alhassan osman')).toBeNull();
    expect(publicProfileHref('')).toBeNull();
  });
});
