import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Bug, ShieldCheck, ArrowUpRight, GraduationCap, Box, Zap } from 'lucide-react';
import { Metric } from '@/shared/components/ui/Card';
import CpLogo from '@/shared/components/CpLogo';
import ScrollReveal from '@/shared/components/ScrollReveal';
import type { BackendStats } from '@/features/marketing/components/landing/types';
import {
  LANDING_PROOF_CP_PATH,
  LANDING_PROOF_COPY,
  LANDING_PROOF_METRIC_LABELS,
} from '@/features/marketing/content/landingContent';

interface ProofBlockProps {
  stats: BackendStats | null;
}

const formatNumber = (value: number): string => {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(value >= 10_000_000_000 ? 0 : 1)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(value >= 100_000 ? 0 : 1)}k`;
  }
  return `${value}`;
};

/**
 * ProofBlock — actual platform outcomes only. Each metric maps to a live
 * backend figure; nothing is hardcoded marketing filler.
 */
const ProofBlock: React.FC<ProofBlockProps> = ({ stats }) => {
  const s = stats?.stats;
  const metrics: { label: string; value: string; icon: React.ReactNode; accent?: boolean; to?: string }[] = [
    { label: LANDING_PROOF_METRIC_LABELS.studentsEnrolled, value: formatNumber(s?.studentsCount ?? 0), icon: <GraduationCap className="h-6 w-6" aria-hidden="true" />, accent: true },
    { label: LANDING_PROOF_METRIC_LABELS.professionalsTrained, value: formatNumber(s?.learnersTrained ?? 0), icon: <Users className="h-6 w-6" aria-hidden="true" /> },
    { label: LANDING_PROOF_METRIC_LABELS.bootcampLaunches, value: formatNumber(s?.bootcampsCount ?? 0), icon: <ShieldCheck className="h-6 w-6" aria-hidden="true" /> },
    { label: LANDING_PROOF_METRIC_LABELS.zeroDayProducts, value: formatNumber(s?.zeroDayProductsCount ?? 0), icon: <Box className="h-6 w-6" aria-hidden="true" /> },
    { label: LANDING_PROOF_METRIC_LABELS.vulnerabilitiesIdentified, value: formatNumber(s?.vulnerabilitiesIdentified ?? 0), icon: <Bug className="h-6 w-6" aria-hidden="true" /> },
    { label: LANDING_PROOF_METRIC_LABELS.cpPoolSize, value: formatNumber(s?.cpPoolSize ?? 0), icon: <CpLogo className="h-6 w-6" aria-hidden="true" />, to: LANDING_PROOF_CP_PATH },
  ];

  const cardClass = 'relative rounded-2xl border border-border-subtle bg-canvas p-[var(--app-card-pad)]';

  return (
    <section className="w-full bg-surface">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="mb-10 max-w-2xl">
            <p className="type-label mb-1.5 uppercase tracking-[0.12em] text-accent">
              {LANDING_PROOF_COPY.kicker}
            </p>
            <h2 className="type-h2 text-3xl font-bold text-text-primary md:text-5xl">
              {LANDING_PROOF_COPY.title}
            </h2>
            <p className="type-body mt-2">{LANDING_PROOF_COPY.description}</p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) =>
              metric.to ? (
                <Link
                  key={metric.label}
                  to={metric.to}
                  aria-label={`View CyberPoints: ${metric.label}`}
                  className={`group ${cardClass} transition-colors hover:border-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
                >
                  <Metric
                    label={metric.label}
                    value={metric.value}
                    icon={metric.icon}
                    accent={metric.accent}
                  />
                  <ArrowUpRight
                    className="pointer-events-none absolute right-4 top-4 h-4 w-4 text-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                <div key={metric.label} className={cardClass}>
                  <Metric
                    label={metric.label}
                    value={metric.value}
                    icon={metric.icon}
                    accent={metric.accent}
                  />
                </div>
              ),
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ProofBlock;