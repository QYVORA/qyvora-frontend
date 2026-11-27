import { SITE_CONFIG } from '@/features/marketing/content/siteConfig';

export interface PageSeoCopy {
  title: string;
  description: string;
  breadcrumbName?: string;
}

export interface PageHeaderCopy {
  kicker: string;
  title: string;
  description: string;
}

export const LANDING_PAGE_SEO: PageSeoCopy = {
  title: `${SITE_CONFIG.brand.name} | Africa's Offensive Security Platform`,
  description:
    'Building a strong cybersecurity ecosystem in Africa through offensive security training, penetration testing, and advanced intelligence tools.',
};

export const ABOUT_PAGE_SEO: PageSeoCopy = {
  title: `About | ${SITE_CONFIG.brand.name}`,
  description: `${SITE_CONFIG.brand.nameMeaning} The team, research collective, security practices, and mission behind ${SITE_CONFIG.brand.name}.`,
};

export const ABOUT_PAGE_HEADER: PageHeaderCopy = {
  kicker: `About ${SITE_CONFIG.brand.name}`,
  title: 'Built in Africa, for African defenders.',
  description: `${SITE_CONFIG.brand.nameMeaning} ${SITE_CONFIG.brand.name} is an offensive security training platform and services team. Get to know the people and mission driving it.`,
};

