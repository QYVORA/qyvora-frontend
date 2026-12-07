import React from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { cn } from '../../utils/cn';

interface BottomSheetContentProps extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content> {
  ariaLabel: string;
}

export const BottomSheet: React.FC<React.ComponentPropsWithoutRef<typeof RadixDialog.Root>> = ({
  children,
  ...props
}) => <RadixDialog.Root {...props}>{children}</RadixDialog.Root>;

export const BottomSheetContent = React.forwardRef<
  React.ElementRef<typeof RadixDialog.Content>,
  BottomSheetContentProps
>(({ className, ariaLabel, children, ...props }, ref) => (
  <RadixDialog.Portal>
    <RadixDialog.Overlay
      className={cn(
        'fixed inset-0 z-sheet-overlay lg:hidden bg-black/80',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
      )}
    />
    <RadixDialog.Content
      ref={ref}
      aria-label={ariaLabel}
      className={cn(
        'fixed bottom-0 left-0 right-0 z-sheet lg:hidden',
        'bg-surface border-t border-border rounded-t-3xl max-h-[85svh] overflow-y-auto',
        'outline-none',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:slide-out-to-bottom-[100%] data-[state=open]:slide-in-from-bottom-[100%]',
        'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        className,
      )}
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1rem)' }}
      {...props}
    >
      {/* Pull indicator */}
      <div className="sticky top-0 z-10 flex justify-center bg-surface pt-3 pb-2">
        <div className="h-1 w-12 rounded-full bg-border" aria-hidden="true" />
      </div>
      <RadixDialog.Title className="sr-only">{ariaLabel}</RadixDialog.Title>
      {children}
    </RadixDialog.Content>
  </RadixDialog.Portal>
));
BottomSheetContent.displayName = 'BottomSheetContent';

export const BottomSheetClose = RadixDialog.Close;
