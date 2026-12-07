import React, { useMemo, useRef, useState } from 'react';
import { Wrench } from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import FilterBar from '@/shared/components/ui/FilterBar';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import EmptyState from '@/shared/components/ui/EmptyState';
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
  const allCategories = useMemo(
    () => TOOL_DOMAIN_ORDER.filter((domain) => TOOLS.some((t) => t.domain === domain)),
    [],
  );

  const tabs = useMemo(
    () => [
      { key: '', label: 'All', count: TOOLS.length },
      ...allCategories.map((category) => ({
        key: category,
        label: TOOL_DOMAIN_LABELS[category],
        count: TOOLS.filter((t) => t.domain === category).length,
      })),
    ],
    [allCategories],
  );

  const filtered = useMemo(() => {
    let result = TOOLS;
    if (activeCategory) result = result.filter((t) => t.domain === activeCategory);
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (t) =>
          t.displayName.toLowerCase().includes(q) ||
          t.name.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q),
      );
    }
    return result;
  }, [activeCategory, query]);

  return (
    <div className="w-full bg-canvas">
      <SEO
        title="Open-Source Security Tools | QYVORA"
        description="Browse QYVORA open-source security tools and open each tool landing page for docs and details."
      />
      <PublicHeroBand
        id="hero"
        kicker="Open-source tools"
        title="Tools built for real security work"
        description="Browse QYVORA tools, open a tool landing page, then jump into the documentation when you are ready to install or use it."
        actions={<Button to="/docs" variant="secondary" size="lg">Browse documentation</Button>}
      />

      <PublicContainer className="space-y-10 pb-20 pt-10 md:space-y-12 md:pb-24 md:pt-12">
        <SectionHeader
          kicker="Catalogue"
          title="Security tools"
          description="Filter by security domain or search by tool name and capability."
        />

        <FilterBar
          tabs={tabs}
          activeTab={activeCategory}
          onTabChange={(next) => {
            setActiveCategory(next as ToolDomain | '');
            if (next) {
              requestAnimationFrame(() =>
                resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
              );
            }
          }}
          tabsAriaLabel="Tool domains"
          searchValue={query}
          onSearchChange={setQuery}
          searchPlaceholder="Search tools"
          searchAriaLabel="Search tools"
          statusText={
            filtered.length === TOOLS.length
              ? `${TOOLS.length} tools`
              : `${filtered.length} of ${TOOLS.length} tools`
          }
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Wrench className="h-6 w-6" />}
            title="No tools match your search."
          />
        ) : (
          <div
            ref={resultsRef}
            className="scroll-mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            tabIndex={-1}
          >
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
        )}

        <FinalCtaCard
          title="Need the technical details?"
          description="Open the documentation hub for setup guides, commands, and security notes."
          primaryLabel="Open docs hub"
          primaryHref="/docs"
          secondaryLabel="See changelog"
          secondaryHref="/changelog"
        />
      </PublicContainer>
    </div>
  );
};

export default ToolsIndexPage;
