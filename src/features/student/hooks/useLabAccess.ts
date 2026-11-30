import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '@/core/contexts/ToastContext';
import {
  EMPTY_CP_BALANCE,
  fetchCpBalance,
  fetchCpCatalog,
  fetchCpEntitlements,
  getCatalogPrice,
  getCpSpendErrorMessage,
  hasEntitlement,
  isPaidLabScenario,
  labSku,
  spendCp,
  updateCpBalance,
  type CpBalance,
} from '@/core/services/cp';
import type { CpCatalogItem, CpEntitlement } from '@/core/services/responseSchemas';

const useLabAccess = () => {
  const { addToast } = useToast();
  const [entitlements, setEntitlements] = useState<CpEntitlement[]>([]);
  const [catalog, setCatalog] = useState<CpCatalogItem[]>([]);
  const [balance, setBalance] = useState<CpBalance>(EMPTY_CP_BALANCE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [purchasingLabs, setPurchasingLabs] = useState<Set<string>>(new Set());
  const purchasingRef = useRef<Set<string>>(new Set());

  const refetch = useCallback(async () => {
    try {
      const [items, owned, currentBalance] = await Promise.all([
        fetchCpCatalog(),
        fetchCpEntitlements(),
        fetchCpBalance(),
      ]);
      setCatalog(items);
      setEntitlements(owned);
      setBalance(currentBalance);
      setLoadError(false);
    } catch {
      setCatalog([]);
      setEntitlements([]);
      setBalance(EMPTY_CP_BALANCE);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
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
      if (!isPaidLabScenario(scenarioId)) return false;
      if (loadError) return true;
      const sku = labSku(scenarioId);
      if (!sku || !catalog.some((item) => item.sku === sku)) return true;
      return !hasEntitlement(entitlements, sku, scenarioId);
    },
    [catalog, entitlements, loadError],
  );

  const isPurchasingLab = useCallback(
    (scenarioId: string, labId = '') => {
      const resourceId = scenarioId || labId;
      return purchasingLabs.has(`private_lab:${resourceId}`);
    },
    [purchasingLabs],
  );

  const purchaseLab = useCallback(
    async (scenarioId: string, labId: string): Promise<boolean> => {
      if (!isPaidLabScenario(scenarioId)) {
        addToast('This lab is free. No CP is required.', 'info');
        return true;
      }
      if (loadError) {
        addToast('Could not verify your CP access. Refresh the page and try again.', 'error');
        return false;
      }

      const sku = labSku(scenarioId);
      const resourceId = scenarioId || labId;
      const purchaseKey = `private_lab:${resourceId}`;
      if (purchasingRef.current.has(purchaseKey)) return false;
      if (hasEntitlement(entitlements, sku, resourceId)) return true;

      const price = getLabPrice(scenarioId);
      if (price <= 0) {
        addToast('This lab has no server price yet. Try again later.', 'error');
        return false;
      }

      purchasingRef.current.add(purchaseKey);
      setPurchasingLabs((prev) => new Set(prev).add(purchaseKey));
      try {
        const result = await spendCp(sku, resourceId);
        if (!result.success) {
          addToast('Unlock failed. Try again.', 'error');
          return false;
        }
        setBalance((previous) => updateCpBalance(previous, result.balance));
        if (result.entitlement) {
          const entitlement = result.entitlement;
          setEntitlements((prev) => [
            ...prev.filter((item) => item.sku !== entitlement.sku || item.resourceId !== entitlement.resourceId),
            entitlement,
          ]);
        } else {
          await refetch();
        }
        addToast(
          result.alreadyOwned
            ? 'Already unlocked. No CP was spent.'
            : `Lab unlocked for ${price} CP.`,
          'success',
        );
        return true;
      } catch (error) {
        addToast(getCpSpendErrorMessage(error, 'Unlock failed. Check your connection and try again.'), 'error');
        return false;
      } finally {
        purchasingRef.current.delete(purchaseKey);
        setPurchasingLabs((prev) => {
          const next = new Set(prev);
          next.delete(purchaseKey);
          return next;
        });
      }
    },
    [addToast, entitlements, getLabPrice, loadError, refetch],
  );

  return {
    purchased,
    entitlements,
    catalog,
    balance: balance.balance,
    loading,
    loadError,
    isLocked,
    isPaidLab: isPaidLabScenario,
    isPurchasingLab,
    getLabPrice,
    purchaseLab,
    refetch,
  };
};

export default useLabAccess;
