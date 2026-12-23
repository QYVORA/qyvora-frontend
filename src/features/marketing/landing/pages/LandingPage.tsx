import React from 'react';
import { useLandingData } from '@/features/marketing/landing/hooks/useLandingData';

import HeroBlock from '@/features/marketing/landing/components/blocks/HeroBlock';
import PathBlock from '@/features/marketing/landing/components/blocks/PathBlock';
import FeaturedLearningBlock from '@/features/marketing/landing/components/blocks/FeaturedLearningBlock';
import ProofBlock from '@/features/marketing/landing/components/blocks/ProofBlock';
import ToolsResearchBlock from '@/features/marketing/landing/components/blocks/ToolsResearchBlock';
import NewsletterBlock from '@/features/marketing/landing/components/blocks/NewsletterBlock';
import FinalCtaBlock from '@/features/marketing/landing/components/blocks/FinalCtaBlock';

import SEO from '@/shared/components/SEO';
import { buildOrganization } from '@/shared/seo/schema';
import { LANDING_PAGE_SEO } from '@/features/marketing/content/seoContent';

/**
 * Landing — the calm six-block landing: hero, choose-your-path, featured
 * learning, product proof, tools/research strip, and one final CTA. The
 * public shell owns navigation and footer; this page owns the message.
 */
const Landing: React.FC = () => {
  const { stats } = useLandingData();

  return (
    <div className="relative w-full bg-canvas">
      <SEO
        {...LANDING_PAGE_SEO}
        schemaData={buildOrganization()}
      />

      <HeroBlock />
      <PathBlock />
      <FeaturedLearningBlock />
      <ProofBlock stats={stats} />
      <ToolsResearchBlock />
      <NewsletterBlock />
      <FinalCtaBlock />
    </div>
  );
};

export default Landing;
