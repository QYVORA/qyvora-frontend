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
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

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
  const prefersReducedMotion = useReducedMotion();
  const animate = (className: string) => (prefersReducedMotion ? '' : className);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-loader flex flex-col items-center justify-center gap-8 bg-bg px-4"
    >
      <span className="sr-only">Loading QYVORA</span>

      <div className="relative flex h-24 w-24 items-center justify-center md:h-28 md:w-28">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-border-subtle"
        />
        <span
          aria-hidden="true"
          className={`absolute inset-0 ${animate('qyvora-loader-orbit')}`}
        >
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
        </span>
        <QyvoraMark
          aria-hidden="true"
          color="var(--color-accent)"
          className={`h-12 w-12 md:h-14 md:w-14 ${animate('qyvora-loader-mark')}`}
        />
      </div>

      <span
        aria-hidden="true"
        className="relative block h-0.5 w-40 overflow-hidden rounded-full bg-border-subtle md:w-48"
      >
        <span
          className={`absolute inset-y-0 left-0 w-1/3 rounded-full bg-accent ${animate('qyvora-loader-bar')}`}
        />
      </span>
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
