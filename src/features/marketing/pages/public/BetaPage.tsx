import React from 'react';
import { ArrowRight } from 'lucide-react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { PUBLIC_ROUTES } from '@/shared/config/routes';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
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
      ariaLabel={`${product.name}: ${product.status}`}
      className="flex h-full flex-col gap-0 p-0"
    >
      <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden border-b border-border-subtle bg-surface-raised px-6 py-4">
        {product.logo ? (
          <>
            <img src={product.logo} alt="" aria-hidden="true" className="learning-hero-art" />
            <img
              src={product.logo}
              alt={`${product.name} logo`}
              width={320}
              height={180}
              loading="lazy"
              className="relative z-content-raised max-h-full w-[min(70%,20rem)] object-contain"
            />
          </>
        ) : (
          <Icon className="relative z-content-raised h-16 w-16 text-accent" aria-hidden="true" />
        )}
        <ReadinessBadge status={product.status} className="absolute right-3 top-3 z-raised" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-text-primary">
            {product.name}
          </h3>
          <p className="type-meta text-text-tertiary">{BETA_PAGE_COPY.categoryLabel}: {product.category}</p>
        </div>
        <p className="type-body-sm flex-1 line-clamp-4 text-text-secondary">{product.description}</p>

        <span className={`flex min-h-[48px] items-center gap-1.5 border-t border-border-subtle pt-3 text-sm font-bold ${hasDestination ? 'text-accent' : 'text-text-muted'}`}>
          {hasDestination ? BETA_PAGE_COPY.exploreAction : BETA_PAGE_COPY.noDestination}
          {hasDestination && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </span>
      </div>
    </Card>
  );
};

const BetaPage: React.FC = () => (
  <div className="w-full bg-canvas">
    <SEO title={BETA_PAGE_SEO.title} description={BETA_PAGE_SEO.description} />
    <PublicHeroBand
      id="hero"
      kicker={BETA_PAGE_COPY.kicker}
      title={BETA_PAGE_COPY.title}
      description={BETA_PAGE_COPY.description}
      meta={
        <span className="type-meta text-text-muted">{BETA_PAGE_COPY.statusSummary}</span>
      }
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

    <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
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
