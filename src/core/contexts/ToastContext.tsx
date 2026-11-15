/**
 * ToastContext.tsx
 *
 * Application-wide notification ("toast") system.
 *
 * UX contract:
 * - Each toast has a visible, 44px dismiss control — dismissal never depends
 *   on guessing that the background is clickable or on swiping.
 * - Hovering or focusing a toast pauses its countdown; leaving resumes it.
 * - A progress bar shows the remaining time, so the toast never disappears
 *   while the user is still reading.
 * - Toasts can also be dismissed by swiping horizontally or pressing Escape
 *   while focus is inside the toast.
 * - The stack is capped and duplicate messages are replaced, so a burst of
 *   events cannot cover the page.
 * - Optional title/action let callers offer a next step (e.g. "View", "Undo").
 *
 * Usage: wrap the app root with <ToastProvider> and call addToast() from
 * any descendant via the `useToast()` hook.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Optional bold heading shown above the message. */
  title?: string;
  /** Override the automatic duration (clamped to 3s–15s). */
  duration?: number;
  /** Optional follow-up action rendered as a link-style button. */
  action?: ToastAction;
  /** Stable id — adding the same id replaces the existing toast. */
  id?: string;
  /** Replace an existing toast with the same type/message/title. Default true. */
  dedupe?: boolean;
}

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  title?: string;
  duration: number;
  action?: ToastAction;
}

/** Public API exposed to consumers via useToast(). */
interface ToastContextType {
  /**
   * Push a new notification into the toast stack.
   * @param message - Human-readable message to display.
   * @param type    - Visual severity: 'success' | 'error' | 'info' | 'warning'
   * @param options - Optional title, duration, action, id and dedupe flag.
   * @returns The id of the created toast.
   */
  addToast: (message: string, type: ToastType, options?: ToastOptions) => string;
  /** Remove one toast by id. */
  removeToast: (id: string) => void;
  /** Remove every visible toast immediately. Useful across auth transitions. */
  clearToasts: () => void;
}

const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 4000,
  info: 5000,
  warning: 6000,
  error: 8000,
};

const MIN_DURATION_MS = 3000;
const MAX_DURATION_MS = 15000;
const MAX_TOASTS = 4;
const SWIPE_DISMISS_PX = 84;

const TOAST_META: Record<
  ToastType,
  {
    icon: React.ReactNode;
    iconClassName: string;
    progressClassName: string;
  }
> = {
  success: {
    icon: <CheckCircle2 size={18} aria-hidden="true" />,
    iconClassName: 'border-semantic-success/25 bg-semantic-success/10 text-semantic-success',
    progressClassName: 'bg-semantic-success',
  },
  error: {
    icon: <AlertOctagon size={18} aria-hidden="true" />,
    iconClassName: 'border-semantic-danger/25 bg-semantic-danger/10 text-semantic-danger',
    progressClassName: 'bg-semantic-danger',
  },
  warning: {
    icon: <AlertTriangle size={18} aria-hidden="true" />,
    iconClassName: 'border-semantic-warning/25 bg-semantic-warning/10 text-semantic-warning',
    progressClassName: 'bg-semantic-warning',
  },
  info: {
    icon: <Info size={18} aria-hidden="true" />,
    iconClassName: 'border-semantic-info/25 bg-semantic-info/10 text-semantic-info',
    progressClassName: 'bg-semantic-info',
  },
};

// ─── Context creation ─────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextType | undefined>(undefined);

// ─── Toast item ───────────────────────────────────────────────────────────────

interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
  prefersReducedMotion: boolean;
}

/**
 * A single toast. Owns its countdown so hover/focus can pause and resume it
 * without re-rendering the whole provider.
 */
