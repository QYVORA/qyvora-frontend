import { SITE_CONFIG } from '@/features/marketing/content/siteConfig';
import type { LegalDocument } from '../legalTypes';

const CONTACT_EMAIL = SITE_CONFIG.contact.opsEmail;

export const cookiePolicy: LegalDocument = {
  slug: 'cookies',
  kicker: 'Legal · Cookies',
  title: 'Cookie Policy',
  summary:
    'The cookies and browser storage QYVORA uses, why we use them, and how you can change your choices at any time.',
  effectiveDate: '5 November 2026',
  lastUpdated: 'November 2026',
  jurisdiction: 'Republic of Ghana',
  sections: [
    {
      title: 'Scope',
      shortTitle: 'Scope',
      body: 'This policy explains how QYVORA uses cookies and browser storage, including localStorage and sessionStorage, on qyvora.org and the platform. Our Privacy Policy explains how we handle personal data.',
      bullets: [
        'Cookies are small text files stored by your browser. Browser storage works in a similar way but can hold more data and is not sent with every request.',
        'Some storage is essential for the platform to work. Other categories are optional and can be turned off.',
      ],
    },
    {
      title: 'Strictly necessary',
      shortTitle: 'Necessary',
      body: 'These are required to keep you signed in, protect your session, and remember your privacy choices. They cannot be switched off through our banner because the platform cannot work without them.',
      bullets: [
        'Sign-in: an HTTP-only refresh-token cookie set by the API. “HTTP-only” means page scripts cannot read it. The `qyvora_auth_session_hint` browser value helps restore your session.',
        'Security: the `qyvora_csrf_token` value helps block requests made from another site without your permission. We also keep security records and records that help limit repeated requests.',
        'Consent: `qyvora_cookie_preferences` stores your category choices and `qyvora_consent_dismissed` records that the banner was dismissed.',
        'These items may be set even before you interact with the consent banner because they are required to deliver the service you requested.',
      ],
    },
    {
      title: 'Functional',
      shortTitle: 'Functional',
      body: 'These remember choices that make the platform easier to use. They are off until you opt in, and turning them off may reset preferences or lose local progress.',
      bullets: [
        'Appearance and layout: `qyvora_theme` (light or dark mode), `qyvora:docs-rail-collapsed`, and `qyvora:admin-sidebar-collapsed`.',
        'Product preferences: `qyvora_install_dismissed` (the prompt to install the site as an app) and `qyvora_tour_acknowledged` (the onboarding tour).',
        'Learning progress stored in your browser: `qyvora_course_progress_*`, `qyvora_lab_progress`, bootcamp "viewed steps" markers, simulated-terminal state, and card-deck progress. Account-linked progress is stored on our servers instead.',
      ],
    },
    {
      title: 'Analytics and performance',
      shortTitle: 'Analytics',
      body: 'These help us see whether pages load correctly and make them faster. They stay off until you allow analytics.',
      bullets: [
        '`qyvora_landing_cache_v3` caches public landing-page content in your browser to speed up repeat visits; prefetched image caching is gated by the same choice.',
        'Aggregated performance diagnostics such as load timing and error rates. We do not use third-party advertising or cross-site tracking cookies.',
      ],
    },
    {
      title: 'How long items last',
      shortTitle: 'Duration',
      body: 'Session items last until you close your browser or sign out. Other items stay until they expire or you clear them. We replace the refresh-token cookie when your session renews and remove it when you sign out.',
      bullets: [
        'Preference and consent items remain until you clear browser storage or change your choices.',
        'Performance cache entries are versioned and replaced when the site is updated or the cache expires.',
      ],
    },
    {
      title: 'Managing your preferences',
      shortTitle: 'Manage',
      body: 'You can change your choices at any time using the "Manage cookie preferences" button on this page, or the "Customize" option in the consent banner. Choosing "Necessary only", dismissing the banner, or taking no action keeps optional categories off. You can also clear cookies and site data from your browser settings.',
      bullets: [
        'Blocking strictly necessary items will prevent sign-in and may break security protections.',
        'Web push notifications are separate: they are enabled only from Settings → Notifications after you grant browser permission, and turning the toggle off removes the subscription.',
        'Clearing browser storage removes local preferences and any progress that is only stored in your browser.',
        'Your choices are stored on this device. If you use another browser or device, you will need to set them again.',
      ],
    },
    {
      title: 'Third-party services',
      shortTitle: 'Third parties',
      body: 'Some features use other services that may set their own cookies. For example, GitHub may set cookies when you sign in with GitHub. The provider’s policy applies to those cookies.',
      bullets: [
        'We do not allow third-party advertising networks to set tracking cookies on our pages.',
      ],
    },
    {
      title: 'Do Not Track and Global Privacy Control',
      shortTitle: 'DNT / GPC',
      body: 'Browsers can send “Do Not Track” or Global Privacy Control signals. We keep optional analytics off until you agree and do not use advertising trackers. These signals align with the privacy choices in our banner.',
      bullets: [],
    },
    {
      title: 'Changes and contact',
      shortTitle: 'Contact',
      body: `We may update this policy when our use of cookies changes. The updated version will appear on this page with a revised date. Questions can be sent to ${CONTACT_EMAIL} with the subject "Cookie question".`,
      bullets: [],
    },
  ],
};
