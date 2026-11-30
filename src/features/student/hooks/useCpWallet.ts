import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  EMPTY_CP_BALANCE,
  fetchCpBalance,
  fetchCpCatalog,
  fetchCpEntitlements,
  hasEntitlement,
  readCpReceipts,
  spendCp,
  updateCpBalance,
  type CpBalance,
  type CpReceiptRecord,
  type CpSpendResult,
} from '@/core/services/cp';
import type { CpCatalogItem, CpEntitlement } from '@/core/services/responseSchemas';

export type CpWalletRegion = 'balance' | 'catalog' | 'entitlements' | 'receipts';
export type CpWalletErrors = Record<CpWalletRegion, boolean>;
export type CpWalletStatus = 'loading' | 'ready' | 'partial' | 'error';

const REGIONS: CpWalletRegion[] = ['balance', 'catalog', 'entitlements', 'receipts'];

const NO_ERRORS: CpWalletErrors = {
  balance: false,
  catalog: false,
  entitlements: false,
  receipts: false,
};

export function useCpWallet() {
  const [balance, setBalance] = useState<CpBalance>(EMPTY_CP_BALANCE);
  const [catalog, setCatalog] = useState<CpCatalogItem[]>([]);
  const [entitlements, setEntitlements] = useState<CpEntitlement[]>([]);
  const [receipts, setReceipts] = useState<CpReceiptRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errors, setErrors] = useState<CpWalletErrors>(NO_ERRORS);
  const [loadedRegions, setLoadedRegions] = useState<CpWalletErrors>(NO_ERRORS);
  const latestRequestRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    setRefreshing(true);

    const [catalogResult, entitlementsResult, balanceResult] = await Promise.allSettled([
      fetchCpCatalog(),
      fetchCpEntitlements(),
      fetchCpBalance(),
    ]);

    let nextReceipts: CpReceiptRecord[] | null = null;
    try {
      nextReceipts = readCpReceipts();
    } catch {
      nextReceipts = null;
    }

    if (requestId !== latestRequestRef.current) return;

    const nextErrors: CpWalletErrors = {
      catalog: catalogResult.status === 'rejected',
      entitlements: entitlementsResult.status === 'rejected',
      balance: balanceResult.status === 'rejected',
      receipts: nextReceipts === null,
    };

    if (catalogResult.status === 'fulfilled') setCatalog(catalogResult.value);
    if (entitlementsResult.status === 'fulfilled') setEntitlements(entitlementsResult.value);
    if (balanceResult.status === 'fulfilled') setBalance(balanceResult.value);
    if (nextReceipts !== null) setReceipts(nextReceipts);

    setLoadedRegions((previous) => ({
      catalog: previous.catalog || catalogResult.status === 'fulfilled',
      entitlements: previous.entitlements || entitlementsResult.status === 'fulfilled',
      balance: previous.balance || balanceResult.status === 'fulfilled',
      receipts: previous.receipts || nextReceipts !== null,
    }));
    setErrors(nextErrors);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const purchase = useCallback(async (sku: string, resourceId?: string): Promise<CpSpendResult> => {
    const result = await spendCp(sku, resourceId);
    if (result.success) {
      setBalance((previous) => updateCpBalance(previous, result.balance));
      await refresh();
    }
    return result;
  }, [refresh]);

  const isOwned = useCallback(
    (sku: string, resourceId?: string) => hasEntitlement(entitlements, sku, resourceId),
    [entitlements],
  );

  const failedRegions = useMemo(
    () => REGIONS.filter((region) => errors[region]),
    [errors],
  );
  const hasLoadedData = useMemo(
    () => REGIONS.some((region) => loadedRegions[region]),
    [loadedRegions],
  );
  const status: CpWalletStatus = loading
    ? 'loading'
    : failedRegions.length === 0
      ? 'ready'
      : hasLoadedData
        ? 'partial'
        : 'error';

  return {
    balance,
    catalog,
    entitlements,
    receipts,
    loading,
    refreshing,
    errors,
    status,
    failedRegions,
    refresh,
    purchase,
    isOwned,
  };
}

export default useCpWallet;
