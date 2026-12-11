import { TOOLS } from '@/features/marketing/data/tools/registry';

/** Route aliases belong to app composition because they depend on feature routes. */
export const PUBLIC_REDIRECTS: Record<string, string> = {
  '/hpb': '/learn/hpb',
  '/qose': '/learn/qose',
  '/simulations': '/learn/simulations',
  '/zero-day-market': '/market',
  '/blogs': '/blog',
  '/team': '/about/team',
  '/leadership': '/about/team',
  '/beta': '/ai',
  '/beta/qyvora-ai': '/ai',
  ...Object.fromEntries(TOOLS.map((tool) => [`/${tool.slug}`, `/docs/tools/${tool.slug}`])),
};

export function resolvePublicRedirect(pathname: string): string | null {
  if (PUBLIC_REDIRECTS[pathname]) return PUBLIC_REDIRECTS[pathname];
  if (pathname.startsWith('/simulations/')) return `/learn${pathname}`;
  if (pathname.startsWith('/blogs/')) return `/blog${pathname.slice('/blogs'.length)}`;
  if (pathname.startsWith('/blog/')) return null;
  return null;
}
