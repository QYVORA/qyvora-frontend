import { SITE_CONFIG } from '@/features/marketing/content/siteConfig';

export interface LandingHeroCopy {
  kicker: string;
  platformLabel: string;
  tagline: string;
  rotatingPhrases: string[];
  body: string;
  primaryCta: string;
  secondaryCta: string;
  trainedLabel: string;
}

export const LANDING_HERO_COPY: LandingHeroCopy = {
  kicker: SITE_CONFIG.brand.nameMeaning,
  platformLabel: "Africa's Offensive Security Platform",
  tagline: 'Train like a hacker,',
  rotatingPhrases: [
    'become a hacker.',
    'prove it on-chain.',
    'earn the badge.',
    'defend what matters.',
  ],
  body: 'Hands-on labs, attack challenges, and the Hacker Protocol Bootcamp. Every skill you earn is verified and recorded in CyberPoints.',
  primaryCta: 'Register for Free',
  secondaryCta: 'Continue with GitHub',
  trainedLabel: 'HPB professionals registered',
};

export const LANDING_HERO_LONGEST_PHRASE: string = LANDING_HERO_COPY.rotatingPhrases.reduce<string>(
  (longest, phrase) => (phrase.length > longest.length ? phrase : longest),
  '',
);

export type LandingPathwayKey = 'learn' | 'practice' | 'work';

export interface LandingPathway {
  key: LandingPathwayKey;
  to: string;
  title: string;
  desc: string;
  cta: string;
  category: string;
  artwork: string;
  artworkAlt: string;
}

export const LANDING_PATHWAYS: LandingPathway[] = [
  {
    key: 'learn',
    to: '/learn',
    title: 'Learn',
    desc: 'Master foundations with self-paced labs covering Linux, networking, web security, and exploitation, one skill at a time.',
    cta: 'Browse learning',
    category: 'Foundations',
    artwork: '/images/pathways/qyvora-learn-pathway.svg',
    artworkAlt: 'Illustration of a learner completing a security lab',
  },
  {
    key: 'practice',
    to: '/learn?tab=labs',
    title: 'Practice',
    desc: 'Execute real exploits in simulated attack labs. Capture flags and chain vulnerabilities in production-mirror environments.',
    cta: 'Browse labs',
    category: 'Attack labs',
    artwork: '/images/pathways/qyvora-practice-pathway.svg',
    artworkAlt: 'Illustration of a terminal connected to an isolated security lab',
  },
  {
    key: 'work',
    to: '/services',
    title: 'Work with us',
    desc: 'Penetration testing, red team exercises, and security awareness training for African organizations, scoped to your stack.',
    cta: 'Start an engagement',
    category: 'Professional services',
    artwork: '/images/pathways/qyvora-work-pathway.svg',
    artworkAlt: 'Illustration of a security team reviewing assessment findings',
  },
];

export interface LandingPathSectionCopy {
  kicker: string;
  title: string;
  description: string;
  categoryLabel: string;
  exploreLabel: string;
}

export const LANDING_PATHS_COPY: LandingPathSectionCopy = {
  kicker: 'Choose your path',
  title: 'Learn. Practice. Prove.',
  description: 'Three ways in. Your journey through the platform depends on what you want out of it.',
  categoryLabel: 'Pathway',
  exploreLabel: 'Explore',
};

export type LandingToolsResearchTileKey = 'tools' | 'research';

export interface LandingToolsResearchTile {
  key: LandingToolsResearchTileKey;
  to: string;
  cta: string;
}

export const LANDING_TOOLS_RESEARCH_TILES: LandingToolsResearchTile[] = [
  { key: 'tools', to: '/tools', cta: 'Browse the tools' },
  { key: 'research', to: '/blogs', cta: 'Read the research' },
];

export interface LandingToolsResearchCopy {
  kicker: string;
  title: string;
  description: string;
}

export const LANDING_TOOLS_RESEARCH_COPY: LandingToolsResearchCopy = {
  kicker: 'Tools and research',
  title: 'Combat-ready open-source tooling.',
  description: 'Thirteen offensive security tools, built in the open and documented for operators.',
};

