import { ROUTES } from './indexableRoutes';
import { PUBLIC_ROUTES } from './routes';

const EXTRA_RESERVED_HANDLES = [
  'auth',
  'change-password',
  'courses',
  'dashboard',
  'login',
  'marketplace',
  'mr-robot',
  'notifications',
  'profile',
  'register',
  'settings',
] as const;

const firstPathSegment = (path: string): string => {
  const clean = path.split(/[?#]/, 1)[0] ?? '';
  return clean.split('/').filter(Boolean)[0] ?? '';
};

export const RESERVED_PUBLIC_HANDLES: ReadonlySet<string> = new Set(
  [
    ...Object.values(PUBLIC_ROUTES).map(firstPathSegment),
    ...ROUTES.map((route) => firstPathSegment(route.path)),
    ...EXTRA_RESERVED_HANDLES,
  ]
    .map((value) => value.replace(/^@/, '').toLowerCase())
    .filter(Boolean),
);

const decodeHandle = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export const normalizePublicHandle = (value: string): string =>
  decodeHandle(value.trim()).replace(/^@+/, '').toLowerCase();

export const isPublicHandleFormatValid = (value: string): boolean =>
  /^[a-z0-9][a-z0-9_-]{0,31}$/.test(value);

export const isReservedPublicHandle = (value: string): boolean =>
  RESERVED_PUBLIC_HANDLES.has(normalizePublicHandle(value));

export const publicProfilePath = (handle: string): string =>
  `/@${encodeURIComponent(normalizePublicHandle(handle))}`;

export const isPublicHandleLinkable = (value: string): boolean => {
  const handle = normalizePublicHandle(value);
  return isPublicHandleFormatValid(handle) && !isReservedPublicHandle(handle);
};

export const publicProfileHref = (value: string): string | null =>
  isPublicHandleLinkable(value) ? publicProfilePath(value) : null;
