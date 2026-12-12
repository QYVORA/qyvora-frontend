/**
 * Dialog — accessible modal built on Radix UI Dialog primitive.
 *
 * Handles focus trapping, Escape key, scroll lock, and ARIA automatically.
 * Styled to match the qyvora design system (bg-bg-card, border-border, accent).
 *
 * Usage:
 *   <Dialog open={open} onOpenChange={setOpen}>
 *     <DialogContent title="Edit Profile">
 *       ...your form...
 *     </DialogContent>
 *   </Dialog>
 *
 * Or with a trigger:
 *   <Dialog>
 *     <DialogTrigger asChild>
 *       <button className="btn-primary">Open</button>
 *     </DialogTrigger>
 *     <DialogContent title="Confirm">...</DialogContent>
 *   </Dialog>
 */

import React, { useState } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { IconX } from '../icons';
import { cn } from '../../utils/cn';
import Button from './Button';

// ── Re-export primitives you might need directly ─────────────────────────────
export const Dialog        = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose   = RadixDialog.Close;

// ── Overlay ───────────────────────────────────────────────────────────────────
const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof RadixDialog.Overlay>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Overlay>
>(({ className, ...props }, ref) => (
  <RadixDialog.Overlay
    ref={ref}
    className={cn(
      // Base
      'fixed inset-0 z-dialog bg-black/80',
      // Smooth fade animation with custom easing
      'data-[state=open]:animate-in data-[state=closed]:animate-out',
      'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
      className,
    )}
    {...props}
  />
));
DialogOverlay.displayName = 'DialogOverlay';

// ── Content ───────────────────────────────────────────────────────────────────
interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content> {
  /** Rendered as the visible heading and the accessible aria-label */
  title: string;
  /** Optional description shown below the title */
  description?: string;
  /** Hide the default close button */
  hideClose?: boolean;
  /** Max width class — defaults to max-w-md */
  maxWidth?: string;
  headerClassName?: string;
  titleClassName?: string;
  bodyClassName?: string;
  contentPadding?: boolean;
}

export const DialogContent = React.forwardRef<
  React.ElementRef<typeof RadixDialog.Content>,
  DialogContentProps
>(({
  className,
  title,
  description,
  hideClose,
  maxWidth = 'max-w-xl',
  headerClassName,
  titleClassName,
  bodyClassName,
  contentPadding = true,
  children,
  ...props
}, ref) => {
  return (
  <RadixDialog.Portal>
    <DialogOverlay />
    <RadixDialog.Content
      ref={ref}
      {...props}
      className={cn(
        // Position
        'fixed left-1/2 top-1/2 z-dialog-content -translate-x-1/2 -translate-y-1/2',
        // Size
        'w-[calc(100vw-2rem)] sm:w-[calc(100vw-4rem)]',
        'max-h-[calc(100svh-2rem)] sm:max-h-[calc(100svh-4rem)] flex flex-col',
        
        // Dynamic Max Widths
        maxWidth === 'max-w-sm' && 'sm:max-w-sm',
        maxWidth === 'max-w-md' && 'sm:max-w-md',
        maxWidth === 'max-w-lg' && 'sm:max-w-lg',
        maxWidth === 'max-w-xl' && 'sm:max-w-xl',
        maxWidth === 'max-w-2xl' && 'sm:max-w-2xl',
        maxWidth === 'max-w-3xl' && 'sm:max-w-3xl',
        maxWidth === 'max-w-4xl' && 'sm:max-w-4xl',
        maxWidth === 'max-w-5xl' && 'sm:max-w-5xl',
        maxWidth === 'max-w-6xl' && 'sm:max-w-6xl',
        maxWidth === 'max-w-7xl' && 'sm:max-w-7xl',
        !maxWidth.startsWith('max-w-') && maxWidth,

        // Surface — matches Card with refined styling
        'bg-surface border border-border rounded-2xl overflow-hidden',
        // Smooth spring-like animation
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        'data-[state=closed]:zoom-out-[0.98] data-[state=open]:zoom-in-[0.98]',
        'data-[state=closed]:slide-out-to-top-[2%] data-[state=open]:slide-in-from-top-[2%]',
        'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        className,
      )}
    >
      {/* Header — Fixed at top */}
      <div className={cn(
        'flex-none flex items-center gap-3 justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-border bg-surface-raised/50',
        headerClassName,
      )}>
        <RadixDialog.Title className={cn(
          'min-w-0 flex-1 break-words text-sm sm:text-base font-bold text-text-primary',
          titleClassName,
        )}>
          {title}
        </RadixDialog.Title>
        {!hideClose && (
          <RadixDialog.Close
            className="min-h-[44px] min-w-[44px] flex shrink-0 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-card transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            aria-label={"Close"}
          >
            <IconX size={18} />
          </RadixDialog.Close>
        )}
      </div>

      {/* Scrollable Area */}
      <div className="flex-1 overflow-y-auto min-h-0 overscroll-contain scroll-hover">
        {description ? (
          <RadixDialog.Description className="px-4 sm:px-6 pt-4 sm:pt-5 text-sm leading-relaxed text-text-muted">
            {description}
          </RadixDialog.Description>
        ) : (
          <RadixDialog.Description className="sr-only">{title}</RadixDialog.Description>
        )}

        {/* Body */}
        <div className={cn(
          contentPadding && 'p-4 sm:p-6',
          !description && contentPadding && 'pt-5 sm:pt-6',
          bodyClassName
        )}>
          {children}
        </div>
      </div>
    </RadixDialog.Content>
  </RadixDialog.Portal>
  );
});
DialogContent.displayName = 'DialogContent';

interface ModalFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalFooter: React.FC<ModalFooterProps> = ({ children, className }) => (
  <div className={cn(
    'flex-none border-t border-border-subtle bg-surface-raised/30 px-4 sm:px-6 py-3.5 sm:py-4',
    'flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end',
    '[&>*]:min-h-[44px] [&>*]:w-full sm:[&>*]:w-auto sm:[&>*]:min-w-[7rem]',
    className,
  )}>
    {children}
  </div>
);

// ── Confirm dialog — convenience wrapper for destructive confirmations ────────
interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<unknown>;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = (props) => {
  const {
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    destructive = false,
    onConfirm,
  } = props;
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch {
      return;
    } finally {
      setSubmitting(false);
    }
  };

  return (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent title={title} description={description} maxWidth="max-w-lg">
      <div className="flex gap-3">
        <DialogClose asChild>
          <Button variant="secondary" size="md" className="flex-1 !py-2.5 !rounded-md text-xs">
            {cancelLabel}
          </Button>
        </DialogClose>
        <Button
          variant={destructive ? 'danger' : 'primary'}
          size="md"
          loading={submitting}
          disabled={submitting}
          className="flex-1 !py-2.5 !rounded-md text-xs"
          onClick={() => { void handleConfirm(); }}
        >
          {confirmLabel}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
  );
};
