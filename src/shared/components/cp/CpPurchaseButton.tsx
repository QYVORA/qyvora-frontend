import { useRef, useState } from 'react';
import Button from '@/shared/components/ui/Button';
import { ConfirmDialog } from '@/shared/components/ui/Dialog';
import { Notice, type NoticeType } from '@/shared/components/ui';
import { formatCpValue } from '@/shared/components/domain/CpAmount';
import { getCpSpendErrorMessage, spendCp, type CpSpendResult } from '@/core/services/cp';

interface CpPurchaseButtonProps {
  sku: string;
  resourceId?: string;
  price: number;
  label?: string;
  balance?: number;
  confirmDescription?: string;
  onPurchased?: (result: CpSpendResult) => void;
  className?: string;
  disabled?: boolean;
}

export function CpPurchaseButton({
  sku,
  resourceId,
  price,
  label = 'Unlock',
  balance,
  confirmDescription,
  onPurchased,
  className,
  disabled = false,
}: CpPurchaseButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const [feedback, setFeedback] = useState<{ type: NoticeType; message: string } | null>(null);

  const insufficient = typeof balance === 'number' && balance < price;

  const handleConfirm = async () => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setFeedback(null);
    try {
      const result = await spendCp(sku, resourceId);
      setFeedback(
        result.success
          ? {
              type: result.alreadyOwned ? 'info' : 'success',
              message: result.alreadyOwned
                ? 'Already unlocked. No CP was spent.'
                : `Purchased for ${price} CP.`,
            }
          : { type: 'error', message: 'Purchase failed. Check your balance and try again.' },
      );
      if (result.success) onPurchased?.(result);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getCpSpendErrorMessage(error, 'Purchase failed. Check your balance and try again.'),
      });
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  return (
    <div className={className}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="min-h-[48px]"
        disabled={disabled || insufficient || pending || price <= 0}
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
      {insufficient && (
        <p className="mt-1 type-meta break-words text-text-muted">
          Need {formatCpValue(price - balance)} more CP
        </p>
      )}
      {feedback && (
        <Notice type={feedback.type} className="mt-2">
          {feedback.message}
        </Notice>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={label}
        description={confirmDescription ?? `Spend ${price} CP to unlock this item? The balance check and price are handled by the server.`}
        confirmLabel={pending ? 'Processing…' : `Spend ${price} CP`}
        cancelLabel="Cancel"
        onConfirm={() => { void handleConfirm(); }}
      />
    </div>
  );
}

export default CpPurchaseButton;
