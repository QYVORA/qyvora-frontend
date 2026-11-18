import { useState } from 'react';
import Button from '@/shared/components/ui/Button';
import { ConfirmDialog } from '@/shared/components/ui/Dialog';
import { spendCp, type CpSpendResult } from '@/core/services/cp';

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
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const insufficient = typeof balance === 'number' && balance < price;

  const handleConfirm = async () => {
    setPending(true);
    setFeedback(null);
    try {
      const result = await spendCp(sku, resourceId);
      setFeedback(
        result.success
          ? { ok: true, message: `Purchased for ${price} CP.` }
          : { ok: false, message: 'Purchase failed. Check your balance and try again.' },
      );
      if (result.success) onPurchased?.(result);
    } catch {
      setFeedback({ ok: false, message: 'Purchase failed. Check your balance and try again.' });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={className}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={disabled || insufficient || pending || price <= 0}
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
      {insufficient && (
        <p className="mt-1 type-meta text-text-muted">Need {price - balance} more CP</p>
      )}
      {feedback && (
        <p
          role="status"
          className="mt-1 text-xs leading-5 text-text-secondary"
        >
          {feedback.message}
        </p>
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
