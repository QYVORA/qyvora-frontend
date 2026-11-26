import { PUBLIC_ROUTES } from '@/shared/config/routes';
import { PUBLIC_BETA_PRODUCTS } from '@/features/marketing/data/products/registry';

const betaCount = PUBLIC_BETA_PRODUCTS.length;
const betaFrameworkCount = PUBLIC_BETA_PRODUCTS.filter(
  (product) => product.category === 'Framework',
).length;
const qyvoraAiIsBeta = PUBLIC_BETA_PRODUCTS.some((product) => product.slug === 'qyvora-ai');

export const BETA_PAGE_SEO = {
  title: 'QYVORA Beta | Product discovery',
  description:
    'Explore QYVORA products currently in Beta, available for authorized testing and early feedback, including frameworks and the QYVORA AI beta.',
} as const;

export const BETA_PAGE_COPY = {
  linkLabel: 'Beta',
  kicker: 'QYVORA · Beta',
  title: "Explore what we're building.",
  description:
    'A product discovery page for QYVORA products currently in Beta. Beta status is taken from the official product registry.',
  statusSummary: `${betaCount} beta`,
  groups: {
    frameworks: 'Authorized security frameworks in Beta for exploration and testing.',
    ai: 'Beta assistant products built around the QYVORA security ecosystem.',
  },
  categoryLabel: 'Category',
  exploreAction: 'Explore product',
  noDestination: 'Access details pending',
  actions: {
    allTools: 'All tools',
    qyvoraAi: 'QYVORA AI beta',
  },
} as const;

export const BETA_PAGE_PRERENDER = {
  ...BETA_PAGE_SEO,
  h1: BETA_PAGE_COPY.title,
  lead: BETA_PAGE_COPY.description,
  sections: [
    {
      heading: 'Frameworks',
      body: `${betaFrameworkCount} frameworks are Beta and available for authorized exploration and testing.`,
      bullets: PUBLIC_BETA_PRODUCTS.filter((product) => product.category === 'Framework').map(
        (product) => `${product.name} — ${product.status}`,
      ),
    },
    {
      heading: 'AI and intelligence tools',
      body: `QYVORA AI is ${qyvoraAiIsBeta ? 'Beta and available for early testing' : 'not currently listed'}.`,
      bullets: PUBLIC_BETA_PRODUCTS.filter(
        (product) => product.category === 'AI and intelligence tools',
      ).map((product) => `${product.name} — ${product.status}`),
    },
  ],
  links: [
    { label: BETA_PAGE_COPY.actions.allTools, href: PUBLIC_ROUTES.tools },
    { label: BETA_PAGE_COPY.actions.qyvoraAi, href: PUBLIC_ROUTES.qyvoraAi },
    { label: 'Contact', href: PUBLIC_ROUTES.contact },
  ],
};
