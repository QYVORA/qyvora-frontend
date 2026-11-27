import {
  ArrowRight,
  Clock3,
  CloudOff,
  Compass,
  Gauge,
  LockKeyhole,
  MonitorX,
  RefreshCw,
  SearchX,
  ServerCrash,
  ShieldOff,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export type SystemStatusKey =
  | '400'
  | '401'
  | '403'
  | '404'
  | '408'
  | '429'
  | '500'
  | '502'
  | '503'
  | '504'
  | 'maintenance'
  | 'offline'
  | 'browser';

export interface SystemStatusAction {
  label: string;
  href?: string;
  reload?: boolean;
}

export interface SystemStatusHint {
  title: string;
  description: string;
}

export interface SystemStatusConfig {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: 'default' | 'warning' | 'danger';
  primary: SystemStatusAction;
  secondary?: SystemStatusAction;
  hints?: SystemStatusHint[];
}

export const SYSTEM_STATUS_CONFIG: Record<SystemStatusKey, SystemStatusConfig> = {
  '400': {
    eyebrow: 'Bad request',
    title: 'Check the request.',
    description: 'The request is not valid. Return to the home page and try the action again.',
    icon: Compass,
    tone: 'warning',
    primary: { label: 'Go to home', href: '/' },
    secondary: { label: 'Open support', href: '/contact' },
    hints: [
      { title: 'Check the link', description: 'Remove extra text from the address and open it again.' },
      { title: 'Try a fresh page', description: 'Reload the page before you repeat the action.' },
    ],
  },
  '401': {
    eyebrow: 'Sign in required',
    title: 'Sign in to continue.',
    description: 'This page needs an account. Sign in, then open the page again.',
    icon: LockKeyhole,
    tone: 'warning',
    primary: { label: 'Sign in', href: '/login' },
    secondary: { label: 'Go to home', href: '/' },
    hints: [
      { title: 'Your session may have ended', description: 'Sign in again to restore access.' },
      { title: 'Use the right account', description: 'Some pages need a student or admin account.' },
    ],
  },
  '403': {
    eyebrow: 'Access denied',
    title: 'You cannot open this page.',
    description: 'Your account does not have access to this page. Go to a page you can use.',
    icon: ShieldOff,
    tone: 'warning',
    primary: { label: 'Go to dashboard', href: '/dashboard' },
    secondary: { label: 'Go to home', href: '/' },
    hints: [
      { title: 'Check your role', description: 'Student and admin areas use different access rules.' },
      { title: 'Ask for access', description: 'Open support if you think access is missing.' },
    ],
  },
  '404': {
    eyebrow: 'Page not found',
    title: 'This page does not exist.',
    description: 'The link may be old or mistyped. Use the home page to find what you need.',
    icon: SearchX,
    tone: 'default',
    primary: { label: 'Go to home', href: '/' },
    secondary: { label: 'Browse tools', href: '/tools' },
    hints: [
      { title: 'Check the address', description: 'Look for spelling errors in the page address.' },
      { title: 'Use the site map', description: 'Open the site map to find public pages.' },
    ],
  },
  '408': {
    eyebrow: 'Request timed out',
    title: 'The request took too long.',
    description: 'The server did not answer in time. Try the request again.',
    icon: Clock3,
    tone: 'warning',
    primary: { label: 'Try again', reload: true },
    secondary: { label: 'Open system status', href: '/status' },
    hints: [
      { title: 'Check your connection', description: 'A weak connection can slow a request.' },
      { title: 'Try again later', description: 'Short server delays often clear on their own.' },
    ],
  },
  '429': {
    eyebrow: 'Too many requests',
    title: 'Slow down and try again.',
    description: 'You sent too many requests in a short time. Wait, then repeat the action.',
    icon: Gauge,
    tone: 'warning',
    primary: { label: 'Try again', reload: true },
    secondary: { label: 'Open system status', href: '/status' },
    hints: [
      { title: 'Wait a moment', description: 'A short pause restores normal access.' },
      { title: 'Avoid repeated clicks', description: 'Send one request and wait for the result.' },
    ],
  },
  '500': {
    eyebrow: 'Server error',
    title: 'Something went wrong.',
    description: 'The page could not load. Try again, or go to a page that works.',
    icon: ServerCrash,
    tone: 'danger',
    primary: { label: 'Try again', reload: true },
    secondary: { label: 'Go to home', href: '/' },
    hints: [
      { title: 'Try again', description: 'A short server fault may clear on the next load.' },
      { title: 'Check system status', description: 'The status page shows known service problems.' },
    ],
  },
  '502': {
    eyebrow: 'Bad gateway',
    title: 'The service did not answer.',
    description: 'An upstream service returned an invalid answer. Try again in a moment.',
    icon: CloudOff,
    tone: 'danger',
    primary: { label: 'Try again', reload: true },
    secondary: { label: 'Open system status', href: '/status' },
  },
  '503': {
    eyebrow: 'Service unavailable',
    title: 'The service is not ready.',
    description: 'The service is offline or under heavy load. Check status before you try again.',
    icon: Wrench,
    tone: 'warning',
    primary: { label: 'Open system status', href: '/status' },
    secondary: { label: 'Try again', reload: true },
    hints: [
      { title: 'Check for maintenance', description: 'Planned work can pause a service for a short time.' },
      { title: 'Try again later', description: 'Wait before you repeat the request.' },
    ],
  },
  '504': {
    eyebrow: 'Gateway timed out',
    title: 'The service did not answer in time.',
    description: 'An upstream service took too long. Try again, then check status if the problem stays.',
    icon: Clock3,
    tone: 'danger',
    primary: { label: 'Try again', reload: true },
    secondary: { label: 'Open system status', href: '/status' },
  },
  maintenance: {
    eyebrow: 'Maintenance',
    title: 'We are making changes.',
    description: 'This area is offline while we improve it. Check status for the restore time.',
    icon: Wrench,
    tone: 'warning',
    primary: { label: 'Open system status', href: '/status' },
    secondary: { label: 'Go to home', href: '/' },
    hints: [
      { title: 'Work is in progress', description: 'Access returns when maintenance ends.' },
      { title: 'No action needed', description: 'Your saved work stays available.' },
    ],
  },
  offline: {
    eyebrow: 'Connection lost',
    title: 'You are offline.',
    description: 'Check your network connection, then try again.',
    icon: CloudOff,
    tone: 'warning',
    primary: { label: 'Try again', reload: true },
    secondary: { label: 'Open system status', href: '/status' },
  },
  browser: {
    eyebrow: 'Browser not supported',
    title: 'Use a newer browser.',
    description: 'This browser cannot open the page. Update your browser or use a current version.',
    icon: MonitorX,
    tone: 'warning',
    primary: { label: 'Open help', href: '/faq' },
    secondary: { label: 'Go to home', href: '/' },
  },
};

const STATUS_KEYS = Object.keys(SYSTEM_STATUS_CONFIG) as SystemStatusKey[];

export const normalizeSystemStatusKey = (value: string | undefined): SystemStatusKey => {
  if (!value) return '404';
  const lower = value.toLowerCase();
  const match = STATUS_KEYS.find((key) => key.toLowerCase() === lower);
  return match ?? '404';
};

export const SYSTEM_STATUS_ROUTE = '/status/:state';

export const SYSTEM_STATUS_ACTION_ICONS: Record<'retry' | 'open', LucideIcon> = {
  retry: RefreshCw,
  open: ArrowRight,
};

export const isSystemStatusKey = (value: string): value is SystemStatusKey =>
  STATUS_KEYS.some((key) => key === value);
