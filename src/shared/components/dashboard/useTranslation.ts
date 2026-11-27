const messages = {
  'dashboard.table.search': 'Search',
  'dashboard.table.searchPlaceholder': 'Search…',
  'dashboard.table.results': '{{count}} results',
  'dashboard.table.empty': 'No data',
  'dashboard.table.sortBy': 'Sort by {{column}}',
  'dashboard.table.itemsPerPage': 'Items per page',
  'dashboard.table.pageSize': '{{count}} / page',
  'dashboard.table.previousPage': 'Previous page',
  'dashboard.table.nextPage': 'Next page',
  'dashboard.table.pageStatus': 'Page {{page}} of {{total}}',
  'dashboard.sync.lastUpdated': 'Last updated: {{time}}',
  'dashboard.sync.noData': 'No data yet',
  'dashboard.sync.retry': 'Retry',
  'consent.title': 'Privacy & cookies',
  'consent.description': 'We use cookies to secure your session and optimize performance. No 3rd-party tracking.',
  'consent.cookiePolicy': 'Cookie Policy',
  'consent.privacyPolicy': 'Privacy Policy',
  'consent.necessaryLabel': 'Strictly necessary',
  'consent.necessaryDescription': 'Authentication and security (always required)',
  'consent.functionalLabel': 'Functional',
  'consent.functionalDescription': 'Remembers your theme and UI preferences',
  'consent.analyticsLabel': 'Analytics',
  'consent.analyticsDescription': 'Anonymized performance and caching',
  'consent.acceptAll': 'Accept all',
  'consent.necessaryOnly': 'Necessary only',
  'consent.customize': 'Customize',
  'consent.save': 'Save my choices',
  'consent.dismiss': 'Dismiss consent notice',
  'settings.push.label': 'Push notifications',
  'settings.push.description': 'Receive browser push notifications on this device',
  'settings.push.enabled': 'Push notifications enabled.',
  'settings.push.disabled': 'Push notifications turned off.',
  'settings.push.permissionDenied': 'Notification permission was denied. Push notifications remain off.',
  'settings.push.unsupported': 'Push notifications are not supported in this browser.',
  'settings.push.failed': 'Could not enable push notifications. Please try again.',
  'settings.push.disableFailed': 'Could not turn off push notifications. Please try again.',
  'settings.push.saveFailed': 'Could not save your notification preference.',
} as const;

export type DashboardTranslationKey = keyof typeof messages;
type TranslationValues = Record<string, string | number>;

export function useTranslation() {
  const t = (key: DashboardTranslationKey, values?: TranslationValues): string => {
    const template = messages[key];
    return template.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => String(values?.[name] ?? ''));
  };

  return { t };
}
