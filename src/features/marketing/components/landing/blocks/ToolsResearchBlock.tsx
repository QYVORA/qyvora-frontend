import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import anansiLogo from '@/assets/anansi/anansi-main-logo.webp';
import CpLogo from '@/shared/components/CpLogo';
import { QyvoraMark } from '@/shared/components/brand/QyvoraMark';
import Carousel from '@/shared/components/ui/Carousel';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { ResourceCard } from '@/shared/components/ui/card';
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
 * ToolsResearchBlock — a discovery carousel for products and services
 * that are not already covered by the learning and pathway sections.
 */
const ToolsResearchBlock: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="w-full bg-canvas">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <SectionHeader
            kicker={t('marketing.discovery.kicker')}
            title={t('marketing.discovery.title')}
            description={t('marketing.discovery.description')}
            className="mb-10"
          />
        </ScrollReveal>

        <Carousel
          items={discoveryItems}
          keyOf={(item) => item.title}
          ariaLabel="Platform discovery directory"
          columns={{ base: 1, sm: 2, lg: 3 }}
          showCounter
          previousLabel="Previous discovery items"
          nextLabel="Next discovery items"
          renderItem={(item) => (
            <ResourceCard
              to={item.to}
              interactive
              icon={item.visual}
              title={t(item.title)}
              description={t(item.description)}
              className="min-h-[190px]"
              actions={
                <span className="flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                  {t(item.label)}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              }
            />
          )}
        />
      </div>
    </section>
  );
};

export default ToolsResearchBlock;
