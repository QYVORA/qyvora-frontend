import { describe, expect, it } from 'vitest';
import {
  BETA_PRODUCT_GROUPS,
  PUBLIC_BETA_PRODUCTS,
  getBetaFrameworkProduct,
} from '../registry';

describe('beta product registry', () => {
  it('exposes only BETA products for beta discovery', () => {
    expect(PUBLIC_BETA_PRODUCTS.length).toBeGreaterThan(0);
    expect(PUBLIC_BETA_PRODUCTS.every((product) => product.status === 'BETA')).toBe(true);
    expect(PUBLIC_BETA_PRODUCTS.some((product) => product.slug === 'qyvora-ai')).toBe(true);
    expect(PUBLIC_BETA_PRODUCTS.some((product) => product.slug === 'anansi')).toBe(false);
    expect(PUBLIC_BETA_PRODUCTS.some((product) => product.slug === 'analytics-tool')).toBe(false);
  });

  it('keeps every beta group free of available products', () => {
    expect(BETA_PRODUCT_GROUPS.length).toBeGreaterThan(0);
    for (const group of BETA_PRODUCT_GROUPS) {
      expect(group.products.every((product) => product.status === 'BETA')).toBe(true);
    }
  });

  it('resolves beta frameworks while excluding available frameworks', () => {
    expect(getBetaFrameworkProduct('aksum')?.status).toBe('BETA');
    expect(getBetaFrameworkProduct('anansi')).toBeUndefined();
  });
});
