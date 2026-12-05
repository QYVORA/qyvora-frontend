import { BETA_PAGE_COPY } from '@/features/marketing/content/betaData';
import { QYVORA_AI_BETA_COPY } from '@/features/marketing/content/qyvoraAiBetaData';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

export interface SitemapLink {
  label: string;
  to: string;
}

export interface SitemapGroup {
  title: string;
  links: SitemapLink[];
}

export const SITEMAP_GROUPS: SitemapGroup[] = [
  {
    title: 'Start here',
    links: [
      { label: 'Home', to: PUBLIC_ROUTES.home },
      { label: 'Learn', to: PUBLIC_ROUTES.learn },
      { label: 'Hacker Protocol Bootcamp', to: PUBLIC_ROUTES.bootcamp },
      { label: 'QOSE', to: PUBLIC_ROUTES.qose },
      { label: 'Simulations', to: PUBLIC_ROUTES.simulations },
      { label: 'Tools', to: PUBLIC_ROUTES.tools },
      { label: 'Documentation library', to: PUBLIC_ROUTES.docs },
      { label: QYVORA_AI_BETA_COPY.linkLabel, to: PUBLIC_ROUTES.qyvoraAi },
      { label: QYVORA_AI_BETA_COPY.linkLabel, to: PUBLIC_ROUTES.qyvoraAi },
      { label: 'Cheat sheets', to: PUBLIC_ROUTES.resources },
      { label: 'Changelog', to: PUBLIC_ROUTES.changelog },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Leaderboard', to: PUBLIC_ROUTES.leaderboard },
      { label: 'CyberPoints', to: PUBLIC_ROUTES.cyberPoints },
      { label: 'Zero-Day Market', to: PUBLIC_ROUTES.zeroDayMarket },
      { label: 'Community guidelines', to: PUBLIC_ROUTES.acceptableUse },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: PUBLIC_ROUTES.about },
      { label: 'Team', to: PUBLIC_ROUTES.team },
      { label: 'Leadership', to: PUBLIC_ROUTES.leadership },
      { label: 'Services', to: PUBLIC_ROUTES.services },
      {
        label: 'Basic web application pentest',
        to: PUBLIC_ROUTES.serviceBasicWebPentest,
      },
      {
        label: 'Standard web application pentest',
        to: PUBLIC_ROUTES.serviceStandardWebPentest,
      },
      {
        label: 'Employee cybersecurity bootcamp',
        to: PUBLIC_ROUTES.serviceEmployeeBootcamp,
      },
      { label: 'Contact', to: PUBLIC_ROUTES.contact },
      { label: 'FAQ', to: PUBLIC_ROUTES.faq },
    ],
  },
  {
    title: 'Trust and credentials',
    links: [
      { label: 'Credentials', to: PUBLIC_ROUTES.credentials },
      { label: 'Verify a credential', to: PUBLIC_ROUTES.verify },
      { label: 'System status', to: PUBLIC_ROUTES.status },
      { label: 'QYVORA Chain', to: PUBLIC_ROUTES.chain },
      { label: 'Security & responsible disclosure', to: PUBLIC_ROUTES.security },
      { label: 'Compliance posture', to: PUBLIC_ROUTES.compliance },
      { label: 'Accessibility', to: PUBLIC_ROUTES.accessibility },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms of Service', to: PUBLIC_ROUTES.terms },
      { label: 'Privacy Policy', to: PUBLIC_ROUTES.privacy },
      { label: 'Cookie Policy', to: PUBLIC_ROUTES.cookies },
      { label: 'Refund and cancellation', to: PUBLIC_ROUTES.refundPolicy },
      { label: 'Acceptable use', to: PUBLIC_ROUTES.acceptableUse },
      { label: 'Security policy', to: PUBLIC_ROUTES.security },
      { label: 'Accessibility statement', to: PUBLIC_ROUTES.accessibility },
    ],
  },
];
