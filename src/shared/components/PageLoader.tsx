import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react';

const DELAY_MS = 140;

type Register = (id: string, ready: boolean) => () => void;

const PageLoadingContext = createContext<Register | null>(null);

export const PageLoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [gates, setGates] = useState<Record<string, boolean>>({});

  const register = useCallback<Register>((id, ready) => {
    setGates((prev) => ({ ...prev, [id]: ready }));

    return () =>
      setGates((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
  }, []);

  const states = Object.values(gates);
  const ready = states.length > 0 && states.every(Boolean);

  return (
    <PageLoadingContext.Provider value={register}>
      {!ready && <DelayedPageLoader />}
      {children}
    </PageLoadingContext.Provider>
  );
};

export const usePageDataReady = (ready: boolean) => {
  const register = useContext(PageLoadingContext);
  const id = useId();

  useLayoutEffect(() => register?.(id, ready), [id, ready, register]);
};

export const PageRouteReady = () => {
  usePageDataReady(true);
  return null;
};

export const PageReadySignal = PageRouteReady;

const PageLoader: React.FC = () => (
  <div role="status" className="fixed inset-0 z-loader flex items-center justify-center bg-bg">
    <span
      aria-hidden="true"
      className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-accent motion-reduce:animate-none"
    />
    <span className="sr-only">Loading</span>
  </div>
);

export const DelayedPageLoader: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setShow(true), DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, []);

  return show ? <PageLoader /> : null;
};

export default PageLoader;