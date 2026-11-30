import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EMPTY_ECONOMY_CONFIG,
  fetchEconomyConfig,
  isEconomyConfigAvailable,
  type EconomyConfig,
} from '@/core/services/economyConfig';

export interface UseEconomyConfigResult {
  config: EconomyConfig;
  loading: boolean;
  refreshing: boolean;
  error: boolean;
  available: boolean;
  refresh: () => Promise<void>;
}

export function useEconomyConfig(): UseEconomyConfigResult {
  const [config, setConfig] = useState<EconomyConfig>(EMPTY_ECONOMY_CONFIG);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const latestRequestRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    setRefreshing(true);
    try {
      const next = await fetchEconomyConfig();
      if (requestId !== latestRequestRef.current) return;
      setConfig(next);
      setError(false);
    } catch {
      if (requestId !== latestRequestRef.current) return;
      setError(true);
    } finally {
      if (requestId === latestRequestRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    config,
    loading,
    refreshing,
    error,
    available: !error && isEconomyConfigAvailable(config),
    refresh,
  };
}

export default useEconomyConfig;
