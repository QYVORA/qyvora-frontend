import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import anansiLogo from '@/assets/anansi/anansi-main-logo.webp';
import CpLogo from '@/shared/components/CpLogo';
import { QyvoraMark } from '@/shared/components/brand/QyvoraMark';
import { Card } from '@/shared/components/ui/Card';
import ScrollReveal from '@/shared/components/ScrollReveal';
import { useTranslation, type DashboardTranslationKey } from '@/shared/components/dashboard/useTranslation';

const discoveryItems = [
  {
    title: 'marketing.discovery.tools.title',
    description: 'marketing.discovery.tools.description',
    to: '/tools',
    label: 'marketing.discovery.tools.action',
    visual: <img src={anansiLogo} alt="" aria-hidden="true" className="h-10 w-auto object-contain" />,
  },
  {
    title: 'marketing.discovery.ai.title',
    description: 'marketing.discovery.ai.description',
    to: '/ai',
    label: 'marketing.discovery.ai.action',
    visual: <img src="/images/qyvora-ai-main-logo.webp" alt="" aria-hidden="true" className="h-10 w-auto object-contain" />,
  },
  {
    title: 'marketing.discovery.services.title',
    description: 'marketing.discovery.services.description',
    to: '/services',
    label: 'marketing.discovery.services.action',
    visual: <QyvoraMark className="h-10 w-10" />,
  },
  {
    title: 'marketing.discovery.points.title',
    description: 'marketing.discovery.points.description',
    to: '/cp',
    label: 'marketing.discovery.points.action',
    visual: <CpLogo className="h-10 w-10" alt="" />,
  },
  {
    title: 'marketing.discovery.research.title',
    description: 'marketing.discovery.research.description',
    to: '/blog',
    label: 'marketing.discovery.research.action',
    visual: <BookOpen className="h-8 w-8" aria-hidden="true" />,
  },
] satisfies { title: DashboardTranslationKey; description: DashboardTranslationKey; label: DashboardTranslationKey; to: string; visual: React.ReactNode }[];

/**
 * ToolsResearchBlock — a compact discovery directory for products and services
 * that are not already covered by the learning and pathway sections.
 */
const ToolsResearchBlock: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="w-full bg-canvas">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="mb-10 max-w-2xl">
            <p className="type-label mb-1.5 uppercase tracking-[0.12em] text-accent">
              {t('marketing.discovery.kicker')}
            </p>
            <h2 className="type-h2 text-3xl font-bold text-text-primary md:text-5xl">
              {t('marketing.discovery.title')}
            </h2>
            <p className="type-body mt-2">{t('marketing.discovery.description')}</p>
          </div>
        </ScrollReveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {discoveryItems.map((item) => (
            <Card key={item.title} to={item.to} interactive className="flex min-h-[200px] items-start gap-4 p-[var(--app-card-pad)]">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center text-accent">
                {item.visual}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="text-base font-bold text-text-primary">{t(item.title)}</span>
                <span className="type-body text-sm">{t(item.description)}</span>
                <span className="flex min-h-[48px] items-center gap-2 text-sm font-bold text-accent">
                  {t(item.label)}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </span>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ToolsResearchBlock;
