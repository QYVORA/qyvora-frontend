import hpbLogo from '@/assets/bootcamp/hpb-logo.webp';
import qoseLogo from '@/assets/bootcamp/qose-logo.webp';
import hpbBadge from '@/assets/bootcamp/HPB-badge.webp';
import qoseBadge from '@/assets/bootcamp/QOSE-badge.webp';
import hpbCompletionBadge from '@/assets/bootcamp/hpb-completion-badge.webp';

export type BootcampBrandId = 'hpb' | 'qose';

export interface BootcampBrand {
  id: BootcampBrandId;
  /** Official programme name. */
  name: string;
  /** Short expansion used in headings and metadata. */
  acronym: 'HPB' | 'QOSE';
  /** Programme identity mark; use in navigation, cards, and admin context. */
  logo: string;
  /** Official certification artwork; use for certificates and credential marks. */
  badge: string;
  /** Completion-specific achievement artwork, when the programme has one. */
  completionBadge?: string;
  logoAlt: string;
  badgeAlt: string;
  completionBadgeAlt?: string;
}

export const BOOTCAMP_BRANDING: Record<BootcampBrandId, BootcampBrand> = {
  hpb: {
    id: 'hpb',
    name: 'Hacker Protocol Bootcamp',
    acronym: 'HPB',
    logo: hpbLogo,
    badge: hpbBadge,
    completionBadge: hpbCompletionBadge,
    logoAlt: 'Hacker Protocol Bootcamp logo',
    badgeAlt: 'Hacker Protocol Bootcamp certification badge',
    completionBadgeAlt: 'Hacker Protocol Bootcamp 2026 completion badge',
  },
  qose: {
    id: 'qose',
    name: 'QYVORA Offensive Security Engineer Bootcamp',
    acronym: 'QOSE',
    logo: qoseLogo,
    badge: qoseBadge,
    logoAlt: 'QYVORA Offensive Security Engineer Bootcamp logo',
    badgeAlt: 'QOSE Cybersecurity Certified badge',
  },
};

/** Resolve an arbitrary bootcamp id to its branding, defaulting to HPB. */
export const resolveBootcampBrand = (id?: string | null): BootcampBrand => (
  String(id || '').trim().toLowerCase().includes('qose')
    ? BOOTCAMP_BRANDING.qose
    : BOOTCAMP_BRANDING.hpb
);
