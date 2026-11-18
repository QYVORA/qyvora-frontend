import { Check } from 'lucide-react';
import { Card } from '@/shared/components/ui/Card';
import CpLogo from '@/shared/components/CpLogo';
import type { CpSpendResult } from '@/core/services/cp';
import type { CpCatalogItem } from '@/core/services/responseSchemas';
import CpPurchaseButton from './CpPurchaseButton';

interface CpCatalogItemCardProps {
  item: CpCatalogItem;
  owned: boolean;
  balance: number;
  onPurchased: (result: CpSpendResult) => void;
}

export function CpCatalogItemCard({ item, owned, balance, onPurchased }: CpCatalogItemCardProps) {
  return (
    <Card as="article" className="flex h-full flex-col gap-3 p-[var(--app-card-pad)]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="type-meta rounded-md border border-border-subtle bg-surface-raised px-2 py-1 text-text-secondary">
          {item.resourceType || item.kind || 'item'}
        </span>
        {owned && (
          <span className="type-meta inline-flex items-center gap-1 rounded-md bg-accent/10 px-2 py-1 text-accent">
            <Check className="h-3 w-3" aria-hidden="true" />
            Owned
          </span>
        )}
      </div>
      <h3 className="text-base font-medium text-text-primary">{item.title}</h3>
      <p className="text-sm leading-6 text-text-secondary">{item.description}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-primary">
          <CpLogo className="h-4 w-4" alt="" />
          {item.price} CP
        </span>
        {owned ? (
          <span className="type-meta text-accent">In your inventory</span>
        ) : (
          <CpPurchaseButton
            sku={item.sku}
            price={item.price}
            balance={balance}
            label="Buy"
            confirmDescription={`Spend ${item.price} CP on ${item.title}? Your price and balance are checked by the server.`}
            onPurchased={onPurchased}
          />
        )}
      </div>
    </Card>
  );
}

export default CpCatalogItemCard;
