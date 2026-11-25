import { SITE_CONFIG } from '@/features/marketing/content/siteConfig';

export type ComplianceFrameworkStatus = 'Under consideration' | 'Applicable where relevant' | 'Applicable law';

export interface ComplianceFramework {
  name: string;
  scope: string;
  status: ComplianceFrameworkStatus;
  variant: 'default' | 'info';
}

export const COMPLIANCE_FRAMEWORKS: ComplianceFramework[] = [
  {
    name: 'ISO/IEC 27001:2022',
    scope: 'Information security management system',
    status: 'Under consideration',
    variant: 'default',
  },
  {
    name: 'ISO/IEC 27701',
    scope: 'Privacy information management',
    status: 'Under consideration',
    variant: 'default',
  },
  {
    name: 'ISO 9001:2015',
    scope: 'Quality management system',
    status: 'Under consideration',
    variant: 'default',
  },
  {
    name: 'ISO/IEC 42001:2023',
    scope: 'AI management system',
    status: 'Under consideration',
    variant: 'default',
  },
  {
    name: 'SOC 2',
    scope: 'Security, availability, and confidentiality controls',
    status: 'Under consideration',
    variant: 'default',
  },
  {
    name: 'GDPR',
    scope: 'EU/EEA personal data protection',
    status: 'Applicable where relevant',
    variant: 'info',
  },
  {
    name: 'Ghana Data Protection Act, 2012 (Act 843)',
    scope: 'Ghana personal data protection',
    status: 'Applicable law',
    variant: 'info',
  },
];

export interface CompliancePostureCopy {
  kicker: string;
  title: string;
  description: string;
  privacyLink: string;
  securityLink: string;
  frameworkHeading: string;
  statusNote: string;
}

export const COMPLIANCE_POSTURE_COPY: CompliancePostureCopy = {
  kicker: 'Trust & compliance',
  title: 'Security and compliance posture',
  description: `${SITE_CONFIG.brand.name} is building its security, privacy, and quality programme. The frameworks below are under consideration or apply by law. We do not claim certification against any standard listed below, and we do not display badges we have not earned.`,
  privacyLink: 'Privacy Policy',
  securityLink: 'Security & Responsible Disclosure policy',
  frameworkHeading: 'Framework status',
  statusNote: 'Status reflects our internal assessment as of November 2026. It is not a certification, audit opinion, or legal guarantee.',
};
