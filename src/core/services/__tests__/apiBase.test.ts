import { describe, expect, it } from 'vitest';
import {
  DEV_API_BASE,
  PRODUCTION_API_BASE,
  normalizeApiBase,
} from '@/core/services/apiBase';

describe('normalizeApiBase', () => {
  it('keeps a valid root-relative API path', () => {
    expect(normalizeApiBase('/api', true)).toBe('/api');
    expect(normalizeApiBase('/api/', false)).toBe('/api');
  });

  it('keeps a valid absolute API URL and trims trailing slashes', () => {
    expect(normalizeApiBase('https://api.qyvora.org/api/', true)).toBe(
      'https://api.qyvora.org/api',
    );
  });

  it('rejects a masked secret and falls back per environment', () => {
    expect(normalizeApiBase('****************/api', true)).toBe(PRODUCTION_API_BASE);
    expect(normalizeApiBase('****************/api', false)).toBe(DEV_API_BASE);
  });

  it('rejects empty, placeholder and malformed values', () => {
    expect(normalizeApiBase('', true)).toBe(PRODUCTION_API_BASE);
    expect(normalizeApiBase(undefined, false)).toBe(DEV_API_BASE);
    expect(normalizeApiBase('undefined', true)).toBe(PRODUCTION_API_BASE);
    expect(normalizeApiBase('null', true)).toBe(PRODUCTION_API_BASE);
    expect(normalizeApiBase('api.qyvora.org/api', true)).toBe(PRODUCTION_API_BASE);
    expect(normalizeApiBase('//api.qyvora.org/api', true)).toBe(PRODUCTION_API_BASE);
  });

  it('trims surrounding whitespace and quotes', () => {
    expect(normalizeApiBase('  "https://api.qyvora.org/api"  ', true)).toBe(
      'https://api.qyvora.org/api',
    );
  });
});
