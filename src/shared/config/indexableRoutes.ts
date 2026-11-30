import manifest from './indexableRoutes.json';

export type IndexableRouteCategory =
  | 'home'
  | 'learning'
  | 'service'
  | 'tool'
  | 'blog'
  | 'company'
  | 'utility'
  | 'legal';

export type ChangeFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface IndexableRoute {
  path: string;
  label: string;
  category: IndexableRouteCategory;
  lastmod: string;
  changefreq: ChangeFrequency;
  priority: string;
}

/** The single source of truth for indexable, prerendered public routes. */
export const ROUTES: readonly IndexableRoute[] = manifest as IndexableRoute[];

/** Manifest paths in the exact order used for prerendering and the sitemap. */
export const PATHS: readonly string[] = ROUTES.map((route) => route.path);

/**
 * Public or public-shell routes that must never be prerendered, listed in the
 * sitemap, or linked from llms.txt. Patterns use router syntax (`:param`) and
 * path wildcards (`/*`) where the route is dynamic or a route family.
 */
export const NON_INDEXABLE_PUBLIC_ROUTES: readonly string[] = [
  '/verify',
  '/verify/:credentialId',
  '/status/:state',
  '/qose/payment/callback',
  '/courses',
  '/courses/*',
  '/courses/:courseId',
  '/simulations/:slug',
  '/blogs/:slug',
  '/blogs/hacker-protocol-book',
  '/leaderboard/all',
  '/@:handle',
  '/:handle',
  '/login',
  '/register',
  '/auth/callback',
  '/change-password',
  '/mr-robot',
  '/mr-robot/dashboard',
  '/dashboard',
  '/dashboard/*',
  '/dashboard/qose',
  '/dashboard/bootcamps',
  '/dashboard/bootcamps/:bootcampId',
  '/dashboard/bootcamps/:bootcampId/modules/:moduleId/rooms/:roomId',
  '/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId',
  '/dashboard/courses',
  '/dashboard/courses/:courseId',
  '/dashboard/marketplace',
  '/dashboard/wallet',
  '/dashboard/earn',
  '/dashboard/shop',
  '/dashboard/profile',
  '/dashboard/profile/:username',
  '/dashboard/certificates',
  '/dashboard/notifications',
  '/dashboard/settings',
  '/dashboard/settings/:section',
  '/dashboard/competitive',
  '/dashboard/networks',
  '/dashboard/labs',
  '/dashboard/labs/*',
  '/dashboard/tools/terminal',
  '/dashboard/tools/network-visualizer',
  '/dashboard/learning-blocks-demo',
  '/dashboard/ui-kit',
  '/bootcamps',
  '/marketplace',
  '/profile',
  '/notifications',
  '/settings',
] as const;
