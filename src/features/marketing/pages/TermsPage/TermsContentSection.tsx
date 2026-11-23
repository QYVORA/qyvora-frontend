import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '@/shared/components/ui/PageHeader';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import DocTocNav from '@/shared/components/tools/DocTocNav';
import { termsData } from './termsData';

const TOC_SECTIONS = termsData.sections.map((section, idx) => ({
  id: `terms-${idx + 1}`,
  label: section.shortTitle ?? section.title,
}));

const TermsContentSection: React.FC = () => {
  return (
    <div className="min-h-full flex flex-col pb-12 md:pb-16 lg:pb-20">
      <PublicContainer>
        <PageHeader
          kicker="Legal Framework"
          title="Terms of Service"
          description={
            <>
              These terms govern your use of all QYVORA platforms, training programs, and
              professional services. Questions? Reach out via the{' '}
              <Link to="/contact" className="text-accent hover:underline">contact page</Link>.
            </>
          }
          metadata={
            <span className="type-meta inline-flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-text-muted">
                Effective{' '}
                <span className="font-bold text-text-primary">{termsData.effectiveDate}</span>
              </span>
              <span className="text-xs font-black uppercase tracking-widest text-text-muted">
                Jurisdiction{' '}
                <span className="font-bold text-text-primary">{termsData.jurisdiction}</span>
              </span>
            </span>
          }
        />
        <DocTocNav sections={TOC_SECTIONS} />
      </PublicContainer>

      <PublicContainer>
        <div className="mt-12 md:mt-16">
          {termsData.sections.map((section, idx) => (
            <section key={idx} id={`terms-${idx + 1}`} className="doc-anchor py-10 md:py-12">
              <h2 className="flex items-baseline gap-4 text-xl font-semibold tracking-tight text-text-primary md:text-2xl">
                <span className="shrink-0 font-mono text-sm font-medium text-accent">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{section.title}</span>
              </h2>

              {section.body && (
                <p className="mt-5 max-w-[72ch] text-sm leading-7 text-text-secondary md:text-base md:leading-8">
                  {section.body}
                </p>
              )}

              {section.bullets.length > 0 && (
                <ul className="mt-5 flex max-w-[72ch] flex-col gap-3">
                  {section.bullets.map((bullet, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm leading-7 text-text-secondary md:text-base md:leading-8"
                    >
                      <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <nav aria-label="Related policies" className="mt-8 pt-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">Related policies</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {[
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Cookie Policy', to: '/cookies' },
                { label: 'Security & Responsible Disclosure', to: '/security' },
                { label: 'Refund & Cancellation', to: '/refund-policy' },
                { label: 'Accessibility', to: '/accessibility' },
                { label: 'Community Guidelines', to: '/acceptable-use' },
              ].map((link) => (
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
        </div>
      </PublicContainer>
    </div>
  );
};

export default TermsContentSection;
export { TermsContentSection };