import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '@/core/contexts/ToastContext';
import {
  fetchCpBalance,
  fetchCpCatalog,
  fetchCpEntitlements,
  getCatalogPrice,
  hasEntitlement,
  labSku,
  spendCp,
} from '@/core/services/cp';
import type { CpCatalogItem, CpEntitlement } from '@/core/services/responseSchemas';

const useLabAccess = () => {
  const { addToast } = useToast();
  const [entitlements, setEntitlements] = useState<CpEntitlement[]>([]);
  const [catalog, setCatalog] = useState<CpCatalogItem[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    const [items, owned, currentBalance] = await Promise.all([
      fetchCpCatalog().catch(() => []),
      fetchCpEntitlements().catch(() => []),
      fetchCpBalance().catch(() => 0),
    ]);
    setCatalog(items);
    setEntitlements(owned);
    setBalance(currentBalance);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const purchased = useMemo(
    () => new Set(entitlements.map((entitlement) => entitlement.sku)),
    [entitlements],
  );

  const getLabPrice = useCallback(
    (scenarioId: string) => getCatalogPrice(catalog, labSku(scenarioId)),
    [catalog],
  );

  const isLocked = useCallback(
    (scenarioId: string) => {
      const sku = labSku(scenarioId);
      if (!catalog.some((item) => item.sku === sku)) return false;
      return !hasEntitlement(entitlements, sku, scenarioId);
    },
    [catalog, entitlements],
  );

  const purchaseLab = useCallback(
    async (scenarioId: string, labId: string): Promise<boolean> => {
      const sku = labSku(scenarioId);
      const price = getLabPrice(scenarioId);
      if (price <= 0) {
        addToast('This lab has no server price yet. Try again later.', 'error');
        return false;
      }
      const confirmed = typeof window === 'undefined'
        ? false
        : window.confirm(`Unlock this private lab for ${price} CP? Your balance is ${balance} CP.`);
      if (!confirmed) return false;

      try {
        const result = await spendCp(sku, scenarioId || labId);
        if (!result.success) {
          addToast('Unlock failed. Check your balance and try again.', 'error');
          return false;
        }
        setBalance(result.balance);
        if (result.entitlement) {
          const entitlement = result.entitlement;
          setEntitlements((prev) => [
            ...prev.filter((item) => item.sku !== entitlement.sku || item.resourceId !== entitlement.resourceId),
            entitlement,
          ]);
        } else {
          await refetch();
        }
        addToast(`Lab unlocked for ${price} CP.`, 'success');
        return true;
      } catch {
        addToast('Unlock failed. Check your connection and try again.', 'error');
        return false;
      }
    },
    [addToast, balance, getLabPrice, refetch],
  );

  return {
    purchased,
    entitlements,
    catalog,
    balance,
    loading,
    isLocked,
    getLabPrice,
    purchaseLab,
    refetch,
  };
};

export default useLabAccess;
