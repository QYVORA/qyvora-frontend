import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

import api from '@/core/services/api';
import {
  createCpTransfer,
  fetchCpBalance,
  fetchCpCatalog,
  fetchCpEntitlements,
  fetchCpLeaderboardV2,
  fetchCpShopItems,
  fetchCpTransfers,
  fetchPublicProfile,
  getCatalogPrice,
  getCpSpendErrorMessage,
  hasEntitlement,
  hintSku,
  isPaidLabScenario,
  labSku,
  purchaseCpShopItem,
  readCpReceipts,
  spendCp,
} from '@/core/services/cp';
import { fetchEconomyConfig } from '@/core/services/economyConfig';
import { fetchExamQuestions, submitExamAnswer } from '@/core/services/exams';

const apiGet = vi.mocked(api.get);
const apiPost = vi.mocked(api.post);

beforeEach(() => {
  apiGet.mockReset();
  apiPost.mockReset();
  localStorage.clear();
});

describe('CP helpers', () => {
  it('builds lab and hint SKUs only for paid scenarios', () => {
    expect(isPaidLabScenario('privesc-005')).toBe(true);
    expect(isPaidLabScenario('privesc')).toBe(false);
    expect(labSku('privesc-005')).toBe('private_lab');
    expect(labSku('privesc')).toBe('');
    expect(hintSku(2)).toBe('hint:level2');
    expect(hintSku(3)).toBe('hint:level3');
  });

  it('reads server prices and checks resource-scoped entitlements', () => {
    const catalog = [{ sku: 'private_lab', title: 'Lab', description: '', price: 25, kind: 'lab', resourceType: 'scenario', requiresResourceId: true }];
    const entitlements = [{ sku: 'private_lab', resourceId: 'privesc', expiresAt: null }];

    expect(getCatalogPrice(catalog, 'private_lab', 0)).toBe(25);
    expect(getCatalogPrice(catalog, 'lab:missing', 99)).toBe(99);
    expect(hasEntitlement(entitlements, 'private_lab', 'privesc')).toBe(true);
    expect(hasEntitlement(entitlements, 'private_lab', 'other')).toBe(false);
    expect(hasEntitlement(entitlements, 'hint:level2')).toBe(false);
    expect(hasEntitlement([{ sku: 'private_lab', resourceId: null, expiresAt: null }], 'private_lab', 'privesc')).toBe(false);
  });

  it('maps CP spend errors to actionable messages', () => {
    expect(getCpSpendErrorMessage({ response: { data: { code: 'balance_unavailable' } } })).toMatch(/temporarily unavailable/);
    expect(getCpSpendErrorMessage({ response: { data: { code: 'cp_sync_required' } } })).toMatch(/out of sync/);
    expect(getCpSpendErrorMessage({ response: { data: { code: 'invalid_lab_scenario' } } })).toMatch(/not available/);
    expect(getCpSpendErrorMessage({ response: { data: { code: 'insufficient_cp', error: 'Not enough CP' } } })).toBe('Not enough CP');
    expect(getCpSpendErrorMessage({ response: { data: { alreadyOwned: true } } })).toMatch(/No CP was spent/);
  });
});

describe('CP endpoint fallbacks', () => {
  it.each([{}, null])('returns safe values for malformed reads (%s)', async (payload) => {
    apiGet.mockResolvedValue({ data: payload });

    await expect(fetchCpCatalog({ force: true })).resolves.toEqual([]);
    await expect(fetchCpEntitlements()).resolves.toEqual([]);
    await expect(fetchCpBalance()).resolves.toMatchObject({ balance: 0, status: 'syncing' });
  });

  it('accepts backend response shapes', async () => {
    apiGet.mockResolvedValue({
      data: {
        success: true,
        balance: 25,
        items: [
          { sku: 'private_lab', title: 'Private lab', description: '', price: 25, kind: 'lab' },
        ],
      },
    });

    await expect(fetchCpCatalog({ force: true })).resolves.toMatchObject([
      { sku: 'private_lab', price: 25 },
    ]);
    await expect(fetchCpEntitlements()).resolves.toMatchObject([
      { sku: 'private_lab', expiresAt: null },
    ]);
    await expect(fetchCpBalance()).resolves.toMatchObject({ balance: 25, success: true });
  });

  it('reads entitlements from the items alias', async () => {
    apiGet.mockResolvedValue({
      data: {
        success: true,
        items: [{ sku: 'private_lab', resourceId: 'privesc', expiresAt: null }],
      },
    });

    await expect(fetchCpEntitlements()).resolves.toEqual([
      { sku: 'private_lab', resourceId: 'privesc', expiresAt: null },
    ]);
  });

  it('returns a failed spend result for a malformed response', async () => {
    apiPost.mockResolvedValue({ data: {} });

    await expect(spendCp('private_lab', 'privesc')).resolves.toEqual({
      success: false,
      alreadyOwned: false,
      balance: 0,
      entitlement: null,
      receipt: null,
    });
    expect(apiPost).toHaveBeenCalledWith('/cp/spend', { sku: 'private_lab', resourceId: 'privesc' });
  });

  it('posts the chosen SKU and stores a receipt on success', async () => {
    apiPost.mockResolvedValue({
        data: {
          success: true,
          alreadyOwned: true,
          balance: 20,
        entitlement: { sku: 'private_lab', resourceId: 'privesc', expiresAt: null },
        receipt: { type: 'spend', points: 5, eventId: 'evt-1' },
      },
    });

    const result = await spendCp('private_lab', 'privesc');

    expect(result.success).toBe(true);
    expect(result.alreadyOwned).toBe(true);
    expect(result.balance).toBe(20);
    expect(readCpReceipts()).toHaveLength(1);
    expect(readCpReceipts()[0]).toMatchObject({ sku: 'private_lab', resourceId: 'privesc', eventId: 'evt-1' });
  });
});

