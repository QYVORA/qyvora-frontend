import { z } from 'zod';
import request from './request';
import {
  cpBalanceResponseSchema,
  cpCatalogResponseSchema,
  cpEntitlementsResponseSchema,
  cpLeaderboardV2ResponseSchema,
  cpReceiptSchema,
  cpShopItemsResponseSchema,
  cpShopPurchaseResponseSchema,
  cpSpendResponseSchema,
  cpTransferCreateResponseSchema,
  cpTransfersResponseSchema,
  publicProfileResponseSchema,
  type CpBalance,
  type CpCatalogItem,
  type CpEntitlement,
  type CpLeaderboardV2Entry,
  type CpReceipt,
  type CpShopItem,
  type CpShopPurchaseResponse,
  type CpTransfer,
  type CpTransferCreateResponse,
  type PublicProfileResponse,
} from './responseSchemas';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';

export type { CpBalance } from './responseSchemas';

const RECEIPTS_KEY = 'qyvora_cp_receipts_v1';
const CATALOG_TTL_MS = 60_000;

const storedReceiptSchema = cpReceiptSchema.extend({
  sku: z.string(),
  resourceId: z.string().nullable(),
  at: z.string(),
});

export type CpReceiptRecord = z.infer<typeof storedReceiptSchema>;
export type CpSpendResult = {
  success: boolean;
  alreadyOwned: boolean;
  balance: number;
  entitlement: CpEntitlement | null;
  receipt: CpReceipt | null;
};

export const EMPTY_CP_BALANCE: CpBalance = {
  success: false,
  balance: 0,
  confirmed: 0,
  pending: 0,
  status: 'syncing',
  dailyEarned: 0,
  dailyCap: 0,
  streak: 0,
  updatedAt: null,
};

function cpBalanceFromNumber(value: unknown, previous: CpBalance = EMPTY_CP_BALANCE): CpBalance {
  const balance = typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
  return {
    ...previous,
    success: true,
    balance,
    confirmed: balance,
    pending: 0,
    status: 'confirmed',
  };
}

export function updateCpBalance(
  previous: CpBalance,
  balance: number | CpBalance,
): CpBalance {
  return typeof balance === 'number'
    ? cpBalanceFromNumber(balance, previous)
    : normalizeCpBalance(balance, previous);
}

export function normalizeCpBalance(
  value: CpBalance,
  previous: CpBalance = EMPTY_CP_BALANCE,
): CpBalance {
  const hasLegacyConfirmed = value.confirmed === 0 && value.pending === 0;
  const confirmed = hasLegacyConfirmed ? value.balance : value.confirmed;
  return {
    ...previous,
    ...value,
    confirmed,
    balance: value.balance > 0 ? value.balance : confirmed,
    status: value.status || 'syncing',
  };
}

export const PAID_LAB_SCENARIOS = new Set([
  'privesc-005',
  'privesc-009',
  'privesc-010',
  'sqli-time-1',
  'wac-bola-1',
  'api-ssrf-1',
]);

let catalogCache: { at: number; items: CpCatalogItem[] } | null = null;

export function isPaidLabScenario(scenarioId: string): boolean {
  return PAID_LAB_SCENARIOS.has(scenarioId);
}

export function labSku(scenarioId: string): string {
  return isPaidLabScenario(scenarioId) ? 'private_lab' : '';
}

export function hintSku(level: 2 | 3): string {
  return `hint:level${level}`;
}

export function getCpSpendErrorMessage(error: unknown, fallback = 'Unlock failed. Try again.'): string {
  if (!error || typeof error !== 'object') return fallback;
  const source = error as {
    message?: unknown;
    response?: { data?: { code?: unknown; error?: unknown; alreadyOwned?: unknown } };
  };
  const data = source.response?.data;
  const code = typeof data?.code === 'string' ? data.code : '';
  const apiMessage = typeof data?.error === 'string' && data.error.trim() ? data.error : undefined;
  const fallbackMessage = typeof source.message === 'string' && source.message.trim() ? source.message : fallback;

  if (data?.alreadyOwned === true || code === 'already_owned' || code === 'alreadyOwned') {
    return 'You already own this unlock. No CP was spent.';
  }
  const messages: Partial<Record<string, string>> = {
    balance_unavailable: 'CP balance is temporarily unavailable. Try again in a moment.',
    cp_sync_required: 'Your CP balance is out of sync. Refresh the page and try again.',
    invalid_lab_scenario: 'This lab unlock is not available. Refresh the lab list and try again.',
    insufficient_cp: apiMessage || 'You do not have enough CP for this unlock.',
  };
  return messages[code] ?? apiMessage ?? fallbackMessage;
}

export function getCatalogPrice(items: CpCatalogItem[], sku: string, fallback = 0): number {
  return items.find((item) => item.sku === sku)?.price ?? fallback;
}

export function hasEntitlement(
  items: CpEntitlement[],
  sku: string,
  resourceId?: string,
): boolean {
  return items.some(
    (item) =>
      item.sku === sku &&
      (resourceId === undefined || item.resourceId === resourceId),
  );
}

