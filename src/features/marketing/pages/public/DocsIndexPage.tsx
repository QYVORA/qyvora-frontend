import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import Input from '@/shared/components/ui/Input';
import { Card } from '@/shared/components/ui/Card';
import { ToolMark } from '@/shared/components/domain';
import {
  TOOLS,
  TOOL_DOMAIN_LABELS,
  TOOL_DOMAIN_ORDER,
  type ToolDomain,
} from '@/features/marketing/data/tools/registry';
import { TOOL_DOCS } from '@/features/marketing/data/tools';

const DocsIndexPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const filtered = needle
      ? TOOLS.filter((tool) =>
          [tool.name, tool.displayName, tool.summary, tool.domain]
            .some((value) => value.toLowerCase().includes(needle)),
        )
      : TOOLS;

    return TOOL_DOMAIN_ORDER.map((domain) => ({
      domain,
      tools: filtered.filter((tool) => tool.domain === domain),
    })).filter((group) => group.tools.length > 0);
  }, [needle]);

  const shownCount = groups.reduce((count, group) => count + group.tools.length, 0);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:px-12 lg:pt-14">
      <SEO
        title="Technical Documentation | QYVORA"
        description="Browse technical documentation, setup guides, command references, and security notes for QYVORA tools."
        breadcrumbName="Documentation"
      />

      <header className="max-w-3xl">
        <p className="type-label uppercase tracking-[0.14em] text-accent">QYVORA knowledge base</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-text-primary sm:text-5xl">
          Technical documentation
        </h1>
        <p className="type-body mt-4 max-w-2xl text-text-secondary">
          Browse setup guides, command references, architecture notes, and security documentation for each QYVORA tool.
        </p>
        <div className="mt-7 max-w-xl">
          <Input
            icon={<Search className="h-4 w-4" aria-hidden="true" />}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search documentation"
            aria-label="Search tool documentation"
          />
          <p className="sr-only" role="status" aria-live="polite">
            {shownCount} documentation projects shown
          </p>
        </div>
      </header>

      <div className="mt-12 space-y-12">
        {groups.length === 0 ? (
          <Card className="p-6">
            <p className="type-body-sm text-text-secondary">No documentation matches “{query.trim()}”.</p>
          </Card>
        ) : groups.map(({ domain, tools }) => (
          <section key={domain as ToolDomain} aria-labelledby={`docs-${domain}`}>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="type-label uppercase tracking-[0.12em] text-text-tertiary">Documentation collection</p>
                <h2 id={`docs-${domain}`} className="type-h3 mt-1 font-bold tracking-tight text-text-primary">
                  {TOOL_DOMAIN_LABELS[domain as ToolDomain]}
                </h2>
              </div>
              <span className="type-label text-text-muted">{tools.length} {tools.length === 1 ? 'project' : 'projects'}</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {tools.map((tool) => {
                const doc = TOOL_DOCS[tool.slug];
                return (
                  <Card key={tool.slug} className="flex min-h-52 flex-col p-5">
                    <div className="flex items-start gap-3">
                      <ToolMark logo={tool.logo} label={tool.displayName} size="lg" />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-black tracking-wide text-text-primary">{tool.displayName}</h3>
                        <p className="type-label mt-1 text-text-tertiary">{TOOL_DOMAIN_LABELS[tool.domain]}</p>
                      </div>
                    </div>
                    <p className="type-body-sm mt-4 flex-1 text-text-secondary">{doc?.summary ?? tool.summary}</p>
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
                      <span className="type-label text-text-muted">
                        {doc?.sections.length ?? 0} guide sections
                      </span>
                      <Link
                        to={tool.path}
                        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-accent transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                        Read docs
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="type-label mt-12 border-t border-border-subtle pt-5 text-text-muted">
        Tool documentation is maintained with each project. Follow its repository link from the tool guide for source and release details.
      </p>
    </div>
  );
};

export default DocsIndexPage;
