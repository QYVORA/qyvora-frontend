import { Check } from 'lucide-react';
import { Badge } from '@/shared/components/ui';
import { Card, CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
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
    <Card as="article" className="flex h-full min-w-0 flex-col gap-3 p-[var(--app-card-pad)]">
      <CardHeader className="min-w-0 flex-wrap gap-2">
        <Badge variant="default" size="sm" className="shrink-0">
          {item.resourceType || item.kind || 'item'}
        </Badge>
        {owned && (
          <Badge variant="accent" size="sm" icon={<Check className="h-3 w-3" />} className="shrink-0">
            Owned
          </Badge>
        )}
      </CardHeader>
      <h3 className="min-w-0 truncate text-base font-medium text-text-primary">{item.title}</h3>
      <p className="min-w-0 text-sm leading-6 text-text-secondary">{item.description}</p>
      <CardFooter className="min-w-0 pt-2">
        <CardMeta icon={<CpLogo className="h-4 w-4" alt="" />} className="min-w-0 text-sm font-medium text-text-primary">
          {item.price} CP
        </CardMeta>
        <span className="shrink-0">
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
        </span>
      </CardFooter>
    </Card>
  );
}

export default CpCatalogItemCard;
