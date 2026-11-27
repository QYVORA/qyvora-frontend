import { ChartNoAxesCombined, Library, type LucideIcon } from 'lucide-react';
import { PUBLIC_ROUTES } from '@/shared/config/routes';
import type { ReadinessStatus } from '@/shared/components/ui/ReadinessBadge';
import { TOOLS } from '@/features/marketing/data/tools/registry';

export type ProductCategory = 'Framework' | 'AI and intelligence tools';
export type ProductAccess = 'public' | 'restricted' | 'unavailable';

export interface PublicProductEntry {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ProductCategory;
  logo?: string;
  fallbackIcon: LucideIcon;
  status: ReadinessStatus;
  accessType: ProductAccess;
  route?: string;
  externalUrl?: string;
  repository?: string;
  documentationUrl?: string;
}

const TOOL_READINESS: Record<string, ReadinessStatus> = {
  anansi: 'AVAILABLE',
  aksum: 'BETA',
  amanirenas: 'BETA',
  amina: 'BETA',
  imhotep: 'BETA',
  jabari: 'BETA',
  kush: 'BETA',
  mansa: 'BETA',
  nzinga: 'BETA',
  sekhmet: 'BETA',
  shaka: 'BETA',
  sundiata: 'BETA',
  timbuktu: 'BETA',
  toha3ee: 'BETA',
  'qyvora-common': 'INTERNAL',
};

export const getToolReadiness = (slug: string): ReadinessStatus =>
  TOOL_READINESS[slug] ?? 'INTERNAL';

const analyticsProduct: PublicProductEntry = {
  id: 'analytics-tool',
  name: 'QYVORA Analytics Tool',
  slug: 'analytics-tool',
  description:
    'Completed analytics product approved for public use. Access details are maintained outside this frontend.',
  category: 'AI and intelligence tools',
  fallbackIcon: ChartNoAxesCombined,
  status: 'AVAILABLE',
  accessType: 'public',
};

const qyvoraAiProduct: PublicProductEntry = {
  id: 'qyvora-ai',
  name: 'QYVORA AI beta',
  slug: 'qyvora-ai',
  description:
    'A single Linux binary with the QYVORA framework bundle embedded for planning, triage, suggestions, and terminal chat.',
  category: 'AI and intelligence tools',
  logo: '/images/qyvora-ai-main-logo.webp',
  fallbackIcon: ChartNoAxesCombined,
  status: 'BETA',
  accessType: 'public',
  route: PUBLIC_ROUTES.qyvoraAi,
  repository: 'https://github.com/QYVORA/qyvora-ai',
  documentationUrl: PUBLIC_ROUTES.qyvoraAi,
};

const frameworkProducts: PublicProductEntry[] = TOOLS.filter(
  (tool) => tool.slug !== 'qyvora-common',
).map((tool) => ({
  id: tool.slug,
  name: tool.displayName,
  slug: tool.slug,
  description: tool.summary,
  category: 'Framework',
  logo: tool.logo,
  fallbackIcon: Library,
  status: getToolReadiness(tool.slug),
  accessType: 'public',
  route: tool.path,
  repository: tool.github,
  documentationUrl: tool.path,
}));

export const PUBLIC_PRODUCTS: PublicProductEntry[] = [
  analyticsProduct,
  qyvoraAiProduct,
  ...frameworkProducts,
];

export const PUBLIC_BETA_PRODUCTS = PUBLIC_PRODUCTS.filter(
  (product) => product.status === 'BETA',
);

export const getFrameworkProduct = (slug: string): PublicProductEntry | undefined =>
  frameworkProducts.find((product) => product.slug === slug);

export const getBetaFrameworkProduct = (slug: string): PublicProductEntry | undefined => {
  const product = getFrameworkProduct(slug);
  return product?.status === 'BETA' ? product : undefined;
};

export interface ProductGroup {
  id: string;
  title: string;
  products: PublicProductEntry[];
}

export const PUBLIC_PRODUCT_GROUPS: ProductGroup[] = [
  {
    id: 'frameworks',
    title: 'Frameworks',
    products: frameworkProducts,
  },
  {
    id: 'ai',
    title: 'AI and intelligence tools',
    products: [analyticsProduct, qyvoraAiProduct],
  },
];

export const BETA_PRODUCT_GROUPS: ProductGroup[] = PUBLIC_PRODUCT_GROUPS.map((group) => ({
  ...group,
  products: group.products.filter((product) => product.status === 'BETA'),
})).filter((group) => group.products.length > 0);
