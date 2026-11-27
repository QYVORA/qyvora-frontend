import React from 'react';
import { IconMarketplace } from '@/shared/components/icons';
import { AuthImage, Badge, Button } from '@/shared/components/ui';
import { Card, CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
import CpLogo from '@/shared/components/CpLogo';
import { cn } from '@/shared/utils/cn';
import type { ViewMode } from '@/shared/components/card-collection';

export interface MarketProduct {
  id: string;
  title: string;
  description: string;
  cpPrice: number;
  coverUrl: string;
  type: string;
}

interface ProductCardProps {
  product: MarketProduct;
  isLoggedIn: boolean;
  view: ViewMode;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, isLoggedIn, view }) => {
  const isExpanded = view === 'expanded';
  const cta = isLoggedIn ? (
    <Button to="/dashboard/marketplace" size="sm" className="shrink-0">
      View in Store
    </Button>
  ) : (
    <Button to="/login" size="sm" variant="secondary" className="shrink-0">
      Log In to Purchase
    </Button>
  );

  return (
    <Card
      as="article"
      className={cn(
        'group flex h-full min-w-0 flex-col overflow-hidden',
        isExpanded && 'sm:flex-row',
      )}
    >
      <div
        className={cn(
          'relative aspect-[16/9] w-full shrink-0 overflow-hidden border-border/50 bg-accent/5',
          isExpanded && 'sm:aspect-auto sm:w-40 sm:min-h-[120px] sm:border-r lg:w-48',
        )}
      >
        <AuthImage
          src={product.coverUrl}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 md:p-5">
        <CardHeader className="min-w-0 flex-col items-start gap-1">
          <Badge variant="accent" size="sm" icon={<IconMarketplace className="h-2.5 w-2.5" />} className="uppercase">
            Intelligence Asset
          </Badge>
          <h3 className={cn(
            'w-full min-w-0 text-sm font-bold leading-snug tracking-tight text-text-primary transition-colors group-hover:text-accent sm:text-base',
            isExpanded ? 'line-clamp-1' : 'line-clamp-2',
          )}
          >
            {product.title}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-text-muted">
            {product.description || 'Premium intelligence asset.'}
          </p>
        </CardHeader>
        <CardFooter className="pt-2">
          <CardMeta icon={<CpLogo className="h-4 w-4" />} className="min-w-0 font-mono text-sm font-bold text-text-primary">
            {Number(product.cpPrice || 0).toLocaleString()}
          </CardMeta>
          <span className="shrink-0">{cta}</span>
        </CardFooter>
      </div>
    </Card>
  );
};

export default ProductCard;
