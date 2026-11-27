export const SITE_CONFIG = {
  brand: {
    name: 'QYVORA',
    nameMeaning: 'QYVORA means Question Your Vulnerabilities, Own Risk, Adapt.',
    description:
      'Africa’s offensive security platform: bootcamps, labs and enterprise penetration testing, with open-source security tooling built for operators.',
    /**
     * Canonical public origin. Single source of truth for every absolute
     * production URL (canonicals, Open Graph, Twitter, JSON-LD, sitemap).
     * Never hard-code this string anywhere else — read it from here so a
     * domain change is a one-line edit.
     */
    siteUrl: 'https://qyvora.org',
  },
  contact: {
    opsEmail: 'qyvorasec@gmail.com',
    securityDeskEmail: 'qyvorasec@gmail.com',
    whatsappUrl: 'https://whatsapp.com/channel/0029Vb8Aw6L5EjxzLY6L2m1V',
    whatsappLabel: 'https://whatsapp.com/channel/0029Vb8Aw6L5EjxzLY6L2m1V',
    headquarters: 'Remote',
    responseTime: 'within 24 hours',
  },
  contactPage: {
    heroTag: '// TRANSMISSION',
    heroTitle: 'Contact the Desk',
    heroSubtitle: 'Establishing a secure channel for inquiries, partnerships, and operational support.',
    emailHeading: 'Email Intelligence',
    emailDescription: 'Direct secure channel to our operations desk.',
    whatsappHeading: 'WhatsApp Channel',
    whatsappDescription: 'Primary community operations channel.',
    hqHeading: 'Operations',
    hqDescriptionSuffix: 'Netlify-hosted infrastructure.',
    formTitle: 'Secure Message Form',
    sentTitle: 'Transmission Received',
    sentButtonLabel: 'Send Another',
    selectSubjectPlaceholder: 'Select Mission Type',
    errorPrefix: 'Transmission failed. Try emailing us directly at',
    submitLabel: 'Send Transmission',
    sendingLabel: 'Sending...',
    labels: {
      name: 'Name',
      email: 'Email',
      subject: 'Subject',
      message: 'Message',
    },
    placeholders: {
      name: 'Alhassan Boateng',
      email: 'operations@yourcompany.africa',
      message: 'Encrypted transmission here...',
    },
  },
  social: [
    {
      key: 'x',
      label: 'Follow on X',
      handle: '@qyvorasec',
      desc: 'Real-time ops, advisories, and updates.',
      href: 'https://x.com/qyvorasec',
      action: 'Follow',
    },
    {
      key: 'linkedin',
      label: 'Connect on LinkedIn',
      handle: 'QYVORA',
      desc: 'Company updates and operator wins.',
      href: 'https://linkedin.com/company/qyvora',
      action: 'Connect',
    },
    {
      key: 'github',
      label: 'View on GitHub',
      handle: 'QYVORA',
      desc: 'Open source tools, platform code, and public engineering updates.',
      href: 'https://github.com/QYVORA',
      action: 'View',
    },
    {
      key: 'youtube',
      label: 'Watch on YouTube',
      handle: '@QYVORA',
      desc: 'Tutorials, walkthroughs, and operator content.',
      href: 'https://www.youtube.com/@QYVORASEC',
      action: 'Subscribe',
    },
    {
      key: 'medium',
      label: 'Read on Medium',
      handle: '@qyvorasec',
      desc: 'Write-ups, research notes, and field reports.',
      href: 'https://medium.com/@qyvorasec',
      action: 'Read',
    },
    {
      key: 'devto',
      label: 'Read on DEV',
      handle: '@qyvorasec',
      desc: 'Deep-dive tutorials, walkthroughs, and technical articles.',
      href: 'https://dev.to/qyvorasec',
      action: 'Read',
    },
    {
      key: 'tiktok',
      label: 'Follow on TikTok',
      handle: '@qyvorasecurity',
      desc: 'Short security clips, release teasers, and operator content.',
      href: 'https://www.tiktok.com/@qyvorasecurity',
      action: 'Follow',
    },
    {
      key: 'whatsapp',
      label: 'Join on WhatsApp',
      handle: 'QYVORA Community',
      desc: 'Live sessions, announcements, and operator comms.',
      href: 'https://whatsapp.com/channel/0029Vb8Aw6L5EjxzLY6L2m1V',
      action: 'Join',
    },
  ],
} as const;
