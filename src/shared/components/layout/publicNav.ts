import { Sparkles } from 'lucide-react';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

export interface PublicFooterLink { key: string; label: string; to: string; }
export interface PublicFooterColumn { title: string; links: PublicFooterLink[]; }

export const PUBLIC_AI_LINK = {
  key: 'qyvoraAi',
  label: 'Qyvora AI',
  to: PUBLIC_ROUTES.qyvoraAi,
  icon: Sparkles,
  image: '/images/qyvora-ai-main-logo.webp',
  imageAlt: 'Qyvora AI logo',
} as const;

export const PUBLIC_FOOTER_COLUMNS: PublicFooterColumn[] = [
  { title: 'Learn', links: [
    { key:'learn', label:'Learn overview', to: PUBLIC_ROUTES.learn },
    { key:'hpb', label:'HPB Bootcamp', to: PUBLIC_ROUTES.bootcamp },
    { key:'qose', label:'QOSE Bootcamp', to: PUBLIC_ROUTES.qose },
    { key:'simulations', label:'Simulations', to: PUBLIC_ROUTES.simulations },
    { key:'labs', label:'Labs', to: PUBLIC_ROUTES.labs },
  ]},
  { title: 'Docs & Resources', links: [
    { key:'tools', label:'All tools', to: PUBLIC_ROUTES.tools },
    { key:'docs', label:'Documentation', to: PUBLIC_ROUTES.docs },
    { key:'resources', label:'Cheat sheets', to: PUBLIC_ROUTES.resources },
    { key:'changelog', label:'Changelog', to: PUBLIC_ROUTES.changelog },
    { key:'blog', label:'Blog', to: PUBLIC_ROUTES.blogs },
  ]},
  { title: 'Platform', links: [
    { key:'qyvoraAi', label:'Qyvora AI', to: PUBLIC_ROUTES.qyvoraAi },
    { key:'chain', label:'QYVORA Chain', to: PUBLIC_ROUTES.chain },
    { key:'cp', label:'CyberPoints', to: PUBLIC_ROUTES.cyberPoints },
    { key:'market', label:'Zero-Day Market', to: PUBLIC_ROUTES.zeroDayMarket },
    { key:'leaderboard', label:'Leaderboard', to: PUBLIC_ROUTES.leaderboard },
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
  ]},
];

export const PUBLIC_LEGAL_LINKS: PublicFooterLink[] = [
  { key:'privacy', label:'Privacy Policy', to: PUBLIC_ROUTES.privacy },
  { key:'terms', label:'Terms of Service', to: PUBLIC_ROUTES.terms },
  { key:'cookies', label:'Cookie Policy', to: PUBLIC_ROUTES.cookies },
  { key:'refunds', label:'Refund & Cancellation', to: PUBLIC_ROUTES.refundPolicy },
  { key:'acceptable-use', label:'Acceptable Use', to: PUBLIC_ROUTES.acceptableUse },
  { key:'accessibility', label:'Accessibility', to: PUBLIC_ROUTES.accessibility },
];
