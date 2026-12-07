import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import CatalogCard from '@/shared/components/catalog/CatalogCard';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { ContentCard } from '@/shared/components/ui/card';
import Button from '@/shared/components/ui/Button';
import { getTool, TOOLS, TOOL_DOMAIN_LABELS } from '@/features/marketing/data/tools/registry';
import { getToolDoc } from '@/features/marketing/data/tools';

const ToolLandingPage: React.FC = () => {
  const { slug = '' } = useParams();
  const tool = getTool(slug);
  const doc = getToolDoc(slug);
  if (!tool) return <Navigate to="/tools" replace />;
  const related = TOOLS.filter((t) => t.domain === tool.domain && t.slug !== tool.slug).slice(0, 3);
  const capabilities = (doc?.sections ?? []).slice(0, 4).map((s) => s.title);

  return (
    <div className="w-full bg-canvas">
      <SEO
        title={`${tool.displayName} | QYVORA Tools`}
        description={tool.summary}
        breadcrumbName={tool.displayName}
      />
      <PublicHeroBand
        id="hero"
        kicker={TOOL_DOMAIN_LABELS[tool.domain]}
        title={tool.displayName}
        description={tool.summary}
        mark={tool.logo ? <img src={tool.logo} alt="" className="h-full w-full object-contain" /> : undefined}
        heroArtSrc={tool.logo}
        actions={
          <>
            <Button to={`/docs/tools/${tool.slug}`} size="lg">Read the docs</Button>
            <Button to="/tools" variant="secondary" size="lg">All tools</Button>
          </>
        }
      />
      <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
        <div className="grid gap-6 lg:grid-cols-2">
          <ContentCard
            eyebrow="What it does"
            title="Built for real security workflows"
            description={doc?.summary ?? tool.summary}
            descriptionClassName="line-clamp-none"
          />
          <ContentCard
            eyebrow="Key capabilities"
            title="Core areas"
          >
            <ul className="space-y-3">
              {(capabilities.length ? capabilities : ['Documentation', 'Install guide', 'Usage examples']).map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-text-secondary">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </ContentCard>
        </div>

        {related.length > 0 && (
          <section className="space-y-6" aria-labelledby="related-tools">
            <SectionHeader
              titleId="related-tools"
              kicker="More in this domain"
              title="Related tools"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <CatalogCard
                  key={t.slug}
                  title={t.displayName}
                  description={t.summary}
                  href={`/tools/${t.slug}`}
                  logoSrc={t.logo}
                  logoAlt={`${t.displayName} logo`}
                  tag={TOOL_DOMAIN_LABELS[t.domain]}
                  ctaLabel="View tool"
                />
              ))}
            </div>
          </section>
        )}

        <FinalCtaCard
          title={`Use ${tool.displayName} with confidence.`}
          description="Read the full documentation for setup, usage, and security notes."
          primaryLabel="Read the docs"
          primaryHref={`/docs/tools/${tool.slug}`}
          secondaryLabel="Browse all tools"
          secondaryHref="/tools"
        />
      </PublicContainer>
    </div>
  );
};

export default ToolLandingPage;
