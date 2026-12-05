import React, { useMemo, useRef, useState } from 'react';
import { Search, Wrench } from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import SEO from '@/shared/components/SEO';
import CatalogCard from '@/shared/components/catalog/CatalogCard';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import { TOOLS, TOOL_DOMAIN_LABELS, TOOL_DOMAIN_ORDER, type ToolDomain } from '@/features/marketing/data/tools/registry';
import { getToolReadiness } from '@/features/marketing/data/products/registry';

const ToolsIndexPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ToolDomain | ''>('');
  const resultsRef = useRef<HTMLDivElement>(null);
  const allCategories = useMemo(() => TOOL_DOMAIN_ORDER.filter((domain) => TOOLS.some((t) => t.domain === domain)), []);
  const filtered = useMemo(() => {
    let result = TOOLS;
    if (activeCategory) result = result.filter((t) => t.domain === activeCategory);
    if (query) {
      const q = query.toLowerCase();
      result = result.filter((t) => t.displayName.toLowerCase().includes(q) || t.name.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q));
    }
    return result;
  }, [activeCategory, query]);

  return (
    <div className="w-full bg-canvas">
      <SEO title="Open-Source Security Tools | QYVORA" description="Browse QYVORA open-source security tools and open each tool landing page for docs and details." />
      <PublicHeroBand
        id="hero"
        kicker="Open-source tools"
        title="Tools built for real security work"
        description="Browse QYVORA tools, open a tool landing page, then jump into the documentation when you are ready to install or use it."
        actions={<Button to="/docs" variant="secondary" size="lg">Browse documentation</Button>}
      />

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button onClick={() => setActiveCategory('')} aria-pressed={!activeCategory} className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-3 text-xs font-bold uppercase tracking-normal transition-colors ${!activeCategory ? 'bg-accent text-on-accent' : 'border border-border bg-surface-raised text-text-muted hover:border-accent/50 hover:text-accent'}`}>All</button>
            {allCategories.map((category) => (
              <button key={category} onClick={() => { setActiveCategory(category); requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }} aria-pressed={activeCategory === category} className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-3 text-xs font-bold uppercase tracking-normal transition-colors ${activeCategory === category ? 'bg-accent text-on-accent' : 'border border-border bg-surface-raised text-text-muted hover:border-accent/50 hover:text-accent'}`}>
                {TOOL_DOMAIN_LABELS[category]}
              </button>
            ))}
          </div>
          <div className="w-full sm:w-72">
            <Input type="text" icon={<Search className="h-4 w-4" aria-hidden="true" />} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tools" aria-label="Search tools" />
          </div>
        </div>

        <div ref={resultsRef} className="mt-8 scroll-mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" tabIndex={-1}>
          {filtered.map((tool) => (
            <CatalogCard
              key={tool.slug}
              title={tool.displayName}
              description={tool.summary}
              href={`/tools/${tool.slug}`}
              logoSrc={tool.logo}
              logoAlt={`${tool.displayName} logo`}
              icon={<Wrench aria-hidden="true" />}
              tag={getToolReadiness(tool.slug) === 'AVAILABLE' ? TOOL_DOMAIN_LABELS[tool.domain] : getToolReadiness(tool.slug)}
              ctaLabel="View tool"
            />
          ))}
        </div>

        <div className="mt-14">
          <FinalCtaCard
            title="Need the technical details?"
            description="Open the documentation hub for setup guides, commands, and security notes."
            primaryLabel="Open docs hub"
            primaryHref="/docs"
            secondaryLabel="See changelog"
            secondaryHref="/changelog"
          />
        </div>
      </PublicContainer>
    </div>
  );
};

export default ToolsIndexPage;