export interface LandingFeaturedLearningCopy {
  kicker: string;
  title: string;
  description: string;
  browseAll: string;
  featuredBadge: string;
  phasesLabel: string;
  bootcampTitle: string;
  bootcampDescription: string;
  enterBootcamp: string;
  qoseTitle: string;
  qoseBadge: string;
  qoseDescription: (phaseCount: number, roomCount: number) => string;
  qoseDuration: string;
  exploreQose: string;
  labsLabel: string;
  foundationsTitle: string;
  foundationsDescription: (labCount: number) => string;
  labsCountLabel: string;
  foundationsReward: string;
  attackTitle: string;
  attackDescription: string;
  exploreLabs: string;
  simulationsLabel: string;
  simulationsTitle: string;
  simulationsDescription: string;
  simulationsCountLabel: string;
  simulationsAvailability: string;
  exploreSimulations: string;
  cyberPointsLabel: string;
  cyberPointsTitle: string;
  cyberPointsDescription: string;
  cyberPointsAvailability: string;
  exploreCp: string;
  browseLearning: string;
}

export const LANDING_FEATURED_LEARNING_COPY: LandingFeaturedLearningCopy = {
  kicker: 'The learning protocol',
  title: 'Train. Practice. Prove.',
  description: 'Attack labs, bootcamps, simulations, and Cyber Points earned for every skill you verify.',
  browseAll: 'Browse all learning',
  featuredBadge: 'Featured bootcamp',
  phasesLabel: 'phases',
  bootcampTitle: 'Hacker Protocol Bootcamp',
  bootcampDescription: 'A free, beginner-first path from first terminal to first exploit.',
  enterBootcamp: 'Enter the bootcamp',
  qoseTitle: 'QOSE Bootcamp',
  qoseBadge: 'Advanced bootcamp',
  qoseDescription: (phaseCount, roomCount) =>
    `${phaseCount} phases, ${roomCount} guided rooms and a capstone engagement for HPB graduates.`,
  qoseDuration: '12 weeks',
  exploreQose: 'Explore QOSE',
  labsLabel: 'Labs',
  foundationsTitle: 'Self-paced foundations',
  foundationsDescription: (labCount) => `${labCount} hands-on labs across the core security stack.`,
  labsCountLabel: 'labs',
  foundationsReward: 'up to 150 CP',
  attackTitle: 'Attack labs',
  attackDescription: 'Realistic exploitation scenarios with live simulated targets.',
  exploreLabs: 'Explore labs',
  simulationsLabel: 'Simulations',
  simulationsTitle: 'Live tool demos',
  simulationsDescription: 'Interactive browser-based reproductions of offensive workflows.',
  simulationsCountLabel: 'simulations',
  simulationsAvailability: 'run instantly',
  exploreSimulations: 'Open simulations',
  cyberPointsLabel: 'Cyber Points',
  cyberPointsTitle: 'Prove it on-chain',
  cyberPointsDescription: 'Every verified achievement earns CP, a verifiable record of your skill.',
  cyberPointsAvailability: 'earned everywhere',
  exploreCp: 'Explore CP',
  browseLearning: 'Browse learning',
};

export interface LandingFinalCtaCopy {
  kicker: string;
  title: string;
  description: string;
  cta: string;
}

export const LANDING_FINAL_CTA_COPY: LandingFinalCtaCopy = {
  kicker: 'Start learning',
  title: 'Your first module is minutes away.',
  description: 'Create a free account, pick a path, and earn your first CyberPoints today.',
  cta: 'Start learning',
};

export interface LandingProofCopy {
  kicker: string;
  title: string;
  description: string;
}

export const LANDING_PROOF_COPY: LandingProofCopy = {
  kicker: 'Proof, not promises',
  title: 'Built in Africa, for real defenders.',
  description: 'Every number below is earned by learners on the platform, not marketing filler.',
};

export const LANDING_PROOF_METRIC_LABELS = {
  studentsEnrolled: 'Students enrolled',
  professionalsTrained: 'HPB professionals registered',
  bootcampLaunches: 'Bootcamp launches',
  zeroDayProducts: 'Zero-day products',
  vulnerabilitiesIdentified: 'Vulnerabilities identified',
  cpPoolSize: 'CP in circulation',
} as const;

export const LANDING_PROOF_CP_PATH = '/cp';
