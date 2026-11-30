import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchCpLeaderboardV2,
  fetchCpShopItems,
  fetchCpTransfers,
} from '@/core/services/cp';
import type {
  CpLeaderboardV2Entry,
  CpShopItem,
  CpTransfer,
} from '@/core/services/responseSchemas';

interface ListState<T> {
  items: T[];
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
}

function useRemoteList<T>(load: () => Promise<T[]>): ListState<T> {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const latestRequestRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    setLoading(true);
    try {
      const next = await load();
      if (requestId !== latestRequestRef.current) return;
      setItems(next);
      setError(false);
    } catch {
      if (requestId !== latestRequestRef.current) return;
      setItems([]);
      setError(true);
    } finally {
      if (requestId === latestRequestRef.current) setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { items, loading, error, refresh };
}

export function useCpShopItems(): ListState<CpShopItem> {
  return useRemoteList(fetchCpShopItems);
}

export function useCpTransfers(): ListState<CpTransfer> {
  return useRemoteList(fetchCpTransfers);
}

export function useCpEarnedLeaderboard(period: 'weekly' | 'all'): ListState<CpLeaderboardV2Entry> {
  const load = useCallback(() => fetchCpLeaderboardV2(period), [period]);
  return useRemoteList(load);
}

export default useCpShopItems;
