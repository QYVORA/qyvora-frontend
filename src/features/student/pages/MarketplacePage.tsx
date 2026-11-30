import React, { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ShoppingBag, Search, Loader2, Download, BookOpen, Zap, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import request from '@/core/services/request';
import { useToast } from '@/core/contexts/ToastContext';
import SEO from '@/shared/components/SEO';
import CpLogo from '@/shared/components/CpLogo';
import { AuthImage, Input } from '@/shared/components/ui';
import Button from '@/shared/components/ui/Button';
import PageHeader from '@/shared/components/ui/PageHeader';
import PageBody from '@/shared/components/layout/PageBody';
import EmptyState from '@/shared/components/ui/EmptyState';
import { formatNumber } from '@/shared/utils/formatNumber';
import { usePageDataReady } from '@/shared/components/PageLoader';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';
import { asArray } from '@/shared/utils/safeData';
import { marketplaceProductsSchema } from '@/shared/utils/storageSchemas';
import SectionCard from '@/shared/components/ui/SectionCard';
import CpCatalogItemCard from '@/shared/components/cp/CpCatalogItemCard';
import useCpWallet from '@/features/student/hooks/useCpWallet';
import {
  ErrorState,
  InlineAlert,
  Skeleton,
  SkeletonCard,
  SkeletonRow,
} from '@/shared/components/ui';

const CACHE_KEY = 'qyvora_marketplace_cache_v2';
const PAGE_SIZE = 10;

interface MarketplaceProduct {
  id?: string | number;
  title?: string;
  coverUrl?: string;
  description?: string;
  cpPrice?: number;
  isFree?: boolean;
  fileName?: string;
  type?: string;
}

interface ProductTransaction {
  _id?: string;
  id?: string;
  type?: string;
  productId?: string;
  metadata?: { productId?: string };
  note?: string;
  createdAt?: string;
  points?: number | string;
}

interface RequestError {
  response?: { data?: { error?: string } };
}

interface MarketplaceRegionStateProps {
  loading: boolean;
  failed: boolean;
  hasData: boolean;
  errorTitle: string;
  errorMessage: string;
  emptyTitle: string;
  emptyDescription?: string;
  onRetry: () => void;
  skeleton: ReactNode;
  children: ReactNode;
}

const MarketplaceRegionState = ({
  loading,
  failed,
  hasData,
  errorTitle,
  errorMessage,
  emptyTitle,
  emptyDescription,
  onRetry,
  skeleton,
  children,
}: MarketplaceRegionStateProps) => {
  if (loading) return <>{skeleton}</>;

  if (failed && !hasData) {
    return (
      <div className="space-y-3">
        <ErrorState title={errorTitle} message={errorMessage} severity="error" />
        <Button type="button" size="sm" variant="secondary" onClick={onRetry}>Retry</Button>
      </div>
    );
  }

  if (!hasData) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="space-y-4">
      {failed ? (
        <InlineAlert variant="warning" title={errorTitle}>
          <div className="flex flex-wrap items-center gap-3">
            <span>{errorMessage}</span>
            <Button type="button" size="sm" variant="ghost" onClick={onRetry}>Retry</Button>
          </div>
        </InlineAlert>
      ) : null}
      {children}
    </div>
  );
};

const asRequestError = (error: unknown): RequestError =>
  error !== null && typeof error === 'object' ? error as RequestError : {};

