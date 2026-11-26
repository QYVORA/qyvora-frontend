import { PUBLIC_ROUTES } from '@/shared/config/routes';
import { getBetaFrameworkProduct } from '@/features/marketing/data/products/registry';

export const QYVORA_AI_BETA_VERSION = '0.3.0';

export interface QyvoraAiBetaDownloadUrls {
  binaryUrl: string;
  archiveUrl: string;
  checksumUrl: string;
  installScriptUrl: string;
}

export const resolveQyvoraAiBetaDownloadUrls = (
  configuredBinaryUrl: string,
): QyvoraAiBetaDownloadUrls => {
  const configured = configuredBinaryUrl.trim();
  const downloadBase = configured
    ? configured.replace(/\/$/, '').replace(/\/[^/]+$/, '')
    : 'https://github.com/QYVORA/qyvora-ai-releases/releases/download/v0.3.0-beta.2';

  return {
    binaryUrl: `${downloadBase}/qyvora-ai-linux-amd64`,
    archiveUrl: `${downloadBase}/qyvora-ai_${QYVORA_AI_BETA_VERSION}_linux_amd64.tar.gz`,
    checksumUrl: `${downloadBase}/qyvora-ai_${QYVORA_AI_BETA_VERSION}_checksums.txt`,
    installScriptUrl: `${downloadBase}/install-qyvora-ai.sh`,
  };
};

export const QYVORA_AI_BETA_CHECKSUMS = {
  binary: '533b1826cc2bd4b74f070e2507d4c0002052a4dab42b9c3a3a39bbcbd76e7cfe',
  archive: '6b6ae7201ad0119c0cfa95dd00e1566b014614c46858ff97bfca4b4344455e0d',
} as const;

export const QYVORA_AI_BETA_FRAMEWORKS = [
  'aksum',
  'amanirenas',
  'amina',
  'anansi',
  'imhotep',
  'jabari',
  'kush',
  'mansa',
  'nzinga',
  'sekhmet',
  'shaka',
  'sundiata',
  'timbuktu',
  'toha3ee',
] as const;

const betaFrameworkNames = QYVORA_AI_BETA_FRAMEWORKS.flatMap((slug) => {
  const product = getBetaFrameworkProduct(slug);
  return product ? [product.name] : [];
});

export const QYVORA_AI_BETA_SEO = {
  title: 'QYVORA AI Beta | QYVORA',
  description:
    'Download the QYVORA AI public beta: a single Linux binary with embedded QYVORA security frameworks, checksum-verified installers, and recon-only command planning.',
} as const;

export const QYVORA_AI_BETA_COPY = {
  kicker: 'QYVORA · Public beta',
  title: 'QYVORA AI beta',
  description:
    'A single Linux binary with the QYVORA frameworks embedded for planning, triage, suggestions, and the terminal chat experience.',
  badges: {
    platform: 'Linux amd64',
    build: `Build ${QYVORA_AI_BETA_VERSION}`,
    status: 'Public beta',
  },
  actions: {
    install: 'Choose install method',
    binary: 'Direct binary',
  },
  notice: {
    kicker: 'Authorised testing only',
    body: 'Use this build only on systems and targets you are authorised to assess. This is a public beta build for evaluation and feedback.',
    label: 'Public beta',
  },
  dialog: {
    title: 'Install QYVORA AI beta',
    notice: [
      'The guided installer verifies SHA-256 before placing the binary in ',
      '~/.local/bin',
      '.',
    ],
    unavailable: 'No build is available for this operating system yet. Select Linux to download the amd64 build.',
    binaryAvailable: 'Linux amd64 beta build available',
  },
  downloads: {
    title: 'Multiple download methods',
    description:
      'Choose the guided install experience used for the QYVORA framework bundle, or grab the raw binary and archive directly. Every method points at the same beta build.',
    guided: {
      title: 'Guided installer',
      meta: 'OS-aware, checksum verified',
    },
    binary: {
      title: 'Raw binary',
      meta: 'Linux amd64 static',
    },
    archive: {
      title: 'Archive',
      meta: 'Binary plus checksum',
    },
  },
  details: {
    title: 'Build details',
    version: 'Version',
    executionMode: 'Execution mode',
    executionValue: 'Recon-only until explicitly approved',
    embeddedFrameworks: 'Embedded frameworks',
    binaryChecksum: 'Binary SHA-256',
    archiveChecksum: 'Archive SHA-256',
  },
  quickStart: {
    title: 'Quick start',
    commands: [
      'qyvora-ai version',
      'qyvora-ai tui --session beta-check',
      'qyvora-ai assess --target example.com --plan-only',
    ].join('\n'),
  },
  bundle: {
    title: 'Embedded framework bundle',
    description: 'Bundled framework binaries are verified and unpacked into the user cache on first run.',
  },
  feedback: {
    title: 'Beta feedback',
    description:
      'Validate theme consistency, first-run extraction, canonical command planning, approval gates, triage, and session recovery. Report findings through the public contact desk.',
    action: 'Send feedback',
  },
  linkLabel: 'QYVORA AI beta',
  resourceLabel: 'Try QYVORA AI',
  resourceDescription:
    'Download the public beta of the single-binary assistant with the QYVORA framework bundle embedded.',
} as const;

export const QYVORA_AI_BETA_PRERENDER = {
  ...QYVORA_AI_BETA_SEO,
  h1: QYVORA_AI_BETA_COPY.title,
  lead: QYVORA_AI_BETA_COPY.description,
  sections: [
    {
      heading: QYVORA_AI_BETA_COPY.downloads.title,
      body: QYVORA_AI_BETA_COPY.downloads.description,
    },
    {
      heading: QYVORA_AI_BETA_COPY.details.title,
      body: `Version ${QYVORA_AI_BETA_VERSION}. Linux amd64. ${QYVORA_AI_BETA_FRAMEWORKS.length} embedded QYVORA framework binaries. Recon-only until explicitly approved.`,
    },
    {
      heading: QYVORA_AI_BETA_COPY.bundle.title,
      body: `${QYVORA_AI_BETA_COPY.bundle.description} Beta framework cards: ${betaFrameworkNames.join(', ')}.`,
    },
  ],
  links: [
    { label: QYVORA_AI_BETA_COPY.resourceLabel, href: PUBLIC_ROUTES.qyvoraAi },
    { label: 'All tools', href: PUBLIC_ROUTES.tools },
    { label: 'Contact', href: PUBLIC_ROUTES.contact },
  ],
};
