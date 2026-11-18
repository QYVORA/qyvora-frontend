import { z } from 'zod';
import request from './request';
import {
  cpBalanceResponseSchema,
  cpCatalogResponseSchema,
  cpEntitlementsResponseSchema,
  cpReceiptSchema,
  cpSpendResponseSchema,
  type CpCatalogItem,
  type CpEntitlement,
  type CpReceipt,
} from './responseSchemas';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';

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
  balance: number;
  entitlement: CpEntitlement | null;
  receipt: CpReceipt | null;
};

let catalogCache: { at: number; items: CpCatalogItem[] } | null = null;

export function labSku(_scenarioId: string): string {
  return 'private_lab';
}

export function hintSku(level: 2 | 3): string {
  return `hint:level${level}`;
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
      (resourceId === undefined || item.resourceId === null || item.resourceId === resourceId),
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

export async function fetchCpBalance(): Promise<number> {
  const response = await request.get<z.infer<typeof cpBalanceResponseSchema>>('/cp/balance');
  return response.data.balance;
}

export async function spendCp(sku: string, resourceId?: string): Promise<CpSpendResult> {
  const response = await request.post<z.infer<typeof cpSpendResponseSchema>>('/cp/spend', {
    sku,
    ...(resourceId ? { resourceId } : {}),
  });
  const data = response.data;
  if (data.success !== true) {
    return { success: false, balance: data.balance, entitlement: null, receipt: null };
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
    balance: data.balance,
    entitlement: data.entitlement ?? null,
    receipt: data.receipt ?? null,
  };
}
