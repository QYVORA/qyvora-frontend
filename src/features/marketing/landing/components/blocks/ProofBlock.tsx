import React from 'react';
import { Users, Bug, ShieldCheck, ArrowUpRight, GraduationCap, Box } from 'lucide-react';
import { Card, Metric } from '@/shared/components/ui/Card';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import CpLogo from '@/shared/components/CpLogo';
import ScrollReveal from '@/shared/components/ScrollReveal';
import type { BackendStats } from '@/features/marketing/landing/components/types';
import {
  LANDING_PROOF_CP_PATH,
  LANDING_PROOF_COPY,
  LANDING_PROOF_METRIC_LABELS,
} from '@/features/marketing/landing/data/landingContent';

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

  return (
    <section className="w-full bg-surface">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <SectionHeader
            kicker={LANDING_PROOF_COPY.kicker}
            title={LANDING_PROOF_COPY.title}
            description={LANDING_PROOF_COPY.description}
            className="mb-10"
          />
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => (
              <Card
                key={metric.label}
                to={metric.to}
                interactive={Boolean(metric.to)}
                ariaLabel={metric.to ? `View CyberPoints: ${metric.label}` : undefined}
                className="group relative bg-canvas p-[var(--app-card-pad)]"
              >
                <Metric
                  label={metric.label}
                  value={metric.value}
                  icon={metric.icon}
                  accent={metric.accent}
                />
                {metric.to && (
                  <ArrowUpRight
                    className="pointer-events-none absolute right-4 top-4 h-4 w-4 text-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden="true"
                  />
                )}
              </Card>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ProofBlock;
