import { SITE_CONFIG } from '@/features/marketing/content/siteConfig';

export type AboutTileKey = 'team' | 'leadership' | 'contact' | 'security' | 'legal';

export interface AboutTile {
  key: AboutTileKey;
  to: string;
  title: string;
  desc: string;
  cta: string;
}

export interface AboutNameMeaningCopy {
  kicker: string;
  title: string;
  description: string;
}

export interface AboutTrustCopy {
  kicker: string;
  title: string;
  description: string;
  complianceLink: string;
  privacyLink: string;
  practiceTitle: string;
  practices: readonly string[];
}

export const ABOUT_NAME_MEANING_COPY: AboutNameMeaningCopy = {
  kicker: 'The name',
  title: SITE_CONFIG.brand.nameMeaning,
  description:
    'Question assumptions, own the risk you accept, and adapt as the threat landscape moves. That is how we train operators and approach every assessment.',
};

export const ABOUT_TILES: AboutTile[] = [
  {
    key: 'team',
    to: '/about/team',
    title: 'The team',
    desc: `Discover everyone working at ${SITE_CONFIG.brand.name} across leadership, security, and engineering.`,
    cta: 'Meet the team',
  },
  {
    key: 'leadership',
    to: '/about/team',
    title: 'Leadership',
    desc: `The five founding and executive leaders steering ${SITE_CONFIG.brand.name}'s mission and operations.`,
    cta: 'Meet the leadership',
  },
  {
    key: 'contact',
    to: '/contact',
    title: 'Contact',
    desc: 'Reach the desk directly: partnerships, services, and research inquiries.',
    cta: 'Contact the desk',
  },
  {
    key: 'security',
    to: '/security',
    title: 'Security & compliance',
    desc: 'Responsible disclosure, our privacy commitments, and the standards we are evaluating.',
    cta: 'Review our posture',
  },
  {
    key: 'legal',
    to: '/terms',
    title: 'Legal',
    desc: 'Terms of service governing use of the platform.',
    cta: 'Read the terms',
  },
];

export const ABOUT_TRUST_COPY: AboutTrustCopy = {
  kicker: 'Security, privacy & responsible technology',
  title: 'We publish our posture, not badges.',
  description: `${SITE_CONFIG.brand.name} trains defenders and sells security work, so we hold our own platform to the same standard. We are still building our formal security and privacy programme. Until certifications are earned, we describe our status plainly instead of implying assurance we cannot prove.`,
  complianceLink: 'Read our compliance posture',
  privacyLink: 'Privacy Policy',
  practiceTitle: 'What that means in practice',
  practices: [
    'Security reports are handled through our responsible disclosure process.',
    'Personal data is handled under our Privacy Policy and applicable data-protection law.',
    'Framework status is published on our Security page, with no unverified certification claims.',
  ],
};