const Marketplace: React.FC = () => {
  const { addToast } = useToast();
  const wallet = useCpWallet();
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [productsError, setProductsError] = useState(false);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState(false);
  const [initialDataReady, setInitialDataReady] = useState(false);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const purchasingRef = useRef<string | null>(null);
  const loadIdRef = useRef(0);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [purchased, setPurchased] = useState<Set<string>>(new Set());
  const [shakePurchase, setShakePurchase] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'market' | 'history'>('market');
  const [transactions, setTransactions] = useState<Array<ProductTransaction | null | undefined>>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const loadMarketplaceData = useCallback(async () => {
    const loadId = loadIdRef.current + 1;
    loadIdRef.current = loadId;
    setLoading(true);
    setTransactionsLoading(true);
    setProductsError(false);
    setTransactionsError(false);

    const productsPromise = request.get<{ items?: unknown[] }>('/public/cp-products')
      .then((response) => {
        if (loadId !== loadIdRef.current) return;
        const items = asArray<MarketplaceProduct>(response.data.items);
        setProducts(items);
        writeStoredJson(CACHE_KEY, items);
      })
      .catch(() => {
        if (loadId === loadIdRef.current) setProductsError(true);
      });

    const transactionsPromise = request.get<{ items?: unknown[] }>('/cp/transactions?limit=100')
      .then((response) => {
        if (loadId !== loadIdRef.current) return;
        const items = asArray<ProductTransaction>(response.data.items);
        setTransactions(items);
        setTransactionsError(false);
        setPurchased(new Set(items
          .filter((tx) => tx.type === 'purchase')
          .map((tx) => String(tx.productId || tx.metadata?.productId || ''))
          .filter(Boolean)));
      })
      .catch(() => {
        if (loadId === loadIdRef.current) setTransactionsError(true);
      });

    await Promise.all([productsPromise, transactionsPromise]);
    if (loadId === loadIdRef.current) {
      setLoading(false);
      setTransactionsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cached = readStoredJson(CACHE_KEY, marketplaceProductsSchema, []);
    if (cached.length > 0) setProducts(cached);
    void loadMarketplaceData();
  }, [loadMarketplaceData]);

  useEffect(() => {
    if (!loading) setInitialDataReady(true);
  }, [loading]);

  usePageDataReady(initialDataReady);

  const retryLoads = useCallback(() => {
    void loadMarketplaceData();
    void wallet.refresh();
  }, [loadMarketplaceData, wallet.refresh]);

  const handlePurchase = async (product: MarketplaceProduct) => {
    const id = String(product.id || '');
    if (!id || purchasingRef.current) return;
    if (purchased.has(id)) {
      addToast('Already owned. No CP was spent.', 'info');
      return;
    }
    purchasingRef.current = id;
    setPurchasing(id);
    try {
      await request.post('/cp/purchase', { productId: id });
      addToast(`${product.title} purchased successfully.`, 'success');
      setPurchased((prev) => new Set([...prev, id]));
      await Promise.all([
        wallet.refresh(),
        request.get<{ items?: unknown[] }>('/cp/transactions?limit=100')
          .then((txRes) => {
            setTransactions(asArray<ProductTransaction>(txRes.data.items));
            setTransactionsError(false);
          })
          .catch(() => setTransactionsError(true)),
      ]);
    } catch (err) {
      addToast(asRequestError(err).response?.data?.error || "Purchase failed.", 'error');
      setShakePurchase(id);
    } finally {
      purchasingRef.current = null;
      setPurchasing(null);
    }
  };

  const handleDownload = async (product: MarketplaceProduct) => {
    const id = String(product.id || '');
    setDownloading(id);
    try {
      const res = await request.get<Blob>(`/cp/products/${id}/download`, { responseType: 'blob' });
      const blob = res.data;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = product.fileName || `${product.title || 'product'}.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch { addToast("Download failed.", 'error'); }
    finally { setDownloading(null); }
  };

  const filtered = products.filter((p) => !query || p.title?.toLowerCase().includes(query.toLowerCase()) || p.type?.toLowerCase().includes(query.toLowerCase()));
  const catalogItems = useMemo(
    () => wallet.catalog.filter((item) => !item.requiresResourceId),
    [wallet.catalog],
  );

  const txRows = useMemo(() => {
    return (transactions).map((tx, idx) => ({
      id: String(tx?._id || tx?.id || `TXN-${idx + 1}`),
      shortId: String(tx?._id || tx?.id || `TXN-${idx + 1}`).slice(-8).toUpperCase(),
      desc: String(tx?.note || tx?.type || 'Points transaction'),
      date: tx?.createdAt ? new Date(tx.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }) : '-',
      value: Number(tx?.points || 0),
    }));
  }, [transactions]);

  const visibleTxRows = txRows.slice(0, visibleCount);
  const hasMore = visibleCount < txRows.length;

  return (
    <div className="min-h-full bg-canvas">
      <SEO title={"Marketplace"} description={"Redeem your CyberPoints for gear and rewards."} noindex />
      <PageBody spacing="sections">
        <PageHeader
          hideText
          kicker={"Marketplace"}
          title={"Marketplace"}
          description={"Redeem your CyberPoints."}
          metadata={
            wallet.loading ? (
              <Skeleton className="h-5 w-24" />
            ) : wallet.errors.balance ? (
              <span className="type-meta flex items-center gap-1.5 text-text-muted">CP balance unavailable</span>
            ) : (
              <span className="type-meta flex items-center gap-1.5">
                <CpLogo className="h-3.5 w-3.5" />
                <span className="font-bold text-accent">{formatNumber(wallet.balance.balance)}</span>
                {"CP Balance"}
              </span>
            )
          }
          actions={<Button to="/dashboard/wallet" variant="secondary">Open wallet</Button>}
        />

        {!wallet.loading && wallet.errors.balance ? (
          <InlineAlert variant="warning" title="CP balance unavailable">
            <div className="flex flex-wrap items-center gap-3">
              <span>Your CP balance could not be loaded. Try again.</span>
              <Button type="button" size="sm" variant="ghost" onClick={() => void wallet.refresh()}>Retry</Button>
            </div>
          </InlineAlert>
        ) : null}

        {!wallet.loading && wallet.errors.entitlements ? (
          <InlineAlert variant="warning" title="Entitlements could not be loaded">
            <div className="flex flex-wrap items-center gap-3">
              <span>Owned item status may be out of date. Try again.</span>
              <Button type="button" size="sm" variant="ghost" onClick={() => void wallet.refresh()}>Retry</Button>
            </div>
          </InlineAlert>
        ) : null}

        <SectionCard
          title="CP catalog"
          icon={<ShoppingBag className="h-5 w-5" />}
          description="Private labs, deeper hints and cosmetics. Prices and entitlements are checked by the server."
          actions={<span className="type-meta text-text-secondary">{catalogItems.length} items</span>}
        >
          <MarketplaceRegionState
            loading={wallet.loading}
            failed={wallet.errors.catalog}
            hasData={catalogItems.length > 0}
            errorTitle="CP catalog could not be loaded"
            errorMessage="The CP catalog could not be loaded. Try again."
            emptyTitle="No standalone catalog items found."
            onRetry={() => void wallet.refresh()}
            skeleton={
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <SkeletonCard key={index} media={false} lines={3} />
                ))}
              </div>
            }
          >
            <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
              {catalogItems.map((item) => (
                <CpCatalogItemCard
                  key={item.sku}
                  item={item}
                  owned={wallet.entitlements.some((owned) => owned.sku === item.sku)}
                  balance={wallet.balance.balance}
                  onPurchased={(result) => {
                    void wallet.refresh().then(() => {
                      addToast(
                        result.alreadyOwned ? 'Already owned. No CP was spent.' : `${item.title} unlocked.`,
                        result.alreadyOwned ? 'info' : 'success',
                      );
                    });
                  }}
                />
              ))}
            </div>
          </MarketplaceRegionState>
        </SectionCard>

        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {tab === 'market' && (
              <div className="w-full sm:w-72">
                <Input
                  id="marketplace-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={"Search items…"}
                  icon={<Search className="h-4 w-4" aria-hidden="true" />}
                />
                <label htmlFor="marketplace-search" className="sr-only">{"Search items…"}</label>
              </div>
            )}

            <div className="flex items-center gap-1">
              <button
                onClick={() => setTab('market')}
                aria-pressed={tab === 'market'}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-4 text-xs font-bold uppercase tracking-normal transition-colors ${
                  tab === 'market'
                    ? 'bg-accent text-on-accent'
                    : 'text-text-muted hover:text-text-primary border border-border-subtle'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {"All"}
              </button>
              <button
                onClick={() => setTab('history')}
                aria-pressed={tab === 'history'}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-4 text-xs font-bold uppercase tracking-normal transition-colors ${
                  tab === 'history'
                    ? 'bg-accent text-on-accent'
                    : 'text-text-muted hover:text-text-primary border border-border-subtle'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                {"Market"}
              </button>
            </div>
          </div>

          {tab === 'market' ? (
            <MarketplaceRegionState
              loading={loading}
              failed={productsError}
              hasData={filtered.length > 0}
              errorTitle="Marketplace items could not be loaded"
              errorMessage="The marketplace catalog could not be loaded. Try again."
              emptyTitle={query ? "No matching items found." : "No items found."}
              onRetry={retryLoads}
              skeleton={
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
                  {Array.from({ length: 6 }, (_, index) => (
                    <SkeletonCard key={index} lines={3} />
                  ))}
                </div>
              }
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
                {filtered.map((prod, idx) => {
                  const id = String(prod.id || '');
                  const hasPurchased = purchased.has(id);
                  return (
                    <motion.div key={id || idx} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}>
                      <div className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-colors duration-[var(--dur-base)] ease-[var(--ease-smooth)] hover:border-accent/40">
                        <div className="relative aspect-[16/9] overflow-hidden bg-accent/5">
                          <AuthImage
                            src={prod.coverUrl}
                            alt={prod.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex flex-1 flex-col gap-3 p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="type-meta inline-flex items-center gap-1 rounded-md border border-accent/20 bg-accent/10 px-2 py-1 text-accent">
                              <ShoppingBag className="h-3 w-3" /> {"Intelligence Asset"}
                            </span>
                            {hasPurchased && <span className="type-meta rounded-md bg-accent px-2 py-1 font-bold uppercase tracking-normal text-on-accent">{"Owned"}</span>}
                            {prod.isFree && !hasPurchased && <span className="type-meta rounded-md bg-accent px-2 py-1 font-bold uppercase tracking-normal text-on-accent">{"Public"}</span>}
                          </div>
                          <h3 className="text-sm font-bold leading-snug tracking-tight text-text-primary transition-colors group-hover:text-accent sm:text-base lg:text-lg">
                            {prod.title}
                          </h3>
                          <p className="flex-1 text-xs leading-relaxed text-text-muted line-clamp-3 sm:text-sm">
                            {prod.description || "Secure intelligence report for offensive security operatives."}
                          </p>
                          <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                            <div className="flex items-center gap-1.5">
                              {prod.isFree ? (
                                <span className="type-meta font-bold uppercase tracking-normal text-accent">{"Free Access"}</span>
                              ) : (
                                <>
                                  <CpLogo className="h-4 w-4" />
                                  <span className="type-code font-bold text-text-primary">{Number(prod.cpPrice || 0).toLocaleString()}</span>
                                </>
                              )}
                            </div>
                            {(hasPurchased || prod.isFree) ? (
                              <button
                                onClick={() => handleDownload(prod)}
                                disabled={downloading === id}
                                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-accent px-4 text-xs font-bold uppercase tracking-normal text-on-accent transition-transform disabled:opacity-50 active:scale-95"
                              >
                                {downloading === id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                                {"Download"}
                              </button>
                            ) : (
                              <button
                                onClick={() => handlePurchase(prod)}
                                disabled={purchasing === id}
                                onAnimationEnd={() => setShakePurchase(null)}
                                className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-md bg-accent px-4 text-xs font-bold uppercase tracking-normal text-on-accent transition-transform disabled:opacity-50 active:scale-95 ${shakePurchase === id ? 'animate-shake-x' : ''}`}
                              >
                                {purchasing === id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><ShoppingBag className="h-3.5 w-3.5" /> {"Unlock"}</>}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </MarketplaceRegionState>
          ) : (
            <div>
              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
                <div className="flex items-center gap-2 border-b border-border-subtle px-5 py-4">
                  <Zap className="h-5 w-5 shrink-0 text-accent" />
                  <h3 className="type-h3 font-bold uppercase tracking-tight text-text-primary">{"Market"}</h3>
                </div>

                <div className="px-5 py-6">
                  <MarketplaceRegionState
                    loading={transactionsLoading}
                    failed={transactionsError}
                    hasData={txRows.length > 0}
                    errorTitle="Transaction history could not be loaded"
                    errorMessage="Your CP transactions could not be loaded. Try again."
                    emptyTitle={"No items found."}
                    onRetry={retryLoads}
                    skeleton={
                      <div className="divide-y divide-border-subtle">
                        {Array.from({ length: 4 }, (_, index) => (
                          <SkeletonRow key={index} avatar={false} lines={2} />
                        ))}
                      </div>
                    }
                  >
                    <div>
                      {visibleTxRows.map((tx, idx) => (
                        <div key={`${tx.id}-${idx}`} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-accent-dim/5 sm:gap-4 sm:px-5 sm:py-4">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center ${
                            tx.value >= 0 ? 'text-accent' : 'text-danger'
                          }`}>
                            {tx.value >= 0
                              ? <ArrowDownLeft className="h-4 w-4" />
                              : <ArrowUpRight className="h-4 w-4" />
                            }
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-text-primary">{tx.desc}</div>
                            <div className="type-meta mt-0.5 truncate">{tx.date} · #{tx.shortId}</div>
                          </div>
                          <div className={`type-code shrink-0 font-bold ${tx.value < 0 ? 'text-danger' : 'text-accent'}`}>
                            <span className="inline-flex items-center gap-1">{tx.value > 0 ? '+' : ''}{tx.value} <CpLogo className="h-3.5 w-3.5" /></span>
                          </div>
                        </div>
                      ))}
                      {hasMore && (
                        <div className="flex justify-center px-5 py-4">
                          <button
                            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                            className="min-h-[44px] rounded-md border border-border-subtle bg-surface px-4 text-xs font-bold text-text-primary transition-colors hover:border-accent/40"
                          >
                            {`Load more (${txRows.length - visibleCount} remaining)`}
                          </button>
                        </div>
                      )}
                    </div>
                  </MarketplaceRegionState>
                </div>
              </div>
            </div>
          )}
        </div>
      </PageBody>
    </div>
  );
};

export default Marketplace;
