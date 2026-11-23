import React, { useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import Button from '@/shared/components/ui/Button';
import NotificationList from '@/shared/components/notifications/NotificationList';
import { useAnchoredPosition } from '@/shared/hooks/useAnchoredPosition';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/shared/lib/motion';
import { NotificationItem } from './types';

interface NotificationsDropdownProps {
  open: boolean;
  onClose: () => void;
  unreadCount: number;
  notifLoading: boolean;
  notificationsPreview: NotificationItem[];
  markAllNotificationsRead: () => void;
  anchorRef: RefObject<HTMLElement | null>;
}

const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({
  open,
  onClose,
  unreadCount,
  notifLoading,
  notificationsPreview,
  markAllNotificationsRead,
  anchorRef,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const position = useAnchoredPosition(anchorRef, panelRef, {
    align: 'end',
    enabled: open,
    width: 384,
    height: 448,
  });

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          data-notifications-panel
          initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: prefersReducedMotion ? 0 : MOTION_DURATION.fast, ease: MOTION_EASE.smooth }}
          style={position ?? undefined}
          role="dialog"
          aria-label="Notifications"
          className="fixed z-menu hidden w-96 max-w-[calc(100vw-1rem)] overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--elevation-raised)] md:block"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
            <div className="min-w-0">
              <h3 className="text-xs font-black uppercase tracking-widest text-text-primary">
                Notifications
              </h3>
              <p className="text-xs text-text-muted">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="min-h-[44px] whitespace-nowrap px-2 text-xs font-bold text-accent transition-colors duration-fast ease-smooth hover:text-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto p-3">
            <NotificationList
              dense
              items={notificationsPreview}
              loading={notifLoading}
              emptyTitle="No new notifications"
              emptyMessage="You're all caught up."
            />
          </div>

          <div className="border-t border-border-subtle px-3 py-2">
            <Button variant="ghost" size="sm" onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default NotificationsDropdown;
