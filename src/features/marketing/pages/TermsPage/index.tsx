import React from 'react';
import { ArrowRight } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import Button from '@/shared/components/ui/Button';
import LegalDocumentPage from '@/features/marketing/pages/legal/LegalDocumentPage';
import type { LegalDocument } from '@/features/marketing/pages/legal/legalTypes';
import { termsData } from './termsData';

const termsDocument: LegalDocument = {
  slug: 'terms',
  kicker: 'Legal Framework',
  title: 'Terms of Service',
  summary:
    'These terms govern your use of all QYVORA platforms, training programs, and professional services.',
  effectiveDate: termsData.effectiveDate,
  lastUpdated: termsData.lastUpdated,
  jurisdiction: termsData.jurisdiction,
  sections: termsData.sections,
};

const TermsPage: React.FC = () => (
  <>
    <SEO
      title="Terms of Service | QYVORA"
      description="QYVORA terms of service and usage policies."
      breadcrumbName="Terms of Service"
    />
    <LegalDocumentPage
      doc={termsDocument}
      actions={
        <Button to="/contact" variant="secondary" trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
          Contact us
        </Button>
      }
      related={[
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Cookie Policy', to: '/cookies' },
        { label: 'Security & Responsible Disclosure', to: '/security' },
        { label: 'Refund & Cancellation', to: '/refund-policy' },
        { label: 'Accessibility', to: '/accessibility' },
        { label: 'Community Guidelines', to: '/acceptable-use' },
      ]}
    />
  </>
);

export default TermsPage;