export interface FaqSupportCopy {
  kicker: string;
  title: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface FaqPageCopy {
  seo: PageSeoCopy;
  header: PageHeaderCopy;
  headerAction: string;
  categoryNavLabel: string;
  support: FaqSupportCopy;
}

export const FAQ_PAGE_COPY: FaqPageCopy = {
  seo: {
    title: `Frequently Asked Questions | ${SITE_CONFIG.brand.name}`,
    description:
      `Answers about ${SITE_CONFIG.brand.name} bootcamps, QOSE dates and tuition, security services, credential verification, tools and support.`,
  },
  header: {
    kicker: `${SITE_CONFIG.brand.name} · FAQ`,
    title: 'Questions, answered',
    description: 'Programmes, pricing, services, credentials and support — the answers people ask for most, with links to the full detail.',
  },
  headerAction: 'Ask the desk',
  categoryNavLabel: 'FAQ categories',
  support: {
    kicker: 'Still stuck?',
    title: 'Talk to the operations desk',
    description: `Send a message or request a call and we will get back to you ${SITE_CONFIG.contact.responseTime}.`,
    primaryCta: 'Contact us',
    secondaryCta: 'Book a call',
  },
};

export interface ServicesPageCopy {
  seo: PageSeoCopy;
  header: PageHeaderCopy;
  assessmentSource: string;
  cardAction: string;
}

export const SERVICES_PAGE_COPY: ServicesPageCopy = {
  seo: {
    title: `Services - ${SITE_CONFIG.brand.name}`,
    description: 'Enterprise-grade penetration testing, security assessments, and offensive security training.',
  },
  header: {
    kicker: `${SITE_CONFIG.brand.name} · Services`,
    title: 'Security Services',
    description: 'Enterprise penetration testing, vulnerability assessments, and custom security training for your organization.',
  },
  assessmentSource: 'Security Services',
  cardAction: 'View Details',
};

export interface LeadershipPageCopy {
  seo: PageSeoCopy;
  header: PageHeaderCopy;
  metadataLabel: string;
  teamSectionLabel: string;
  profileAction: string;
  completeTeam: {
    title: string;
    description: string;
    action: string;
  };
}

export const LEADERSHIP_PAGE_COPY: LeadershipPageCopy = {
  seo: {
    title: `Leadership - ${SITE_CONFIG.brand.name}`,
    description: `${SITE_CONFIG.brand.name}'s founding and executive leadership team | the five core positions driving the company's vision and operations.`,
    breadcrumbName: 'Leadership',
  },
  header: {
    kicker: `${SITE_CONFIG.brand.name} · Leadership`,
    title: 'Founding & Executive Team',
    description: `The five founding and executive leaders steering ${SITE_CONFIG.brand.name} — responsible for the company's strategic direction, operational excellence, and organizational growth across Africa's cybersecurity landscape.`,
  },
  metadataLabel: 'Leadership positions',
  teamSectionLabel: 'Leadership team',
  profileAction: 'View profile',
  completeTeam: {
    title: 'Meet the complete team',
    description: `Explore the full ${SITE_CONFIG.brand.name} team directory, including our security operators and engineering teams building the platform.`,
    action: 'View full team',
  },
};

export interface ToolsIndexPageCopy {
  seo: PageSeoCopy;
  header: Omit<PageHeaderCopy, 'description'> & { description: (toolCount: number) => string };
  changelogAction: string;
  allCategoryLabel: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  docsAction: string;
}

export const TOOLS_INDEX_PAGE_COPY: ToolsIndexPageCopy = {
  seo: {
    title: `Tools | ${SITE_CONFIG.brand.name}`,
    description: 'Open-source offensive security tools, documented for operators.',
  },
  header: {
    kicker: 'Open-source tooling',
    title: 'Combat-ready tools, documented end to end.',
    description: (toolCount) =>
      `${toolCount} open-source offensive security tools, built and documented for operators. Each tool has full documentation, install guides, and walkthroughs.`,
  },
  changelogAction: 'Release changelog',
  allCategoryLabel: 'All',
  searchPlaceholder: 'Search tools...',
  searchAriaLabel: 'Search tools',
  docsAction: 'Read the docs',
};

export interface SimulationsPageSeoCopy {
  title: string;
  description: (simulationTitles: readonly string[]) => string;
}

export interface SimulationsEmptyStateCopy {
  title: string;
  description: string;
  action: string;
}

export interface SimulationsPageCopy {
  seo: SimulationsPageSeoCopy;
  header: PageHeaderCopy;
  trainingAction: string;
  emptyState: SimulationsEmptyStateCopy;
  simulationLabels: {
    noAccount: string;
    open: string;
  };
}

export const SIMULATIONS_PAGE_COPY: SimulationsPageCopy = {
  seo: {
    title: `Simulations - ${SITE_CONFIG.brand.name}`,
    description: (simulationTitles) =>
      `Try ${SITE_CONFIG.brand.name}'s simulation tools live in your browser: ${simulationTitles.join(' and a ')}. No account required.`,
  },
  header: {
    kicker: `${SITE_CONFIG.brand.name} · Tools`,
    title: 'Simulations',
    description: 'Try the tools before you commit. Every simulation runs live in your browser, with no account and no setup.',
  },
  trainingAction: 'Start Training',
  emptyState: {
    title: 'No simulations published yet',
    description: 'The catalogue is empty. Check back shortly, or browse the full tool list in the meantime.',
    action: 'Browse all tools',
  },
  simulationLabels: {
    noAccount: 'No account required',
    open: 'Open simulation',
  },
};

export interface HpbPageCopy {
  seo: PageSeoCopy;
  heroKicker: string;
  enrollAction: string;
  joinHpbGroupAction: string;
  overview: {
    kicker: string;
    title: string;
    whatItIs: string;
    whoItIsFor: string;
    whatItCovers: string;
  };
  curriculum: {
    kicker: string;
    title: string;
    description: string;
    action: string;
  };
  rooms: {
    kicker: string;
    title: string;
  };
  ethics: {
    kicker: string;
    title: string;
  };
  nextLevel: {
    kicker: string;
    title: string;
    description: string;
    exploreAction: string;
    joinQoseGroupAction: string;
  };
}

export const HPB_PAGE_COPY: HpbPageCopy = {
  seo: {
    title: `Hacker Protocol Bootcamp | ${SITE_CONFIG.brand.name}`,
    description: 'Learn offensive security techniques with the Hacker Protocol Bootcamp - comprehensive training for cybersecurity professionals.',
    breadcrumbName: 'HPB',
  },
  heroKicker: `${SITE_CONFIG.brand.name} · Bootcamp`,
  enrollAction: 'Enroll now',
  joinHpbGroupAction: 'Join the HPB group',
  overview: {
    kicker: 'The programme',
    title: 'Understand systems before tools',
    whatItIs: 'What it is',
    whoItIsFor: 'Who it is for',
    whatItCovers: 'What it covers',
  },
  curriculum: {
    kicker: 'The curriculum',
    title: 'Five phases, nineteen rooms',
    description: 'Pick a phase to jump straight to its rooms below.',
    action: 'Rooms',
  },
  rooms: {
    kicker: 'Room index',
    title: 'Rooms by phase',
  },
  ethics: {
    kicker: 'Ethics & responsibility',
    title: 'Learn responsibly',
  },
  nextLevel: {
    kicker: 'Next level',
    title: 'Ready for the next level?',
    description:
      'QOSE is the 3-month offensive security engineer bootcamp built on top of HPB. Cohort 1 registration is open in a grace period after the published deadline; classes began 1 December 2026.',
    exploreAction: 'Explore QOSE',
    joinQoseGroupAction: 'Join the QOSE group',
  },
};
