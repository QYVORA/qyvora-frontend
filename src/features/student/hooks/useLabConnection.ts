import { useState, useCallback, useEffect, useRef } from 'react';
import request from '../../../core/services/request';
import type { LabConnectionState } from '../data/simulations';
import { asArray, asRecord } from '@/shared/utils/safeData';

interface ApiErrorDetails {
  status?: unknown;
  apiMessage?: string;
}

const getApiErrorDetails = (error: unknown): ApiErrorDetails => {
  if (typeof error !== 'object' || error === null || !('response' in error)) return {};
  const response = error.response;
  if (typeof response !== 'object' || response === null) return {};

  const details: ApiErrorDetails = {};
  if ('status' in response) details.status = response.status;
  if (!('data' in response)) return details;
  const data = response.data;
  if (
    typeof data === 'object' &&
    data !== null &&
    'error' in data &&
    typeof data.error === 'string'
  ) {
    details.apiMessage = data.error;
  }
  return details;
};

interface UseLabConnectionReturn {
  connection: LabConnectionState | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connect: (labId: string, scenarioId: string) => Promise<void>;
  disconnect: () => Promise<void>;
  updateProgress: (command?: string, chapterId?: string) => Promise<void>;
}

export function useLabConnection(): UseLabConnectionReturn {
  const [connection, setConnection] = useState<LabConnectionState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const connectionRef = useRef<LabConnectionState | null>(null);

  useEffect(() => {
    connectionRef.current = connection;
  }, [connection]);

  useEffect(() => {
    let cancelled = false;
    const checkExistingConnection = async () => {
      try {
        const { data } = await request.get('/student/labs/connections');
        if (cancelled) return;
        const active = asArray<Record<string, unknown>>(asRecord(data).connections).at(0);
        if (active) {
          setConnection({
            connectionId: String(active.connectionId || ''),
            targetIp: String(active.targetIp || ''),
            expiresAt: String(active.expiresAt || ''),
            commandsRun: asArray<string>(active.commandsRun),
            chaptersCompleted: asArray<string>(active.chaptersCompleted),
            currentChapterId: String(active.currentChapterId || ''),
          });
        }
      } catch {
        // No active connection
      }
    };
    checkExistingConnection();
    return () => { cancelled = true; };
  }, []);

  const connect = useCallback(async (labId: string, scenarioId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await request.post('/student/labs/connect', { labId, scenarioId });
      const payload = asRecord(data);
      setConnection({
        connectionId: String(payload.connectionId || ''),
        targetIp: String(payload.targetIp || ''),
        expiresAt: String(payload.expiresAt || ''),
        commandsRun: [],
        chaptersCompleted: [],
        currentChapterId: '',
      });
    } catch (err: unknown) {
      setError(getApiErrorDetails(err).apiMessage || 'Failed to connect');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    const conn = connectionRef.current;
    if (!conn) return;
    setIsLoading(true);
    setError(null);
    try {
      await request.post('/student/labs/disconnect', {
        connectionId: conn.connectionId,
      });
      setConnection(null);
    } catch (err: unknown) {
      const { status, apiMessage } = getApiErrorDetails(err);
      if (status === 404 || status === 410) {
        setConnection(null);
        return;
      }
      setError(apiMessage || 'Failed to disconnect');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProgress = useCallback(
    async (command?: string, chapterId?: string) => {
      const conn = connectionRef.current;
      if (!conn) return;
      try {
        const { data } = await request.put('/student/labs/progress', {
          connectionId: conn.connectionId,
          command,
          chapterId,
        });
        const payload = asRecord(data);
        setConnection((prev) =>
          prev
            ? {
                ...prev,
                commandsRun: asArray<string>(payload.commandsRun),
                chaptersCompleted: asArray<string>(payload.chaptersCompleted),
                currentChapterId: String(payload.currentChapterId || ''),
              }
            : prev
        );
      } catch (err: unknown) {
        const { status } = getApiErrorDetails(err);
        if (status === 404 || status === 410) {
          setConnection(null);
        }
      }
    },
    []
  );

  return {
    connection,
    isConnected: !!connection,
    isLoading,
    error,
    connect,
    disconnect,
    updateProgress,
  };
}

export default useLabConnection;
