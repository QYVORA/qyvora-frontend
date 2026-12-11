import { ShoppingBag, Info } from 'lucide-react';
import { useToast } from '@/core/contexts/ToastContext';
import { useCpWallet } from '@/features/student/economy/hooks/useCpWallet';
import { useEconomyConfig } from '@/core/hooks/useEconomyConfig';
import { useCpShopItems } from '@/features/student/economy/hooks/useCpEconomy';
import { usePageDataReady } from '@/shared/components/PageLoader';
import SEO from '@/shared/components/SEO';
import PageBody from '@/shared/components/layout/PageBody';
import PageHeader from '@/shared/components/ui/PageHeader';
import SectionCard from '@/shared/components/ui/SectionCard';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import EmptyState from '@/shared/components/ui/EmptyState';
import InlineAlert from '@/shared/components/ui/InlineAlert';
import CpCatalogItemCard from '@/shared/components/cp/CpCatalogItemCard';
import { CpAmount, CpBalanceStatus } from '@/shared/components/domain';
import { formatCpValue } from '@/shared/components/domain/CpAmount';
import { STUDENT_ROUTES } from '@/shared/config/routes';

const ShopPage = () => {
  const { addToast } = useToast();
  const { balance, loading: walletLoading, refresh: refreshWallet } = useCpWallet();
  const {
    config,
    available,
    error: configError,
    refresh: refreshConfig,
  } = useEconomyConfig();
  const { items, loading: itemsLoading, error: itemsError, refresh: refreshItems } = useCpShopItems();

  usePageDataReady(!walletLoading && !itemsLoading);

  const hintEntries = Object.entries(config.hintPrices).sort(([a], [b]) => a.localeCompare(b));
  const retryEntries = Object.entries(config.retryPrices).sort(([a], [b]) => a.localeCompare(b));
  const privateLabEntries = Object.entries(config.privateLabPrices).sort(([a], [b]) => a.localeCompare(b));
  const cosmeticEntries = Object.entries(config.cosmeticPrices).sort(([a], [b]) => a.localeCompare(b));

  const refreshAll = () => {
    void refreshItems();
    void refreshWallet();
  };

  return (
    <div className="min-h-full bg-canvas">
      <SEO title="CP Shop" description="Spend CyberPoints on server-priced optional unlocks and learning aids." noindex />
      <PageBody spacing="sections">
        <PageHeader
          kicker="CP economy"
          title="CP shop"
          description="Every price is checked by the server. Core curriculum remains free; CP only buys optional items."
          metadata={<CpAmount value={balance.balance} className="type-meta text-base" />}
          actions={<Button to={STUDENT_ROUTES.earn} variant="secondary">Earn CP</Button>}
        />

        <SectionCard
          title="Spendable balance"
          icon={<Info className="h-5 w-5" />}
          actions={<Button type="button" size="sm" variant="ghost" onClick={refreshAll}>Refresh</Button>}
        >
          <CpBalanceStatus balance={balance} />
        </SectionCard>

        <SectionCard
          title="Server prices"
          description="Prices come from the public economy config."
        >
          {configError ? (
            <InlineAlert variant="warning" title="Prices are unavailable">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>Server prices could not be loaded. Try again.</span>
                <Button type="button" size="sm" variant="secondary" className="sm:shrink-0" onClick={() => void refreshConfig()}>
                  Retry
                </Button>
              </div>
            </InlineAlert>
          ) : !available ? (
            <InlineAlert variant="info" title="Prices are syncing">
              Limited information is available until the server economy config loads.
            </InlineAlert>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
              {[
                { label: 'Hints', entries: hintEntries },
                { label: 'Retries', entries: retryEntries },
                { label: 'Private labs', entries: privateLabEntries },
                { label: 'Cosmetics', entries: cosmeticEntries },
              ].map((group) => (
                <Card key={group.label} className="flex min-w-0 flex-col p-[var(--app-card-pad)]">
                  <h3 className="type-label mb-3 text-text-primary">{group.label}</h3>
                  <ul className="divide-y divide-border-subtle">
                    {group.entries.length === 0 ? (
                      <li className="py-2 text-sm text-text-muted">Not available</li>
                    ) : group.entries.map(([key, value]) => (
                      <li key={key} className="flex items-center justify-between gap-3 py-2">
                        <span className="min-w-0 truncate text-sm text-text-secondary">{key}</span>
                        <CpAmount value={value} variant="compact" className="type-meta shrink-0" />
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
              <Card className="flex min-w-0 flex-col p-[var(--app-card-pad)] md:col-span-2 lg:col-span-4">
                <h3 className="type-label mb-3 text-text-primary">Featured</h3>
                <ul className="divide-y divide-border-subtle">
                  <li className="flex items-center justify-between gap-3 py-2">
                    <span className="text-sm text-text-secondary">Rare item</span>
                    <CpAmount value={config.rareItemPrice} variant="compact" className="type-meta" />
                  </li>
                  <li className="flex items-center justify-between gap-3 py-2">
                    <span className="text-sm text-text-secondary">Tournament entry</span>
                    <CpAmount value={config.tournamentEntryFee} variant="compact" className="type-meta" />
                  </li>
                  <li className="flex items-center justify-between gap-3 py-2">
                    <span className="text-sm text-text-secondary">Transfer fee</span>
                    <span className="type-meta tabular-nums text-text-primary">{formatCpValue(config.transferFeeRate * 100)}%</span>
                  </li>
                </ul>
              </Card>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Available items"
          icon={<ShoppingBag className="h-5 w-5" />}
          description="Purchases are confirmed server-side before CP is spent."
          actions={<Button type="button" size="sm" variant="ghost" onClick={() => void refreshItems()}>Refresh</Button>}
        >
          {itemsError ? (
            <InlineAlert variant="warning" title="Shop items unavailable">
              The server shop list could not be loaded. Try again.
            </InlineAlert>
          ) : items.length === 0 ? (
            <EmptyState title="No items available" description="The server did not return any purchasable items." />
          ) : (
            <div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <CpCatalogItemCard
                  key={item.sku}
                  item={item}
                  owned={false}
                  balance={balance.balance}
                  onPurchased={(result) => {
                    refreshAll();
                    addToast(
                      result.alreadyOwned ? 'Already owned. No CP was spent.' : `${item.title} unlocked.`,
                      result.alreadyOwned ? 'info' : 'success',
                    );
                  }}
                />
              ))}
            </div>
          )}
        </SectionCard>
      </PageBody>
    </div>
  );
};

export default ShopPage;