const ToastItem = React.memo<ToastItemProps>(({ toast, onDismiss, prefersReducedMotion }) => {
  const meta = TOAST_META[toast.type];
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(toast.duration);
  const startedAtRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const schedule = useCallback(() => {
    clearTimer();
    startedAtRef.current = Date.now();
    timeoutRef.current = setTimeout(() => onDismiss(toast.id), remainingRef.current);
  }, [clearTimer, onDismiss, toast.id]);

  useEffect(() => {
    remainingRef.current = toast.duration;
    schedule();
    return clearTimer;
  }, [schedule, clearTimer, toast]);

  const pause = useCallback(() => {
    if (timeoutRef.current === null) return;
    clearTimer();
    remainingRef.current = Math.max(
      0,
      remainingRef.current - (Date.now() - startedAtRef.current),
    );
    setPaused(true);
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (timeoutRef.current !== null) return;
    if (remainingRef.current <= 0) {
      onDismiss(toast.id);
      return;
    }
    setPaused(false);
    startedAtRef.current = Date.now();
    timeoutRef.current = setTimeout(() => onDismiss(toast.id), remainingRef.current);
  }, [onDismiss, toast.id]);

  const syncPause = useCallback(() => {
    if (hoveredRef.current || focusedRef.current) {
      pause();
    } else {
      resume();
    }
  }, [pause, resume]);

  const handleBlur = useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        focusedRef.current = false;
        syncPause();
      }
    },
    [syncPause],
  );

  const handleAction = useCallback(() => {
    try {
      toast.action?.onClick();
    } finally {
      onDismiss(toast.id);
    }
  }, [onDismiss, toast.action, toast.id]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onDismiss(toast.id);
      }
    },
    [onDismiss, toast.id],
  );

  return (
    <motion.div
      initial={
        prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
      transition={{
        duration: prefersReducedMotion ? 0.12 : 0.22,
        ease: [0.22, 1, 0.36, 1],
      }}
      drag={prefersReducedMotion ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.16}
      dragMomentum={false}
      onDragStart={pause}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) >= SWIPE_DISMISS_PX) {
          onDismiss(toast.id);
        } else {
          syncPause();
        }
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          hoveredRef.current = true;
          syncPause();
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          hoveredRef.current = false;
          syncPause();
        }
      }}
      onFocusCapture={() => {
        focusedRef.current = true;
        syncPause();
      }}
      onBlurCapture={handleBlur}
      onKeyDown={handleKeyDown}
      className="pointer-events-auto relative w-full overflow-hidden rounded-2xl border border-border-subtle bg-surface-raised shadow-[var(--elevation-raised)]"
      role={toast.type === 'error' ? 'alert' : 'status'}
      data-toast-type={toast.type}
    >
      <div className="flex items-start gap-3 p-4 pr-3">
        <span
          className={cn(
            'mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-md border',
            meta.iconClassName,
          )}
        >
          {meta.icon}
        </span>

        <div className="min-w-0 flex-1 py-0.5">
          {toast.title && (
            <p className="break-words text-sm font-semibold leading-5 text-text-primary">
              {toast.title}
            </p>
          )}
          <p
            className={cn(
              'break-words text-sm leading-5',
              toast.title ? 'mt-0.5 text-text-secondary' : 'font-medium text-text-primary',
            )}
          >
            {toast.message}
          </p>
          {toast.action && (
            <button
              type="button"
              onClick={handleAction}
              className="-ml-2 mt-1 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-semibold text-accent transition-colors hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {toast.action.label}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="-mr-1 -mt-1 flex min-h-[44px] min-w-[44px] flex-none items-center justify-center gap-1.5 rounded-md px-2 text-text-tertiary transition-colors hover:bg-surface hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3"
          aria-label="Dismiss notification"
          title="Dismiss"
        >
          <X size={18} aria-hidden="true" />
          <span className="hidden text-xs font-medium sm:inline">Dismiss</span>
        </button>
      </div>

      {!prefersReducedMotion && (
        <span
          className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-border-subtle/40"
          aria-hidden="true"
        >
          <span
            className={cn('block h-full origin-left', meta.progressClassName)}
            style={{
              animationName: 'toast-countdown',
              animationDuration: `${toast.duration}ms`,
              animationTimingFunction: 'linear',
              animationFillMode: 'forwards',
              animationPlayState: paused ? 'paused' : 'running',
            }}
          />
        </span>
      )}
    </motion.div>
  );
});

ToastItem.displayName = 'ToastItem';

// ─── Provider ─────────────────────────────────────────────────────────────────

/**
 * ToastProvider — owns the list of active toasts and renders them as a fixed
 * overlay stack. The stack is portalled to document.body so ancestor overflow
 * or transforms can never clip it.
 */
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  const addToast = useCallback(
    (message: string, type: ToastType, options?: ToastOptions): string => {
      const text = String(message).trim();
      const id = options?.id || Math.random().toString(36).slice(2, 11);
      if (!text) return id;

      const requestedDuration = options?.duration ?? DEFAULT_DURATION[type];
      const duration = Math.min(
        Math.max(Number.isFinite(requestedDuration) ? requestedDuration : 5000, MIN_DURATION_MS),
        MAX_DURATION_MS,
      );

      const next: Toast = {
        id,
        message: text,
        type,
        title: options?.title?.trim() || undefined,
        duration,
        action: options?.action,
      };

      setToasts((prev) => {
        const dedupe = options?.dedupe !== false;
        const withoutDuplicate = prev.filter(
          (toast) =>
            toast.id !== id &&
            !(
              dedupe &&
              toast.type === next.type &&
              toast.message === next.message &&
              toast.title === next.title
            ),
        );
        return [...withoutDuplicate, next].slice(-MAX_TOASTS);
      });

      return id;
    },
    [],
  );

  const contextValue = useMemo(
    () => ({ addToast, removeToast, clearToasts }),
    [addToast, removeToast, clearToasts],
  );

  const region = (
    <div
      className="pointer-events-none fixed left-3 right-3 top-[calc(env(safe-area-inset-top,0px)+5rem)] z-[500] flex flex-col items-stretch gap-2.5 sm:left-auto sm:right-6 sm:top-[calc(env(safe-area-inset-top,0px)+6rem)] sm:w-[22rem]"
      role="region"
      aria-label="Notifications"
    >
      {toasts.length > 1 && (
        <button
          type="button"
          onClick={clearToasts}
          className="pointer-events-auto min-h-[44px] self-end rounded-md border border-border-subtle bg-surface-raised px-3 text-xs font-medium text-text-secondary transition-colors hover:bg-surface hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Clear all
        </button>
      )}

      <div
        className="flex flex-col gap-2.5"
        aria-live="polite"
        aria-relevant="additions text"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onDismiss={removeToast}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {typeof document !== 'undefined' ? createPortal(region, document.body) : null}
    </ToastContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * useToast — access the addToast action from any component inside ToastProvider.
 *
 * Throws a descriptive error if called outside the provider tree so
 * misconfigured component trees fail loudly during development.
 *
 * @example
 *   const { addToast } = useToast();
 *   addToast('Saved successfully', 'success');
 */
export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
