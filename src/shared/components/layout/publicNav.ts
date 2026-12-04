import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  CircleUserRound,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

export interface PublicPrimaryLink {
  key: string;
  label: string;
  to: string;
  icon: LucideIcon;
}

export interface PublicFooterColumn {
  title: string;
  links: { key: string; label: string; to: string }[];
}

export const PUBLIC_BETA_LINK = {
  key: 'beta',
  label: 'Beta',
  to: PUBLIC_ROUTES.beta,
  icon: Sparkles,
} as const;

export const PUBLIC_AI_LINK = {
  key: 'qyvoraAi',
  label: 'QYVORA AI beta',
  to: PUBLIC_ROUTES.qyvoraAi,
  icon: Sparkles,
  image: '/images/qyvora-ai-main-logo.webp',
  imageAlt: 'QYVORA AI logo',
} as const;

export const PUBLIC_PRIMARY_LINKS: PublicPrimaryLink[] = [
  { key: 'learn', label: 'Learn', to: PUBLIC_ROUTES.learn, icon: BookOpen },
  { key: 'bootcamp', label: 'Bootcamp', to: PUBLIC_ROUTES.bootcamp, icon: GraduationCap },
  { key: 'tools', label: 'Tools', to: PUBLIC_ROUTES.tools, icon: Wrench },
  { ...PUBLIC_BETA_LINK },
  { key: 'research', label: 'Research', to: PUBLIC_ROUTES.blogs, icon: FlaskConical },
  { key: 'services', label: 'Services', to: PUBLIC_ROUTES.services, icon: ShieldCheck },
  { key: 'about', label: 'About', to: PUBLIC_ROUTES.about, icon: CircleUserRound },
];

export const PUBLIC_FOOTER_COLUMNS: PublicFooterColumn[] = [
  {
    title: 'Explore',
    links: [
      { key: 'learn', label: 'Learn', to: PUBLIC_ROUTES.learn },
      { key: 'bootcamp', label: 'HPB Bootcamp', to: PUBLIC_ROUTES.bootcamp },
      { key: 'qose', label: 'QOSE', to: PUBLIC_ROUTES.qose },
      { key: 'simulations', label: 'Simulations', to: PUBLIC_ROUTES.simulations },
      { key: 'tools', label: 'All tools', to: PUBLIC_ROUTES.tools },
      { key: 'docs', label: 'Documentation library', to: PUBLIC_ROUTES.docs },
      { key: 'services', label: 'Services', to: PUBLIC_ROUTES.services },
    ],
  },
  {
    title: 'Company',
    links: [
      { key: 'about', label: 'About', to: PUBLIC_ROUTES.about },
      { key: 'team', label: 'Team', to: PUBLIC_ROUTES.team },
      { key: 'leadership', label: 'Leadership', to: PUBLIC_ROUTES.leadership },
      { key: 'contact', label: 'Contact', to: PUBLIC_ROUTES.contact },
      { key: 'faq', label: 'FAQ', to: PUBLIC_ROUTES.faq },
    ],
  },
  {
    title: 'Resources',
    links: [
      { key: 'beta', label: PUBLIC_BETA_LINK.label, to: PUBLIC_BETA_LINK.to },
      { key: 'qyvoraAi', label: PUBLIC_AI_LINK.label, to: PUBLIC_AI_LINK.to },
      { key: 'blogs', label: 'Blogs', to: PUBLIC_ROUTES.blogs },
      { key: 'resources', label: 'Cheat sheets', to: PUBLIC_ROUTES.resources },
      { key: 'changelog', label: 'Changelog', to: PUBLIC_ROUTES.changelog },
      { key: 'status', label: 'System Status', to: PUBLIC_ROUTES.status },
      { key: 'credentials', label: 'Credentials', to: PUBLIC_ROUTES.credentials },
      { key: 'verify', label: 'Verify a Credential', to: PUBLIC_ROUTES.verify },
    ],
  },
  {
    title: 'Trust & Compliance',
    links: [
      {
        key: 'security',
        label: 'Security & Responsible Disclosure',
        to: PUBLIC_ROUTES.security,
      },
      {
        key: 'compliance',
        label: 'Compliance Posture',
        to: PUBLIC_ROUTES.compliance,
      },
      { key: 'privacy', label: 'Privacy Policy', to: PUBLIC_ROUTES.privacy },
      {
        key: 'accessibility',
        label: 'Accessibility Statement',
        to: PUBLIC_ROUTES.accessibility,
      },
    ],
  },
  {
    title: 'Legal',
    links: [
      { key: 'terms', label: 'Terms of Service', to: PUBLIC_ROUTES.terms },
      { key: 'cookies', label: 'Cookie Policy', to: PUBLIC_ROUTES.cookies },
      { key: 'refunds', label: 'Refund & Cancellation', to: PUBLIC_ROUTES.refundPolicy },
      {
        key: 'acceptable-use',
        label: 'Acceptable Use & Community Guidelines',
        to: PUBLIC_ROUTES.acceptableUse,
      },
    ],
  },
];
