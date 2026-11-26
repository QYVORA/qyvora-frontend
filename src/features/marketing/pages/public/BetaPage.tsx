import React from 'react';
import { ArrowRight } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { PUBLIC_ROUTES } from '@/shared/config/routes';
import PageHeader from '@/shared/components/ui/PageHeader';
import Button from '@/shared/components/ui/Button';
import ReadinessBadge from '@/shared/components/ui/ReadinessBadge';
import { Card } from '@/shared/components/ui/Card';
import { BETA_PAGE_COPY, BETA_PAGE_SEO } from '@/features/marketing/content/betaData';
import {
  BETA_PRODUCT_GROUPS,
  type PublicProductEntry,
} from '@/features/marketing/data/products/registry';

const ProductCard: React.FC<{ product: PublicProductEntry }> = ({ product }) => {
  const hasDestination = Boolean(product.route || product.externalUrl);
  const targetProps = product.externalUrl
    ? { href: product.externalUrl, external: true }
    : product.route
      ? { to: product.route }
      : {};
  const Icon = product.fallbackIcon;

  return (
    <Card
      {...targetProps}
      interactive={hasDestination}
      ariaLabel={`${product.name} — ${product.status}`}
      className="flex h-full flex-col gap-5 p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center">
            {product.logo ? (
              <img
                src={product.logo}
                alt={`${product.name} logo`}
                className="h-full w-full object-contain"
              />
            ) : (
              <Icon className="h-7 w-7 text-accent" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold tracking-tight text-text-primary">
              {product.name}
            </h3>
            <p className="type-meta text-text-tertiary">{BETA_PAGE_COPY.categoryLabel}: {product.category}</p>
          </div>
        </div>
        <ReadinessBadge status={product.status} className="shrink-0" />
      </div>

      <p className="type-body-sm flex-1 line-clamp-4 text-text-secondary">{product.description}</p>

      <span className={`flex items-center gap-1.5 pt-1 text-sm font-bold ${hasDestination ? 'text-accent' : 'text-text-muted'}`}>
        {hasDestination ? BETA_PAGE_COPY.exploreAction : BETA_PAGE_COPY.noDestination}
        {hasDestination && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </span>
    </Card>
  );
};

const BetaPage: React.FC = () => (
  <div className="w-full bg-canvas">
    <SEO title={BETA_PAGE_SEO.title} description={BETA_PAGE_SEO.description} />
    <PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">
      <PageHeader
        kicker={BETA_PAGE_COPY.kicker}
        title={BETA_PAGE_COPY.title}
        description={BETA_PAGE_COPY.description}
        metadata={<span className="type-meta text-text-muted">{BETA_PAGE_COPY.statusSummary}</span>}
        actions={
          <>
            <Button to={PUBLIC_ROUTES.qyvoraAi} size="lg">
              {BETA_PAGE_COPY.actions.qyvoraAi}
            </Button>
            <Button to={PUBLIC_ROUTES.tools} variant="secondary" size="lg">
              {BETA_PAGE_COPY.actions.allTools}
            </Button>
          </>
        }
      />

      {BETA_PRODUCT_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`beta-${group.id}`} className="mt-12">
          <div className="mb-5">
            <h2
              id={`beta-${group.id}`}
              className="text-2xl font-bold tracking-tight text-text-primary"
            >
              {group.title}
            </h2>
            <p className="type-body-sm mt-2 text-text-secondary">
              {BETA_PAGE_COPY.groups[group.id as keyof typeof BETA_PAGE_COPY.groups]}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ))}
    </PublicContainer>
  </div>
);

export default BetaPage;
