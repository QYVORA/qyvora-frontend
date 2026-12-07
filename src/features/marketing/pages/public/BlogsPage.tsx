import { useMemo, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import EmptyState from '@/shared/components/ui/EmptyState';
import FilterBar from '@/shared/components/ui/FilterBar';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { BLOG_POSTS } from '@/features/marketing/pages/BlogsPage/blogContent';
import BlogCard from './cards/BlogCard';

const BlogsPage = () => {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const resultsRef = useRef<HTMLDivElement>(null);

  /**
   * Tags are ranked by how many articles carry them so recurring topics lead
   * and one-off tags sit behind FilterBar's `+N more` toggle.
   */
  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    BLOG_POSTS.forEach((p) => p.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1)));
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag);
  }, []);

  const tabs = useMemo(
    () => [
      { key: '', label: 'All', count: BLOG_POSTS.length },
      ...allTags.map((tag) => ({ key: tag, label: tag })),
    ],
    [allTags],
  );

  const filtered = useMemo(() => {
    let result = BLOG_POSTS;
    if (activeTag) result = result.filter((p) => p.tags.includes(activeTag));
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q),
      );
    }
    return result;
  }, [activeTag, query]);

  const chooseTag = (tag: string) => {
    setActiveTag(tag);
    if (tag) {
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
    }
  };

  return (
    <div className="min-h-full w-full bg-canvas">
      <SEO
        title="Blog | QYVORA"
        description="Latest insights on cybersecurity, ethical hacking, and offensive security in Africa."
      />
      <PublicHeroBand
        id="hero"
        kicker="Intelligence"
        title="Intelligence Reports"
        description="Security research, walkthroughs, and platform updates from the QYVORA team."
        meta={
          <span className="type-meta inline-flex items-center gap-2">
            <FileText className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="font-bold text-text-primary">{BLOG_POSTS.length}</span>
            Articles
          </span>
        }
      />

      <PublicContainer className="space-y-10 pb-20 pt-10 md:space-y-12 md:pb-24 md:pt-12">
        <SectionHeader
          kicker="Archive"
          title="Articles and field notes"
          description="Filter by topic or search across all published QYVORA research and guides."
        />

        <FilterBar
          tabs={tabs}
          activeTab={activeTag}
          onTabChange={chooseTag}
          tabsAriaLabel="Blog topics"
          maxVisibleTabs={7}
          searchValue={query}
          onSearchChange={setQuery}
          searchPlaceholder="Search articles..."
          searchAriaLabel="Search articles"
          statusText={
            filtered.length === BLOG_POSTS.length
              ? `${BLOG_POSTS.length} articles`
              : `${filtered.length} of ${BLOG_POSTS.length} articles${activeTag ? ` · ${activeTag}` : ''}`
          }
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title="No articles found."
          />
        ) : (
          <div
            ref={resultsRef}
            className="scroll-mt-24 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3"
            tabIndex={-1}
          >
            {filtered.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        )}

        <FinalCtaCard
          title="Practice what you read."
          description="Jump into browser-based labs and bootcamps built around real offensive security workflows."
          primaryLabel="Explore labs"
          primaryHref="/learn?tab=labs"
          secondaryLabel="Browse tools"
          secondaryHref="/tools"
        />
      </PublicContainer>
    </div>
  );
};

export default BlogsPage;
