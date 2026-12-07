import { useEffect, useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { IconLock, IconMarketplace } from '@/shared/components/icons';
import request from '@/core/services/request';
import { ErrorState, BatchPagination } from '@/shared/components/ui';
import SEO from '@/shared/components/SEO';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import EmptyState from '@/shared/components/ui/EmptyState';
import FilterBar from '@/shared/components/ui/FilterBar';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { useAuth } from '@/core/contexts/AuthContext';
import { CardCollection, ViewToggle, type ViewMode } from '@/shared/components/card-collection';
import { usePageDataReady } from '@/shared/components/PageLoader';
import ProductCard, { type MarketProduct } from './cards/ProductCard';

const MarketPage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  usePageDataReady(!loading);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    request.get<{ items?: unknown }>('/public/cp-products').then((r) => {
      if (!mounted) return;
      const items = Array.isArray(r.data.items) ? r.data.items : [];
      setProducts(items);
    }).catch(() => {
      if (mounted) setError('Failed to load marketplace products.');
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  const [page, setPage] = useState(0);
  const [view, setView] = useState<ViewMode>('grid');
  const BATCH_SIZE = 3;

  const handleQueryChange = (q: string) => {
    setQuery(q);
    setPage(0);
  };

  const filtered = products.filter(
    (p) => !query || p.title.toLowerCase().includes(query.toLowerCase()) || p.type.toLowerCase().includes(query.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / BATCH_SIZE);
  const currentBatch = filtered.slice(page * BATCH_SIZE, (page + 1) * BATCH_SIZE);

  if (loading) return null;

  return (
    <div className="min-h-full w-full bg-canvas">
      <SEO title="Zero Day Market - QYVORA" description="Intelligence assets, guides, papers, and tools available for CP." />
      <PublicHeroBand
        id="hero"
        kicker="Market"
        title="Zero Day Market"
        description="Intelligence assets, research papers, guides, and offensive security tools. Available for CP."
        actions={
          !user ? (
            <Button
              to="/register"
              trailingIcon={<IconMarketplace className="h-4 w-4" />}
            >
              Join to Purchase
            </Button>
          ) : (
            <Button
              to="/dashboard/marketplace"
              icon={<ShoppingBag className="h-4 w-4" />}
              trailingIcon={<ArrowRight className="h-4 w-4" />}
            >
              Open the CP marketplace
            </Button>
          )
        }
      />

      <PublicContainer className="space-y-10 pb-20 pt-10 md:space-y-12 md:pb-24 md:pt-12">
        <SectionHeader
          kicker="Catalogue"
          title="Available assets"
          description="Search intelligence papers, tools, and guides redeemable with earned CyberPoints."
        />

        <FilterBar
          searchValue={query}
          onSearchChange={handleQueryChange}
          searchPlaceholder="Search products..."
          searchAriaLabel="Search products"
          rightSlot={<ViewToggle value={view} onChange={setView} label="Market view mode" />}
          statusText={
            filtered.length === products.length
              ? `${products.length} products`
              : `${filtered.length} of ${products.length} products`
          }
        />

        {error ? (
          <ErrorState message={error} title="Marketplace Unavailable" bare />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<IconLock className="h-6 w-6" />}
            title={query ? 'No products match your search.' : 'No products available yet.'}
          />
        ) : (
          <div className="flex flex-col justify-between gap-6">
            <CardCollection
              view={view}
              items={currentBatch}
              keyOf={(prod, idx) => prod.id || idx}
              gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 items-stretch"
              renderItem={(prod) => (
                <ProductCard product={prod} isLoggedIn={!!user} view={view} />
              )}
            />
            <BatchPagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}

        <FinalCtaCard
          title="Earn CP through practical labs."
          description="Every verified challenge builds your CyberPoints balance for unlocking market assets."
          primaryLabel={user ? 'Open the CP marketplace' : 'Start earning CP'}
          primaryHref={user ? '/dashboard/marketplace' : '/register'}
          secondaryLabel="How CyberPoints work"
          secondaryHref="/cp"
        />
      </PublicContainer>
    </div>
  );
};

export default MarketPage;
