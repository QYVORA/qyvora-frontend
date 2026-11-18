import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

import api from '@/core/services/api';
import {
  fetchCpBalance,
  fetchCpCatalog,
  fetchCpEntitlements,
  getCatalogPrice,
  hasEntitlement,
  hintSku,
  labSku,
  readCpReceipts,
  spendCp,
} from '@/core/services/cp';
import { fetchExamQuestions, submitExamAnswer } from '@/core/services/exams';

const apiGet = vi.mocked(api.get);
const apiPost = vi.mocked(api.post);

beforeEach(() => {
  apiGet.mockReset();
  apiPost.mockReset();
  localStorage.clear();
});

describe('CP helpers', () => {
  it('builds lab and hint SKUs', () => {
    expect(labSku('privesc')).toBe('private_lab');
    expect(hintSku(2)).toBe('hint:level2');
    expect(hintSku(3)).toBe('hint:level3');
  });

  it('reads server prices and checks resource-scoped entitlements', () => {
    const catalog = [{ sku: 'private_lab', title: 'Lab', description: '', price: 25, kind: 'lab', resourceType: 'scenario' }];
    const entitlements = [{ sku: 'private_lab', resourceId: 'privesc', expiresAt: null }];

    expect(getCatalogPrice(catalog, 'private_lab', 0)).toBe(25);
    expect(getCatalogPrice(catalog, 'lab:missing', 99)).toBe(99);
    expect(hasEntitlement(entitlements, 'private_lab', 'privesc')).toBe(true);
    expect(hasEntitlement(entitlements, 'private_lab', 'other')).toBe(false);
    expect(hasEntitlement(entitlements, 'hint:level2')).toBe(false);
  });
});

describe('CP endpoint fallbacks', () => {
  it.each([{}, null])('returns safe values for malformed reads (%s)', async (payload) => {
    apiGet.mockResolvedValue({ data: payload });

    await expect(fetchCpCatalog({ force: true })).resolves.toEqual([]);
    await expect(fetchCpEntitlements()).resolves.toEqual([]);
    await expect(fetchCpBalance()).resolves.toBe(0);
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
    await expect(fetchCpBalance()).resolves.toBe(25);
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
        balance: 20,
        entitlement: { sku: 'private_lab', resourceId: 'privesc', expiresAt: null },
        receipt: { type: 'spend', points: 5, eventId: 'evt-1' },
      },
    });

    const result = await spendCp('private_lab', 'privesc');

    expect(result.success).toBe(true);
    expect(result.balance).toBe(20);
    expect(readCpReceipts()).toHaveLength(1);
    expect(readCpReceipts()[0]).toMatchObject({ sku: 'private_lab', resourceId: 'privesc', eventId: 'evt-1' });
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
