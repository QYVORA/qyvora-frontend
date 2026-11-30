import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

vi.mock('@/core/services/cp', () => ({
  EMPTY_CP_BALANCE: {
    success: false,
    balance: 0,
    confirmed: 0,
    pending: 0,
    status: 'syncing',
    dailyEarned: 0,
    dailyCap: 0,
    streak: 0,
    updatedAt: null,
  },
  fetchCpBalance: vi.fn(),
  fetchCpCatalog: vi.fn(),
  fetchCpEntitlements: vi.fn(),
  hasEntitlement: vi.fn(() => false),
  readCpReceipts: vi.fn(() => []),
  spendCp: vi.fn(),
  recordCpReceipt: vi.fn(),
}));

import {
  fetchCpBalance,
  fetchCpCatalog,
  fetchCpEntitlements,
  readCpReceipts,
} from '@/core/services/cp';
import { EMPTY_CP_BALANCE } from '@/core/services/cp';
import type { CpBalance, CpCatalogItem, CpEntitlement } from '@/core/services/responseSchemas';
import useCpWallet from '../useCpWallet';

const catalogItem: CpCatalogItem = {
  sku: 'hint:level2',
  title: 'Level 2 hint',
  description: 'A deeper hint',
  price: 25,
  kind: 'hint',
  resourceType: '',
  requiresResourceId: false,
};

const entitlement: CpEntitlement = {
  sku: 'hint:level2',
  resourceId: null,
  expiresAt: null,
};

const receipt = {
  type: 'purchase',
  points: -25,
  eventId: 'receipt-1',
  transactionId: null,
  sku: 'hint:level2',
  resourceId: null,
  at: '2026-01-01T00:00:00Z',
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(fetchCpCatalog).mockResolvedValue([catalogItem]);
  vi.mocked(fetchCpEntitlements).mockResolvedValue([entitlement]);
  const balance: CpBalance = { ...EMPTY_CP_BALANCE, success: true, balance: 120, confirmed: 120 };
  vi.mocked(fetchCpBalance).mockResolvedValue(balance);
  vi.mocked(readCpReceipts).mockReturnValue([receipt]);
});

describe('useCpWallet', () => {
  it('reports a successful load as ready', async () => {
    const { result } = renderHook(() => useCpWallet());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.status).toBe('ready');
    expect(result.current.catalog).toEqual([catalogItem]);
    expect(result.current.entitlements).toEqual([entitlement]);
    expect(result.current.balance.balance).toBe(120);
    expect(result.current.failedRegions).toEqual([]);
  });

  it('keeps loaded data and reports a partial failure', async () => {
    const { result } = renderHook(() => useCpWallet());
    await waitFor(() => expect(result.current.loading).toBe(false));

    vi.mocked(fetchCpCatalog).mockRejectedValueOnce(new Error('catalog offline'));
    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.catalog).toEqual([catalogItem]);
    expect(result.current.errors.catalog).toBe(true);
    expect(result.current.status).toBe('partial');
    expect(result.current.failedRegions).toContain('catalog');
  });

  it('reports an error instead of silently presenting empty data', async () => {
    vi.mocked(fetchCpCatalog).mockRejectedValue(new Error('catalog offline'));
    vi.mocked(fetchCpEntitlements).mockRejectedValue(new Error('entitlements offline'));
    vi.mocked(fetchCpBalance).mockRejectedValue(new Error('balance offline'));
    vi.mocked(readCpReceipts).mockImplementation(() => {
      throw new Error('storage offline');
    });

    const { result } = renderHook(() => useCpWallet());
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.status).toBe('error');
    expect(result.current.failedRegions).toEqual(['balance', 'catalog', 'entitlements', 'receipts']);
    expect(result.current.catalog).toEqual([]);
    expect(result.current.entitlements).toEqual([]);
  });
});
