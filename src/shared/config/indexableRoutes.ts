import { INDEXABLE_PUBLIC_ROUTES, INDEXABLE_PUBLIC_PATHS, NON_INDEXABLE_PUBLIC_ROUTE_PATHS } from './publicRoutes';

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

export const ROUTES: readonly IndexableRoute[] = INDEXABLE_PUBLIC_ROUTES.map((r) => ({
  path: r.path,
  label: r.label ?? r.id,
  category: (r.category ?? 'utility') as IndexableRouteCategory,
  lastmod: r.lastmod ?? '2026-08-04',
  changefreq: (r.changefreq ?? 'monthly') as ChangeFrequency,
  priority: r.priority ?? '0.50',
}));

export const PATHS: readonly string[] = INDEXABLE_PUBLIC_PATHS;

export const NON_INDEXABLE_PUBLIC_ROUTES: readonly string[] = [
  ...NON_INDEXABLE_PUBLIC_ROUTE_PATHS,
  '/courses',
  '/courses/*',
  '/courses/:courseId',
  '/blog/hacker-protocol-book',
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
