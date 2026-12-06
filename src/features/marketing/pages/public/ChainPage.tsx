import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import request from '@/core/services/request';
import { asArray, asRecord } from '@/shared/utils/safeData';
import chainLogo from '@/assets/branding/logos/qyvora-chain-logo.webp';

type ServiceStatus = 'operational' | 'degraded' | 'outage' | 'unknown';

interface ChainStatus {
  status: ServiceStatus;
  detail: string;
  checkedAt: string;
}

const statusVariant: Record<ServiceStatus, 'success' | 'warning' | 'danger' | 'default'> = {
  operational: 'success',
  degraded: 'warning',
  outage: 'danger',
  unknown: 'default',
};

const ChainPage: React.FC = () => {
  const [chain, setChain] = useState<ChainStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadChainStatus = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const response = await request.get('/public/status');
      const payload = asRecord(response.data);
      const components = asArray<Record<string, unknown>>(payload.components);
      const component = components.find((item) => item.id === 'chain');
      const rawStatus = component?.status;
      const status: ServiceStatus = rawStatus === 'operational' || rawStatus === 'degraded' || rawStatus === 'outage'
        ? rawStatus
        : 'unknown';

      setChain({
        status,
        detail: typeof component?.detail === 'string' ? component.detail : 'No chain health detail is available.',
        checkedAt: typeof payload.checkedAt === 'string' ? payload.checkedAt : '',
      });
    } catch {
      setError('The chain health snapshot is unavailable right now. Please try again shortly.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadChainStatus();
  }, [loadChainStatus]);

  const StatusIcon = chain?.status === 'operational' ? CheckCircle2 : AlertCircle;

  return (
    <div className="w-full bg-canvas">
      <SEO
        title="QYVORA Chain | QYVORA"
        description="Learn how QYVORA Chain records learning milestones and CyberPoints, and view its current public health status."
      />
      <PublicHeroBand
        id="hero"
        kicker="QYVORA platform"
        mark={<img src={chainLogo} alt="QYVORA Chain logo" className="h-14 w-14 object-contain sm:h-16 sm:w-16" />}
        heroArtSrc={chainLogo}
        title="QYVORA Chain"
        description="A tamper-evident ledger that records important learning milestones and CyberPoints activity across QYVORA."
        actions={(
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => void loadChainStatus(true)}
            loading={refreshing}
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            Refresh chain status
          </Button>
        )}
      />

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <section aria-labelledby="chain-overview-title" className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="p-[var(--app-card-pad)] md:p-8">
            <p className="type-label uppercase tracking-[0.12em] text-accent">Ledger overview</p>
            <h2 id="chain-overview-title" className="type-h3 mt-2 font-bold tracking-tight text-text-primary">
              Learning records with integrity checks
            </h2>
            <p className="type-body-sm mt-4 max-w-2xl text-text-secondary">
              QYVORA Chain is a private Proof-of-Authority ledger, not a cryptocurrency. The platform uses it to record events such as completed learning rooms, module milestones, and CyberPoints rewards. Blocks are linked with cryptographic hashes so integrity checks can detect changes to recorded history.
            </p>
          </Card>

          <Card className="flex flex-col gap-4 p-[var(--app-card-pad)] md:p-8" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <h2 className="type-h3 font-bold tracking-tight text-text-primary">Live health</h2>
              {chain && <Badge variant={statusVariant[chain.status]} size="md">{chain.status}</Badge>}
            </div>
            {loading ? (
              <p className="type-body-sm text-text-secondary">Checking the chain service…</p>
            ) : error ? (
              <div className="flex items-start gap-3 text-text-secondary">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-semantic-warning" aria-hidden="true" />
                <p className="type-body-sm">{error}</p>
              </div>
            ) : chain ? (
              <div className="flex items-start gap-3">
                <StatusIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="type-body-sm text-text-secondary">{chain.detail}</p>
                  {chain.checkedAt && (
                    <p className="type-label mt-3 text-text-muted">
                      Last checked {new Date(chain.checkedAt).toLocaleString('en-GB')}
                    </p>
                  )}
                </div>
              </div>
            ) : null}
            <a href="/status" className="mt-auto inline-flex min-h-11 items-center text-sm font-bold text-accent hover:text-text-primary">
              View full QYVORA system status
            </a>
          </Card>
        </section>

        <section aria-labelledby="chain-records-title" className="mt-10">
          <h2 id="chain-records-title" className="type-h3 font-bold tracking-tight text-text-primary">What the chain records</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ['Learning milestones', 'Room and module completion events.'],
              ['CyberPoints', 'Rewards, minting, spending, and transfers.'],
              ['Credentials', 'Credential-related events and verification references.'],
              ['Integrity', 'Hash-linked records checked for consistency.'],
            ].map(([title, description]) => (
              <Card key={title} className="p-4 sm:p-5">
                <h3 className="text-sm font-bold tracking-tight text-text-primary">{title}</h3>
                <p className="type-body-sm mt-2 text-text-secondary">{description}</p>
              </Card>
            ))}
          </div>
        </section>

        <p className="type-label mt-8 max-w-3xl text-text-muted">
          This page provides a high-level overview and service health. It does not expose personal account histories, balances, validator credentials, or the chain write interface.
        </p>
        <div className="mt-14">
          <FinalCtaCard
            title="Need the full platform picture?"
            description="Check system status or explore the QYVORA platform."
            primaryLabel="View system status"
            primaryHref="/status"
            secondaryLabel="Explore tools"
            secondaryHref="/tools"
          />
        </div>
      </PublicContainer>
    </div>
  );
};

export default ChainPage;
