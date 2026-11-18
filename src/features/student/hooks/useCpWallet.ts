import { useCallback, useEffect, useState } from 'react';
import {
  fetchCpBalance,
  fetchCpCatalog,
  fetchCpEntitlements,
  hasEntitlement,
  readCpReceipts,
  spendCp,
  type CpReceiptRecord,
  type CpSpendResult,
} from '@/core/services/cp';
import type { CpCatalogItem, CpEntitlement } from '@/core/services/responseSchemas';

export function useCpWallet() {
  const [balance, setBalance] = useState(0);
  const [catalog, setCatalog] = useState<CpCatalogItem[]>([]);
  const [entitlements, setEntitlements] = useState<CpEntitlement[]>([]);
  const [receipts, setReceipts] = useState<CpReceiptRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [items, owned, currentBalance] = await Promise.all([
      fetchCpCatalog().catch(() => []),
      fetchCpEntitlements().catch(() => []),
      fetchCpBalance().catch(() => 0),
    ]);
    setCatalog(items);
    setEntitlements(owned);
    setBalance(currentBalance);
    setReceipts(readCpReceipts());
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const purchase = useCallback(async (sku: string, resourceId?: string): Promise<CpSpendResult> => {
    const result = await spendCp(sku, resourceId);
    if (result.success) {
      setBalance(result.balance);
      await refresh();
    }
    return result;
  }, [refresh]);

  const isOwned = useCallback(
    (sku: string, resourceId?: string) => hasEntitlement(entitlements, sku, resourceId),
    [entitlements],
  );

  return { balance, catalog, entitlements, receipts, loading, refresh, purchase, isOwned };
}

export default useCpWallet;
