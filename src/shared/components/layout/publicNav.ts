import type { LucideIcon } from 'lucide-react';
import { BookOpen, CircleUserRound, FlaskConical, ShieldCheck, Sparkles, Wrench, FileText } from 'lucide-react';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

export interface PublicPrimaryLink { key: string; label: string; to: string; icon: LucideIcon; }
export interface PublicFooterColumn { title: string; links: { key: string; label: string; to: string }[]; }

export const PUBLIC_BETA_LINK = { key: 'qyvoraAi', label: 'QYVORA AI', to: PUBLIC_ROUTES.qyvoraAi, icon: Sparkles, image: '/images/qyvora-ai-main-logo.webp', imageAlt: 'QYVORA AI logo' } as const;

export const PUBLIC_AI_LINK = {
  key: 'qyvoraAi', label: 'QYVORA AI', to: PUBLIC_ROUTES.qyvoraAi, icon: Sparkles,
  image: '/images/qyvora-ai-main-logo.webp', imageAlt: 'QYVORA AI logo',
} as const;

export const PUBLIC_PRIMARY_LINKS: PublicPrimaryLink[] = [
  { key: 'learn', label: 'Learn', to: PUBLIC_ROUTES.learn, icon: BookOpen },
  { key: 'tools', label: 'Tools', to: PUBLIC_ROUTES.tools, icon: Wrench },
  { key: 'services', label: 'Services', to: PUBLIC_ROUTES.services, icon: ShieldCheck },
  { key: 'docs', label: 'Docs', to: PUBLIC_ROUTES.docs, icon: FileText },
  { key: 'research', label: 'Blog', to: PUBLIC_ROUTES.blogs, icon: FlaskConical },
  { key: 'about', label: 'About', to: PUBLIC_ROUTES.about, icon: CircleUserRound },
];

export const PUBLIC_FOOTER_COLUMNS: PublicFooterColumn[] = [
  { title: 'Learn', links: [
    { key:'learn', label:'Learn', to: PUBLIC_ROUTES.learn },
    { key:'hpb', label:'HPB Bootcamp', to: PUBLIC_ROUTES.bootcamp },
    { key:'qose', label:'QOSE Bootcamp', to: PUBLIC_ROUTES.qose },
    { key:'simulations', label:'Simulations', to: PUBLIC_ROUTES.simulations },
  ]},
  { title: 'Products', links: [
    { key:'tools', label:'Tools', to: PUBLIC_ROUTES.tools },
    { key:'qyvoraAi', label:'QYVORA AI', to: PUBLIC_ROUTES.qyvoraAi },
    { key:'chain', label:'Chain', to: PUBLIC_ROUTES.chain },
    { key:'cp', label:'CyberPoints', to: PUBLIC_ROUTES.cyberPoints },
    { key:'market', label:'Zero-Day Market', to: PUBLIC_ROUTES.zeroDayMarket },
    { key:'leaderboard', label:'Leaderboard', to: PUBLIC_ROUTES.leaderboard },
  ]},
  { title: 'Docs & Resources', links: [
    { key:'docs', label:'Documentation', to: PUBLIC_ROUTES.docs },
    { key:'blog', label:'Blog', to: PUBLIC_ROUTES.blogs },
    { key:'resources', label:'Cheat sheets', to: PUBLIC_ROUTES.resources },
    { key:'changelog', label:'Changelog', to: PUBLIC_ROUTES.changelog },
  ]},
  { title: 'Company', links: [
    { key:'about', label:'About', to: PUBLIC_ROUTES.about },
    { key:'team', label:'Team', to: PUBLIC_ROUTES.team },
    { key:'services', label:'Services', to: PUBLIC_ROUTES.services },
    { key:'contact', label:'Contact', to: PUBLIC_ROUTES.contact },
    { key:'faq', label:'FAQ', to: PUBLIC_ROUTES.faq },
  ]},
  { title: 'Trust', links: [
    { key:'status', label:'System Status', to: PUBLIC_ROUTES.status },
    { key:'credentials', label:'Credentials', to: PUBLIC_ROUTES.credentials },
    { key:'verify', label:'Verify a credential', to: PUBLIC_ROUTES.verify },
    { key:'security', label:'Security & Responsible Disclosure', to: PUBLIC_ROUTES.security },
    { key:'privacy', label:'Privacy Policy', to: PUBLIC_ROUTES.privacy },
    { key:'terms', label:'Terms of Service', to: PUBLIC_ROUTES.terms },
    { key:'cookies', label:'Cookie Policy', to: PUBLIC_ROUTES.cookies },
    { key:'refunds', label:'Refund & Cancellation', to: PUBLIC_ROUTES.refundPolicy },
    { key:'acceptable-use', label:'Acceptable Use', to: PUBLIC_ROUTES.acceptableUse },
    { key:'accessibility', label:'Accessibility', to: PUBLIC_ROUTES.accessibility },
  ]},
];
