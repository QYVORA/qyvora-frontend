/**
 * Domain-neutral QYVORA identity used by shared metadata and global chrome.
 * Marketing page copy belongs in features/marketing/content/siteConfig.ts.
 */
export const SITE_IDENTITY = {
  brand: {
    name: 'QYVORA',
    nameMeaning: 'QYVORA means Question Your Vulnerabilities, Own Risk, Adapt.',
    description:
      'Africa’s offensive security platform: bootcamps, labs and enterprise penetration testing, with open-source security tooling built for operators.',
    /** Canonical public origin for metadata, canonical URLs and structured data. */
    siteUrl: 'https://qyvora.org',
  },
  contact: {
    opsEmail: 'qyvorasec@gmail.com',
    securityDeskEmail: 'qyvorasec@gmail.com',
  },
  social: [
    { key: 'x', href: 'https://x.com/qyvorasec' },
    { key: 'linkedin', href: 'https://linkedin.com/company/qyvora' },
    { key: 'github', href: 'https://github.com/QYVORA' },
    { key: 'youtube', href: 'https://www.youtube.com/@QYVORASEC' },
    { key: 'medium', href: 'https://medium.com/@qyvorasec' },
    { key: 'devto', href: 'https://dev.to/qyvorasec' },
    { key: 'tiktok', href: 'https://www.tiktok.com/@qyvorasecurity' },
    { key: 'whatsapp', href: 'https://whatsapp.com/channel/0029Vb8Aw6L5EjxzLY6L2m1V' },
  ],
} as const;
