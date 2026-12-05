import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '@/shared/components/ui/PageHeader';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import DocTocNav from '@/shared/components/tools/DocTocNav';
import type { LegalDocument } from './legalTypes';

interface LegalRelatedLink {
  label: string;
  to: string;
}

interface LegalDocumentPageProps {
  doc: LegalDocument;
  actions?: React.ReactNode;
  related?: LegalRelatedLink[];
}

/**
 * LegalDocumentPage — the shared reading surface for every public policy page.
 *
 * Mirrors the Terms of Service composition exactly (PageHeader, wrapping
 * on-page nav, numbered sections) so all legal pages feel like one set.
 */
const LegalDocumentPage: React.FC<LegalDocumentPageProps> = ({ doc, actions, related }) => {
  const tocSections = doc.sections.map((section, idx) => ({
    id: `${doc.slug}-${idx + 1}`,
    label: section.shortTitle ?? section.title,
  }));

  return (
    <div className="min-h-dvh w-full bg-canvas">
      <div className="w-full pt-24 md:pt-28 lg:pt-32">
        <PublicContainer>
          <PageHeader
            kicker={doc.kicker}
            title={doc.title}
            description={doc.summary}
            actions={actions}
            metadata={
              <span className="type-meta inline-flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="text-tiny font-medium uppercase tracking-[0.08em] text-text-muted">
                  Effective{' '}
                  <span className="font-bold text-text-primary">{doc.effectiveDate}</span>
                </span>
                <span className="text-tiny font-medium uppercase tracking-[0.08em] text-text-muted">
                  Updated{' '}
                  <span className="font-bold text-text-primary">{doc.lastUpdated}</span>
                </span>
                <span className="text-tiny font-medium uppercase tracking-[0.08em] text-text-muted">
                  Jurisdiction{' '}
                  <span className="font-bold text-text-primary">{doc.jurisdiction}</span>
                </span>
              </span>
            }
          />
          <DocTocNav sections={tocSections} />
        </PublicContainer>

        <PublicContainer>
          <div className="mt-12 pb-12 md:mt-16 md:pb-16 lg:pb-20">
            <div className="wc-prose">
            {doc.sections.map((section, idx) => (
              <section
                key={idx}
                id={`${doc.slug}-${idx + 1}`}
                className="doc-anchor border-t border-border-subtle py-8 md:py-10"
              >
                <h2 className="flex items-baseline gap-4 text-xl font-bold text-text-primary md:text-2xl">
                  <span className="shrink-0 font-mono text-sm font-medium tabular-nums text-accent">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{section.title}</span>
                </h2>

                {section.body && (
                  <p className="mt-4 text-base leading-7 text-text-secondary md:text-lg md:leading-8">
                    {section.body}
                  </p>
                )}

                {section.bullets.length > 0 && (
                  <ul className="mt-4 flex flex-col gap-3">
                    {section.bullets.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-base leading-7 text-text-secondary md:text-lg md:leading-8"
                      >
                        <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            </div>

            {related && related.length > 0 && (
              <nav aria-label="Related policies" className="mt-8 pt-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">Related policies</h2>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {related.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="inline-flex min-h-[44px] items-center text-sm font-medium text-text-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </PublicContainer>
      </div>
    </div>
  );
};

export default LegalDocumentPage;
