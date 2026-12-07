import { ArrowDownLeft, ArrowUpRight, TrendingUp } from 'lucide-react';
import CpLogo from '@/shared/components/CpLogo';
import Button from '@/shared/components/ui/Button';
import { cn } from '@/shared/utils/cn';

interface WalletBalanceHeroProps {
  balance: number;
  pending?: number;
  updatedAt?: string;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

export const WalletBalanceHero = ({
  balance,
  pending = 0,
  updatedAt,
  loading,
  error,
  onRetry,
}: WalletBalanceHeroProps) => {
  return (
    <div className="rounded-2xl border border-accent/20 bg-surface p-6 sm:p-8">
      <div className="flex flex-col gap-6">
        {/* Balance Display */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex items-center gap-2">
              <CpLogo className="h-10 w-10 sm:h-12 sm:w-12" />
              <span className="text-sm font-medium uppercase tracking-wider text-text-tertiary">
                CP Balance
              </span>
            </div>
            
            {loading ? (
              <div className="flex items-center gap-3">
                <div className="h-12 w-48 animate-pulse rounded-lg bg-bg-card" />
              </div>
            ) : error ? (
              <div className="flex flex-col gap-2">
                <p className="text-3xl font-bold text-danger">Balance Unavailable</p>
                <Button size="sm" variant="secondary" onClick={onRetry}>
                  Retry
                </Button>
              </div>
            ) : (
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-bold tracking-tight text-text-primary sm:text-6xl lg:text-7xl">
                    {balance.toLocaleString()}
                  </span>
                  <span className="text-2xl font-bold text-accent sm:text-3xl">CP</span>
                </div>
                
                {pending > 0 && (
                  <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-accent/20 bg-accent/5 px-3 py-1.5">
                    <TrendingUp className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span className="text-sm font-medium text-accent">
                      +{pending.toLocaleString()} CP pending
                    </span>
                  </div>
                )}
                
                {updatedAt && (
                  <p className="type-meta text-text-muted">
                    Updated {new Date(updatedAt).toLocaleString('en-GB')}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          {!loading && !error && (
            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <Button
                to="/dashboard/earn"
                variant="secondary"
                size="md"
                icon={<TrendingUp className="h-4 w-4" />}
                className="flex-1 sm:flex-none"
              >
                Earn More
              </Button>
              <Button
                to="/dashboard/shop"
                variant="secondary"
                size="md"
                icon={<ArrowUpRight className="h-4 w-4" />}
                className="flex-1 sm:flex-none"
              >
                Shop
              </Button>
              <Button
                to="/dashboard/marketplace"
                variant="secondary"
                size="md"
                icon={<ArrowDownLeft className="h-4 w-4" />}
                className="flex-1 sm:flex-none"
              >
                Marketplace
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
