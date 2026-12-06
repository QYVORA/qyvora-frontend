import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import CatalogCard from '@/shared/components/catalog/CatalogCard';
import { Card } from '@/shared/components/ui/Card';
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
      <SEO title={`${tool.displayName} | QYVORA Tools`} description={tool.summary} breadcrumbName={tool.displayName} />
      <PublicHeroBand
        id="hero"
        kicker={TOOL_DOMAIN_LABELS[tool.domain]}
        title={tool.displayName}
        description={tool.summary}
        mark={tool.logo ? <img src={tool.logo} alt="" className="h-full w-full object-contain" /> : undefined}
        actions={<>
          <Button to={`/docs/tools/${tool.slug}`} size="lg">Read the docs</Button>
          <Button to="/tools" variant="secondary" size="lg">All tools</Button>
        </>}
      />
      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-[var(--app-card-pad)] md:p-8">
            <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">What it does</p>
            <h2 className="type-h3 mt-3 font-bold text-text-primary">Built for real security workflows</h2>
            <p className="type-body-sm mt-4 text-text-secondary">{doc?.summary ?? tool.summary}</p>
          </Card>
          <Card className="p-[var(--app-card-pad)] md:p-8">
            <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">Key capabilities</p>
            <ul className="mt-4 space-y-3">
              {(capabilities.length ? capabilities : ['Documentation', 'Install guide', 'Usage examples']).map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-text-secondary"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />{item}</li>
              ))}
            </ul>
          </Card>
        </div>

        {related.length > 0 && (
          <section className="mt-14" aria-labelledby="related-tools">
            <h2 id="related-tools" className="type-h3 font-bold tracking-tight text-text-primary">Related tools</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <CatalogCard key={t.slug} title={t.displayName} description={t.summary} href={`/tools/${t.slug}`} logoSrc={t.logo} logoAlt={`${t.displayName} logo`} tag={TOOL_DOMAIN_LABELS[t.domain]} ctaLabel="View tool" />
              ))}
            </div>
          </section>
        )}

        <div className="mt-14">
          <FinalCtaCard
            title={`Use ${tool.displayName} with confidence.`}
            description="Read the full documentation for setup, usage, and security notes."
            primaryLabel="Read the docs"
            primaryHref={`/docs/tools/${tool.slug}`}
            secondaryLabel="Browse all tools"
            secondaryHref="/tools"
          />
        </div>
      </PublicContainer>
    </div>
  );
};

export default ToolLandingPage;
