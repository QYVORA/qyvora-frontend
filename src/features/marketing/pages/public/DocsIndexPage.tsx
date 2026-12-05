import React, { useMemo, useState } from 'react';
import { Search, BookOpen } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import Input from '@/shared/components/ui/Input';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import CatalogCard from '@/shared/components/catalog/CatalogCard';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import { TOOLS, TOOL_DOMAIN_LABELS, TOOL_DOMAIN_ORDER, type ToolDomain } from '@/features/marketing/data/tools/registry';
import { TOOL_DOCS } from '@/features/marketing/data/tools';

const DocsIndexPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const groups = useMemo(() => {
    const filtered = needle ? TOOLS.filter((tool) => [tool.name, tool.displayName, tool.summary, tool.domain].some((v) => v.toLowerCase().includes(needle))) : TOOLS;
    return TOOL_DOMAIN_ORDER.map((domain) => ({ domain, tools: filtered.filter((tool) => tool.domain === domain) })).filter((g) => g.tools.length > 0);
  }, [needle]);

  return (
    <div className="w-full bg-canvas">
      <SEO title="Technical Documentation | QYVORA" description="Browse technical documentation, setup guides, command references, and security notes for QYVORA tools." breadcrumbName="Documentation" />
      <PublicHeroBand
        id="hero"
        kicker="QYVORA knowledge base"
        title="Technical documentation"
        description="Browse setup guides, command references, architecture notes, and security documentation for each QYVORA tool."
      />
      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <div className="max-w-xl">
          <Input icon={<Search className="h-4 w-4" aria-hidden="true" />} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search documentation" aria-label="Search tool documentation" />
        </div>
        <div className="mt-12 space-y-12">
          {groups.map(({ domain, tools }) => (
            <section key={domain as ToolDomain} aria-labelledby={`docs-${domain}`}>
              <div className="mb-4">
                <p className="type-label uppercase tracking-[0.12em] text-text-tertiary">Documentation collection</p>
                <h2 id={`docs-${domain}`} className="type-h3 mt-1 font-bold tracking-tight text-text-primary">{TOOL_DOMAIN_LABELS[domain as ToolDomain]}</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {tools.map((tool) => {
                  const doc = TOOL_DOCS[tool.slug] as { summary?: string } | undefined;
                  return (
                    <CatalogCard
                      key={tool.slug}
                      title={tool.displayName}
                      description={(doc && doc.summary) ? doc.summary : tool.summary}
                      href={`/docs/tools/${tool.slug}`}
                      logoSrc={tool.logo}
                      logoAlt={`${tool.displayName} logo`}
                      icon={<BookOpen aria-hidden="true" />}
                      tag={TOOL_DOMAIN_LABELS[tool.domain]}
                      ctaLabel="Read docs"
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-14">
          <FinalCtaCard
            title="Looking for the product view?"
            description="Visit the tools catalog to compare tools before diving into docs."
            primaryLabel="Browse tools"
            primaryHref="/tools"
            secondaryLabel="Back to home"
            secondaryHref="/"
          />
        </div>
      </PublicContainer>
    </div>
  );
};

export default DocsIndexPage;