export function readCpReceipts(): CpReceiptRecord[] {
  return readStoredJson(RECEIPTS_KEY, z.array(storedReceiptSchema), []);
}

export function recordCpReceipt(record: CpReceiptRecord): void {
  writeStoredJson(RECEIPTS_KEY, [record, ...readCpReceipts()].slice(0, 50));
}

export async function fetchCpCatalog(options?: { force?: boolean }): Promise<CpCatalogItem[]> {
  if (!options?.force && catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) {
    return catalogCache.items;
  }
  const response = await request.get<z.infer<typeof cpCatalogResponseSchema>>('/cp/catalog');
  const items = response.data.items;
  catalogCache = { at: Date.now(), items };
  return items;
}

export async function fetchCpEntitlements(): Promise<CpEntitlement[]> {
  const response = await request.get<z.infer<typeof cpEntitlementsResponseSchema>>('/cp/entitlements');
  return response.data.entitlements.length > 0 ? response.data.entitlements : response.data.items;
}

export async function fetchCpBalance(): Promise<CpBalance> {
  const response = await request.get<z.infer<typeof cpBalanceResponseSchema>>('/cp/balance');
  return normalizeCpBalance(response.data);
}

export async function fetchCpShopItems(): Promise<CpShopItem[]> {
  const response = await request.get<z.infer<typeof cpShopItemsResponseSchema>>('/cp/shop/items');
  const data = response.data;
  const items = data.items.length > 0 ? data.items : data.products;
  return items.length > 0 ? items : data.data;
}

export async function purchaseCpShopItem(
  sku: string,
  options: { resourceId?: string; idempotencyKey?: string } = {},
): Promise<CpShopPurchaseResponse> {
  const response = await request.post<z.infer<typeof cpShopPurchaseResponseSchema>>(
    '/cp/shop/purchase',
    {
      sku,
      ...(options.resourceId ? { resourceId: options.resourceId } : {}),
      ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : {}),
    },
  );
  const data = response.data;
  if (data.success && data.receipt) {
    recordCpReceipt({
      ...data.receipt,
      sku,
      resourceId: options.resourceId ?? data.entitlement?.resourceId ?? null,
      at: new Date().toISOString(),
    });
  }
  return data;
}

export async function fetchCpTransfers(): Promise<CpTransfer[]> {
  const response = await request.get<z.infer<typeof cpTransfersResponseSchema>>('/cp/transfers');
  const data = response.data;
  const items = data.items.length > 0 ? data.items : data.transfers;
  return items.length > 0 ? items : data.data;
}

export async function createCpTransfer(
  toHandle: string,
  amount: number,
  options: { note?: string; idempotencyKey?: string } = {},
): Promise<CpTransferCreateResponse> {
  const response = await request.post<z.infer<typeof cpTransferCreateResponseSchema>>(
    '/cp/transfers',
    {
      toHandle,
      amount,
      ...(options.note ? { note: options.note } : {}),
      ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : {}),
    },
  );
  return response.data;
}

export async function fetchCpLeaderboardV2(
  period: 'weekly' | 'all',
): Promise<CpLeaderboardV2Entry[]> {
  const response = await request.get<z.infer<typeof cpLeaderboardV2ResponseSchema>>(
    `/public/leaderboard-v2?period=${period}&type=earned`,
  );
  const data = response.data;
  const entries = data.entries.length > 0 ? data.entries : data.leaderboard;
  if (entries.length > 0) {
    return entries.map((entry) => ({
      ...entry,
      hackerHandle: entry.hackerHandle || entry.handle || entry.name,
    }));
  }
  const users = data.users.length > 0 ? data.users : data.items;
  return users.map((entry) => ({
    ...entry,
    hackerHandle: entry.hackerHandle || entry.handle || entry.name,
  }));
}

export async function fetchPublicProfile(handle: string): Promise<PublicProfileResponse> {
  const response = await request.get<z.infer<typeof publicProfileResponseSchema>>(
    `/public/profiles/${encodeURIComponent(handle)}`,
  );
  return response.data;
}

export async function spendCp(sku: string, resourceId?: string): Promise<CpSpendResult> {
  const response = await request.post<z.infer<typeof cpSpendResponseSchema>>('/cp/spend', {
    sku,
    ...(resourceId ? { resourceId } : {}),
  });
  const data = response.data;
  if (data.success !== true) {
    return {
      success: false,
      alreadyOwned: false,
      balance: data.balance,
      entitlement: null,
      receipt: null,
    };
  }

  if (data.receipt) {
    recordCpReceipt({
      ...data.receipt,
      sku,
      resourceId: resourceId ?? data.entitlement?.resourceId ?? null,
      at: new Date().toISOString(),
    });
  }

  return {
    success: true,
    alreadyOwned: data.alreadyOwned,
    balance: data.balance,
    entitlement: data.entitlement ?? null,
    receipt: data.receipt ?? null,
  };
}
