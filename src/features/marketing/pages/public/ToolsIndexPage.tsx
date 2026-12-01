import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Library, Search } from 'lucide-react';
import { Card } from '@/shared/components/ui/Card';
import Button from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';
import ReadinessBadge from '@/shared/components/ui/ReadinessBadge';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import SEO from '@/shared/components/SEO';
import {
  TOOLS as TOOL_REGISTRY,
  TOOL_DOMAIN_LABELS,
  TOOL_DOMAIN_ORDER,
  type ToolDomain,
} from '@/features/marketing/data/tools/registry';
import { TOOLS_INDEX_PAGE_COPY } from '@/features/marketing/content/seoContent';
import { getToolReadiness } from '@/features/marketing/data/products/registry';

interface ToolCard {
  path: string;
  slug: string;
  name: string;
  logo?: string;
  title: string;
  category: ToolDomain;
  desc: string;
}

/**
 * The index is a projection of the tool registry, never a second hand-written
 * list. Registry entries own the name, logo and one-line summary, so a card can
 * never advertise a description that has drifted from the tool's own page — and
 * a tool that gains a registry entry (with a route, a doc page and a sitemap
 * entry) appears here automatically.
 *
 * Categories use `TOOL_DOMAIN_LABELS` so the chips match the grouping used by
 * the tool sidebar, instead of a second, finer taxonomy that only existed here.
 */
const TOOLS: ToolCard[] = TOOL_REGISTRY.map((tool) => ({
  path: tool.path,
  slug: tool.slug,
  name: tool.name,
  logo: tool.logo,
  title: tool.displayName,
  category: tool.domain,
  desc: tool.summary,
}));


/**
 * ToolsIndexPage — calm index of the open-source tool docs. One compact card
 * per tool, whole card links to the documentation page. Category chips + search
 * filter the grid the same way the blogs page does.
 */
const ToolsIndexPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ToolDomain | ''>('');
  const resultsRef = useRef<HTMLDivElement>(null);

  // Registry order, so the chips read in the same order as the tool sidebar.
  const allCategories = useMemo(
    () => TOOL_DOMAIN_ORDER.filter((domain) => TOOLS.some((t) => t.category === domain)),
    [],
  );

  const filtered = useMemo(() => {
    let result = TOOLS;
    if (activeCategory) result = result.filter((t) => t.category === activeCategory);
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q),
      );
    }
    return result;
  }, [activeCategory, query]);

  const chooseCategory = (category: ToolDomain | '') => {
    setActiveCategory(category);
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  return (
    <div className="w-full bg-canvas">
      <SEO {...TOOLS_INDEX_PAGE_COPY.seo} />
      <PublicHeroBand
        id="hero"
        kicker={TOOLS_INDEX_PAGE_COPY.header.kicker}
        title={TOOLS_INDEX_PAGE_COPY.header.title}
        description={TOOLS_INDEX_PAGE_COPY.header.description(TOOLS.length)}
        actions={
          <Button to="/changelog" variant="secondary" size="lg">
            {TOOLS_INDEX_PAGE_COPY.changelogAction}
          </Button>
        }
      />

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <div className="mt-10 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => chooseCategory('')}
              aria-pressed={!activeCategory}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-3 text-xs font-bold uppercase tracking-normal transition-colors ${
                !activeCategory ? 'bg-accent text-on-accent' : 'border border-border bg-surface-raised text-text-muted hover:border-accent/50 hover:text-accent'
              }`}
            >
              {TOOLS_INDEX_PAGE_COPY.allCategoryLabel}
            </button>
            {allCategories.map((category) => (
              <button
                key={category}
                onClick={() => chooseCategory(category)}
                aria-pressed={activeCategory === category}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-3 text-xs font-bold uppercase tracking-normal transition-colors ${
                  activeCategory === category ? 'bg-accent text-on-accent' : 'border border-border bg-surface-raised text-text-muted hover:border-accent/50 hover:text-accent'
                }`}
              >
                {TOOL_DOMAIN_LABELS[category]}
              </button>
            ))}
          </div>
          <div className="w-full sm:w-64">
            <Input
              type="text"
              icon={<Search className="h-4 w-4" aria-hidden="true" />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={TOOLS_INDEX_PAGE_COPY.searchPlaceholder}
              aria-label={TOOLS_INDEX_PAGE_COPY.searchAriaLabel}
            />
          </div>
          <p className="type-meta" role="status" aria-live="polite">
            {filtered.length === TOOLS.length
              ? `${TOOLS.length} tools`
              : `${filtered.length} of ${TOOLS.length} tools${activeCategory ? ` · ${TOOL_DOMAIN_LABELS[activeCategory]}` : ''}`}
          </p>
        </div>

        <div ref={resultsRef} className="mt-8 scroll-mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" tabIndex={-1}>
          {filtered.map((tool) => (
            <Card key={tool.path} to={tool.path} interactive className="flex h-full flex-col gap-0 p-0">
              <div className="relative mb-5 flex aspect-[16/9] w-full items-center justify-center overflow-hidden border-b border-border-subtle bg-surface-raised px-6 py-4">
                {tool.logo ? (
                  <>
                    <img src={tool.logo} alt="" aria-hidden="true" className="learning-hero-art" />
                    <img
                      src={tool.logo}
                      alt=""
                      aria-hidden="true"
                      className="relative z-content-raised max-h-full w-[min(70%,16rem)] object-contain"
                    />
                  </>
                ) : (
                  <Library className="relative z-content-raised h-16 w-16 text-accent" aria-hidden="true" />
                )}
                <ReadinessBadge status={getToolReadiness(tool.slug)} className="absolute right-3 top-3 z-raised" />
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-4 px-6 pb-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold tracking-tight text-text-primary">
                      {tool.title}
                    </h3>
                    <span className="type-meta text-text-tertiary">{tool.name}</span>
                  </div>
                </div>

                <p className="type-body-sm flex-1 line-clamp-3">{tool.desc}</p>

                <span className="flex min-h-[48px] items-center gap-1.5 border-t border-border-subtle pt-3 text-sm font-bold text-accent">
                  {TOOLS_INDEX_PAGE_COPY.docsAction}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      </PublicContainer>
    </div>
  );
};

export default ToolsIndexPage;