describe('CP economy endpoint fallbacks', () => {
  it.each([{}, null])('returns safe values for malformed economy reads (%s)', async (payload) => {
    apiGet.mockResolvedValue({ data: payload });

    await expect(fetchEconomyConfig()).resolves.toMatchObject({ taskBaseByDifficulty: {}, hintPrices: {} });
    await expect(fetchCpShopItems()).resolves.toEqual([]);
    await expect(fetchCpTransfers()).resolves.toEqual([]);
    await expect(fetchCpLeaderboardV2('weekly')).resolves.toEqual([]);
    await expect(fetchPublicProfile('missing')).resolves.toMatchObject({ handle: '', cpPoints: 0 });
  });

  it('normalizes server economy config values', async () => {
    apiGet.mockResolvedValue({
      data: {
        config: {
          version: '2026.1',
          taskBaseByDifficulty: { beginner: 2 },
          prices: { hints: { level2: 5 } },
          hintPenaltyRate: 0.25,
        },
      },
    });

    await expect(fetchEconomyConfig()).resolves.toMatchObject({
      version: '2026.1',
      taskBaseByDifficulty: { beginner: 2 },
      hintPrices: { level2: 5 },
      hintPenaltyRate: 0.25,
    });
  });

  it('normalizes public profile progression and completed rooms', async () => {
    apiGet.mockResolvedValue({
      data: {
        handle: 'operator',
        cpPoints: 12,
        progression: {
          points: 12,
          tierId: 'operator',
          rank: 'rank-4',
          next: { id: 'expert', name: 'Expert', points: 20 },
          prev: null,
          pointsToNext: 8,
          progress: 0.6,
          capped: false,
        },
        learn: {
          completedRooms: [{ roomId: '1', title: 'Recon' }],
        },
      },
    });

    await expect(fetchPublicProfile('operator')).resolves.toMatchObject({
      handle: 'operator',
      cpPoints: 12,
      progression: { rank: 'rank-4', tierId: 'operator' },
      learn: { completedRooms: [{ roomId: 1, title: 'Recon' }] },
    });
  });

  it('posts shop purchases and transfers with idempotency keys', async () => {
    apiPost.mockResolvedValue({ data: {} });

    await expect(purchaseCpShopItem('cosmetic:badge', { idempotencyKey: 'purchase-1' }))
      .resolves.toMatchObject({ success: false });
    expect(apiPost).toHaveBeenCalledWith('/cp/shop/purchase', {
      sku: 'cosmetic:badge',
      idempotencyKey: 'purchase-1',
    });

    await expect(createCpTransfer('operator', 10, { note: 'thanks', idempotencyKey: 'transfer-1' }))
      .resolves.toMatchObject({ success: false });
    expect(apiPost).toHaveBeenCalledWith('/cp/transfers', {
      toHandle: 'operator',
      amount: 10,
      note: 'thanks',
      idempotencyKey: 'transfer-1',
    });
  });
});

describe('exam endpoint fallbacks', () => {
  it.each([{}, null])('returns no questions for a malformed exam response (%s)', async (payload) => {
    apiGet.mockResolvedValue({ data: payload });

    await expect(fetchExamQuestions('a/b')).resolves.toEqual({ success: false, questions: [] });
    expect(apiGet).toHaveBeenCalledWith('/student/exams/a%2Fb');
  });

  it('reads exam questions from the items alias', async () => {
    apiGet.mockResolvedValue({
      data: {
        success: true,
        items: [{ id: 'q1', prompt: 'pwd?', type: 'command', hint: '', order: 1 }],
      },
    });

    await expect(fetchExamQuestions('201')).resolves.toEqual({
      success: true,
      questions: [{ id: 'q1', prompt: 'pwd?', type: 'command', hint: '', order: 1 }],
    });
  });

  it('returns a failed answer result for a malformed response', async () => {
    apiPost.mockResolvedValue({ data: {} });

    await expect(submitExamAnswer('a/b', 'q-1', 'ls')).resolves.toEqual({
      success: false,
      correct: false,
      completed: false,
    });
    expect(apiPost).toHaveBeenCalledWith('/student/exams/a%2Fb/answer', { questionId: 'q-1', answer: 'ls' });
  });
});
