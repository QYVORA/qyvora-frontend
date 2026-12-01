import hpbBadge from '@/assets/bootcamp/HPB-badge.webp';
import qoseBadge from '@/assets/bootcamp/QOSE-badge.webp';

export type BootcampBrandId = 'hpb' | 'qose';

export interface BootcampBrand {
  id: BootcampBrandId;
  /** Official programme name. */
  name: string;
  /** Short expansion used in headings and metadata. */
  acronym: 'HPB' | 'QOSE';
  /**
   * The supplied certification badge also serves as the programme identity
   * mark. Every logo and badge placement resolves through this single asset so
   * branding never drifts between surfaces.
   */
  logo: string;
  badge: string;
  logoAlt: string;
  badgeAlt: string;
}

export const BOOTCAMP_BRANDING: Record<BootcampBrandId, BootcampBrand> = {
  hpb: {
    id: 'hpb',
    name: 'Hacker Protocol Bootcamp',
    acronym: 'HPB',
    logo: hpbBadge,
    badge: hpbBadge,
    logoAlt: 'Hacker Protocol Bootcamp logo',
    badgeAlt: 'Hacker Protocol Bootcamp certification badge',
  },
  qose: {
    id: 'qose',
    name: 'QYVORA Offensive Security Engineer Bootcamp',
    acronym: 'QOSE',
    logo: qoseBadge,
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
