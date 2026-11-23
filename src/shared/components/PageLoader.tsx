import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import QyvoraMark from '@/shared/components/brand/QyvoraMark';

const DELAYED_LOADER_MS = 140;

type RegisterPageGate = (id: string, ready: boolean) => () => void;

const PageLoadingContext = createContext<RegisterPageGate | null>(null);

const usePageGate = (ready: boolean) => {
  const register = useContext(PageLoadingContext);
  const id = useId();

  useLayoutEffect(() => {
    if (!register) return undefined;
    return register(id, ready);
  }, [id, ready, register]);
};

export const PageLoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const [gates, setGates] = useState<Partial<Record<string, Record<string, boolean>>>>({});

  const register = useCallback<RegisterPageGate>(
    (id, ready) => {
      setGates((previous) => ({
        ...previous,
        [pathname]: { ...(previous[pathname] ?? {}), [id]: ready },
      }));

      return () => {
        setGates((previous) => {
          const next = { ...previous };
          const current = { ...(next[pathname] ?? {}) };
          delete current[id];
          if (Object.keys(current).length > 0) next[pathname] = current;
          else delete next[pathname];
          return next;
        });
      };
    },
    [pathname],
  );

  const routeGates = gates[pathname];
  const ready = Boolean(routeGates && Object.values(routeGates).every(Boolean));

  const value = useMemo(() => register, [register]);

  return (
    <PageLoadingContext.Provider value={value}>
      {!ready && <DelayedPageLoader />}
      {children}
    </PageLoadingContext.Provider>
  );
};

export const usePageDataReady = (ready: boolean) => {
  usePageGate(ready);
};

export const PageRouteReady = () => {
  usePageGate(true);
  return null;
};

export const PageReadySignal = () => {
  usePageGate(true);
  return null;
};

const PageLoader: React.FC = () => {
  const rawId = useId();
  const gradientId = `qyvora-loader-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const metallicDefs = (
    <linearGradient id={gradientId} className="loader-metallic" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="var(--color-text-primary)" stopOpacity="0" />
      <stop offset="50%" stopColor="var(--color-text-primary)" stopOpacity="0.6" />
      <stop offset="100%" stopColor="var(--color-text-primary)" stopOpacity="0" />
    </linearGradient>
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-loader flex items-center justify-center bg-bg"
    >
      <span className="sr-only">Loading QYVORA</span>
      <div className="relative flex h-32 w-32 items-center justify-center md:h-40 md:w-40">
        <QyvoraMark
          aria-hidden="true"
          color="var(--color-accent)"
          opacity={0.72}
          className="h-full w-full"
        />
        <QyvoraMark
          aria-hidden="true"
          color={`url(#${gradientId})`}
          defs={metallicDefs}
          opacity={0.85}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>
    </div>
  );
};

export const DelayedPageLoader: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setShow(true), DELAYED_LOADER_MS);
    return () => window.clearTimeout(timeout);
  }, []);

  return show ? <PageLoader /> : null;
};

export default PageLoader;
