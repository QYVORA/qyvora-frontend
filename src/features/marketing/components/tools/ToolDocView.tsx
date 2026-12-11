import React from 'react';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import SEO from '@/shared/components/SEO';
import DocBlocks from './DocBlocks';
import DocHeader from './DocHeader';
import DocPager, { DocColophon } from './DocPager';
import DocsPageNavigation from '@/features/marketing/components/tools/docs/DocsPageNavigation';
import DocTocNav from '@/shared/components/tools/DocTocNav';
import type { DocFact } from '@/features/marketing/components/tools/docs/DocFacts';
import { getToolOrThrow, type ToolEntry } from '@/features/marketing/data/tools/registry';
import type { ToolDoc } from '@/features/marketing/data/tools/types';
import { getToolSeo } from '@/shared/seo/toolSeo';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

/** Facts derived from the registry, so no page repeats tool metadata by hand. */
const factsFor = (tool: ToolEntry): DocFact[] => {
  const facts: DocFact[] = [
    { label: 'Repository', value: tool.repo },
    { label: 'Go module', value: tool.module },
    { label: 'Go version', value: tool.goVersion },
  ];

  if (tool.binary) facts.push({ label: 'Binary', value: tool.binary });
  facts.push({ label: 'Entrypoint', value: tool.entrypoint });
  facts.push({
    label: 'License',
    value: tool.license ?? 'No license text committed',
    mono: Boolean(tool.license),
  });

  return facts;
};

interface ToolDocViewProps {
  doc: ToolDoc;
}

/**
 * ToolDocView — the single renderer for every tool documentation page.
 *
 * A page is its data plus this layout: heading, facts, then one section per
 * topic separated by rules. Because every tool goes through the same renderer,
 * a page can never drift into a different visual language, and the sections
 * stay in the order shown in the in-document table of contents.
 */
const ToolDocView: React.FC<ToolDocViewProps> = ({ doc }) => {
  const tool = getToolOrThrow(doc.slug);
  const seo = getToolSeo(doc.slug);

  return (
    <>
      <SEO
        title={seo?.title ?? doc.seoTitle}
        description={seo?.description ?? doc.seoDescription}
        canonical={seo?.canonical}
        image={seo?.image}
        schemaData={seo?.schema}
        breadcrumbName={tool.displayName}
      />

      <article className="wc-prose mx-auto w-full px-[var(--app-gutter,12px)] py-10 md:py-14">
        <DocsPageNavigation tool={tool} />
        <DocHeader tool={tool} summary={doc.summary} facts={factsFor(tool)} />
        <section aria-labelledby="docs-toc-title" className="my-8 border-y border-border-subtle py-5">
          <h2 id="docs-toc-title" className="text-lg font-bold text-text-primary">
            On this page
          </h2>
          <DocTocNav sections={doc.sections.map(({ id, label }) => ({ id, label }))} />
        </section>

        {doc.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-28 py-10"
          >
            <header className="mb-6">
              {section.kicker && (
              <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">
                  {section.kicker}
                </p>
              )}
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-text-primary md:text-3xl">
                {section.title}
              </h2>
              {section.description && (
                <p className="mt-3 max-w-prose text-sm leading-7 text-text-secondary md:text-base md:leading-8">
                  {section.description}
                </p>
              )}
            </header>

            <DocBlocks blocks={section.blocks} tool={tool} />
          </section>
        ))}

        <DocPager slug={tool.slug} />

        <FinalCtaCard
          title="Browse the documentation library."
          description="Find technical guides and references across the QYVORA toolkit, or return to the product catalogue."
          primaryLabel="Open documentation library"
          primaryHref={PUBLIC_ROUTES.docs}
          secondaryLabel="Tool catalogue"
          secondaryHref="/tools"
        />

        <DocColophon />
      </article>
    </>
  );
};

export default ToolDocView;
