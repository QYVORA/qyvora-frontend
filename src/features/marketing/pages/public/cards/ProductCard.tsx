import React from 'react';
import { IconMarketplace } from '@/shared/components/icons';
import { AuthImage, Badge, Button } from '@/shared/components/ui';
import { CardMeta, MediaCard } from '@/shared/components/ui/card';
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
    <MediaCard
      className={cn(
        'group h-full min-w-0',
        isExpanded && 'sm:flex-row',
      )}
      media={
        <div
          className={cn(
            'relative aspect-[16/9] w-full shrink-0 overflow-hidden border-border-subtle bg-canvas',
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
      }
      badge={
        <Badge variant="accent" size="sm" icon={<IconMarketplace className="h-2.5 w-2.5" />} className="uppercase">
          Intelligence Asset
        </Badge>
      }
      title={product.title}
      description={product.description || 'Premium intelligence asset.'}
      titleClassName={cn(
        'text-sm sm:text-base',
        isExpanded ? 'line-clamp-1' : 'line-clamp-2',
      )}
      descriptionClassName="text-xs"
      footer={
        <>
          <CardMeta icon={<CpLogo className="h-4 w-4" />} className="min-w-0 font-mono text-sm font-bold text-text-primary">
            {Number(product.cpPrice || 0).toLocaleString()}
          </CardMeta>
          <span className="shrink-0">{cta}</span>
        </>
      }
    />
  );
};

export default ProductCard;
