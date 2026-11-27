import React from 'react';
import { ArrowRight } from 'lucide-react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { PUBLIC_ROUTES } from '@/shared/config/routes';
import PageHero from '@/shared/components/ui/PageHero';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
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
          <span className="flex h-20 w-20 shrink-0 items-center justify-center">
            {product.logo ? (
              <img
                src={product.logo}
                alt={`${product.name} logo`}
                width={80}
                height={80}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            ) : (
              <Icon className="h-8 w-8 text-accent" aria-hidden="true" />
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
      <PageHero
        kicker={BETA_PAGE_COPY.kicker}
        title={BETA_PAGE_COPY.title}
        description={BETA_PAGE_COPY.description}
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
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="type-meta text-text-muted">{BETA_PAGE_COPY.statusSummary}</span>
        </div>
      </PageHero>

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

      <div className="mt-14">
        <FinalCtaCard
          title="Keep exploring QYVORA."
          description="Browse the tool catalogue, or open the QYVORA AI beta."
          primaryLabel={BETA_PAGE_COPY.actions.allTools}
          primaryHref={PUBLIC_ROUTES.tools}
          secondaryLabel={BETA_PAGE_COPY.actions.qyvoraAi}
          secondaryHref={PUBLIC_ROUTES.qyvoraAi}
          background={finalCtaDobia}
        />
      </div>
    </PublicContainer>
  </div>
);

export default BetaPage;
