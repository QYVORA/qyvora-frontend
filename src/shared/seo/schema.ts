import { SITE_IDENTITY } from '@/shared/config/siteIdentity';

/**
 * Centralized JSON-LD structured data builders for QYVORA.
 *
 * Every builder is a pure function — no DOM access, no side effects — so the
 * output is safe to serialize both at build time (prerender) and at runtime.
 * SITE_IDENTITY is the single source of truth for brand, URL, and social profiles.
 */

export const SITE_URL = SITE_IDENTITY.brand.siteUrl;

export const SITE_NAME = SITE_IDENTITY.brand.name;

/** All social profiles including community channels for comprehensive SEO coverage */
const ALL_SOCIAL_PROFILES = SITE_IDENTITY.social.map(s => s.href);

/** Public QYVORA properties for primary structured data (excludes WhatsApp community invite) */
const REAL_SOCIAL_PROFILES = new Set(['x', 'linkedin', 'github', 'youtube', 'medium', 'devto', 'tiktok']);

export const toAbsoluteUrl = (pathOrUrl: string): string =>
  pathOrUrl.startsWith('http') ? pathOrUrl : `${SITE_URL}${pathOrUrl}`;

export interface BreadcrumbEntry {
  name: string;
  item: string;
}

function organizationNode() {
  return {
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.png`,
    description: SITE_IDENTITY.brand.description,
    email: SITE_IDENTITY.contact.opsEmail,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        email: SITE_IDENTITY.contact.opsEmail,
        contactType: 'customer support',
        availableLanguage: ['en'],
      },
      {
        '@type': 'ContactPoint',
        email: SITE_IDENTITY.contact.securityDeskEmail,
        contactType: 'security',
        availableLanguage: ['en'],
      }
    ],
    sameAs: SITE_IDENTITY.social
      .filter((s) => REAL_SOCIAL_PROFILES.has(s.key))
      .map((s) => s.href),
    // Additional rich organization data
    foundingDate: '2024',
    foundingLocation: {
      '@type': 'Place',
      name: 'Africa'
    },
    areaServed: {
      '@type': 'Place',
      name: 'Africa'
    },
    knowsAbout: [
      'Cybersecurity',
      'Penetration Testing', 
      'Offensive Security',
      'Security Assessment',
      'OSINT',
      'Network Security',
      'Web Security',
      'Mobile Security',
      'Cloud Security',
      'Incident Response',
      'Digital Forensics',
      'Security Training',
      'Ethical Hacking'
    ],
    // Canonical expansion of the name; market positioning stays in `description`.
    slogan: SITE_IDENTITY.brand.nameMeaning
  };
}

export function buildOrganization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    ...organizationNode(),
  };
}

export function buildWebSite() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_IDENTITY.brand.description,
    inLanguage: 'en',
    copyrightYear: new Date().getFullYear(),
    publisher: {
      '@type': 'Organization',
      ...organizationNode()
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    }
  };
}

export function buildBreadcrumbList(breadcrumbs: BreadcrumbEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: toAbsoluteUrl(crumb.item),
    })),
  };
}

/**
 * Known navigable route prefixes and their human-readable labels.
 * Used to derive BreadcrumbList trails automatically from the current pathname.
 */
const ROUTE_LABELS: ReadonlyArray<readonly [string, string]> = [
  ['/services/basic-web-application-pentest', 'Basic Web Application Pentest'],
  ['/services/standard-web-application-pentest', 'Standard Web Application Pentest'],
  ['/services/employee-cybersecurity-bootcamp', 'Employee Cybersecurity Bootcamp'],
  ['/services', 'Services'],
  ['/learn/hpb', 'Hacker Protocol Bootcamp'],
  ['/learn', 'Learn'],
  ['/learn/simulations', 'Simulations'],
  ['/blog', 'Blog'],
  ['/docs/tools/anansi', 'Anansi'],
  ['/docs/tools/toha3ee', 'Toha3ee'],
  ['/docs/tools/shaka', 'Shaka'],
  ['/docs/tools/nzinga', 'Nzinga'],
  ['/docs/tools/jabari', 'Jabari'],
  ['/docs/tools/aksum', 'Aksum'],
  ['/docs/tools/sekhmet', 'Sekhmet'],
  ['/docs/tools/mansa', 'Mansa'],
  ['/docs/tools/amanirenas', 'Amanirenas'],
  ['/docs/tools/sundiata', 'Sundiata'],
  ['/docs/tools/timbuktu', 'Timbuktu'],
  ['/docs/tools/kush', 'Kush'],
  ['/docs/tools/imhotep', 'Imhotep'],
  ['/docs/tools/amina', 'Amina'],
  ['/docs/tools/qyvora-common', 'QYVORA Common'],
  ['/leaderboard', 'Leaderboard'],
  ['/market', 'Zero Day Market'],
  ['/about/team', 'Team'],
  ['/terms', 'Terms of Service'],
];

/**
 * Derives a breadcrumb trail from the current pathname.
 * Returns null for the home page and for routes without a known parent.
 * Leaf segments (blog slugs, HPB phases, profiles) use `leafLabel` when provided.
 */
export function buildAutoBreadcrumbs(
  pathname: string,
  leafLabel?: string
): BreadcrumbEntry[] | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/') return null;

  const match = [...ROUTE_LABELS]
    .sort((a, b) => b[0].length - a[0].length)
    .find(([route]) => normalized === route || normalized.startsWith(`${route}/`));
  if (!match) return null;

  const [route, label] = match;
  const crumbs: BreadcrumbEntry[] = [{ name: 'Home', item: '/' }];

  // Emit every known ancestor segment of the matched route.
  let prefix = '';
  for (const segment of route.split('/').filter(Boolean)) {
    prefix += `/${segment}`;
    const known = ROUTE_LABELS.find(([r]) => r === prefix);
    crumbs.push({ name: known ? known[1] : segment, item: prefix });
  }

  const leafName = leafLabel ?? label;
  if (normalized === route) {
    crumbs[crumbs.length - 1] = { name: leafName, item: route };
  } else {
    crumbs.push({ name: leafName, item: normalized });
  }
  return crumbs;
}

export interface BlogPostingMeta {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  author: { name: string; handle: string };
  date: string;
  readTime: string;
  tags: string[];
}

export function buildBlogPosting(post: BlogPostingMeta) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: [toAbsoluteUrl(post.image)],
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.tags[0],
    keywords: post.tags.join(', '),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': toAbsoluteUrl(`/blog/${post.slug}`),
    },
    author: {
      '@type': 'Person',
      name: post.author.name,
      alternateName: post.author.handle,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/favicon.png`,
      },
    },
  };
}

/**
 * Course structured data for the public `/courses/:courseId` pages.
 *
 * Everything is derived from the course record — `course.description` is the
 * meta description, `course.overview` is a fallback, `timeRequired` is built
 * from `estimatedMinutes`, and learning objectives become `teaches` terms.
 * Only public-facing fields are emitted; lesson bodies, quizzes and answer
 * keys are never included.
 */
export interface CourseSchemaInput {
  id: string;
  title: string;
  description: string;
  overview: string;
  skillLevel: string;
  estimatedMinutes: number;
  lessons: readonly unknown[];
  learningObjectives: readonly string[];
  prerequisites?: readonly string[];
}

export function buildCourse(course: CourseSchemaInput) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description || course.overview,
    url: toAbsoluteUrl(`/courses/${course.id}`),
    isAccessibleForFree: true,
    learningResourceType: course.skillLevel,
    timeRequired: `PT${course.estimatedMinutes}M`,
    provider: {
      '@type': 'Organization',
      ...organizationNode(),
    },
  };

  const lessonCount = course.lessons.length ;
  if (lessonCount) schema.numberOfLessons = lessonCount;

  if (course.learningObjectives.length) {
    schema.teaches = course.learningObjectives.map((objective) => ({
      '@type': 'DefinedTerm',
      name: objective,
    }));
  }

  if (Array.isArray(course.prerequisites) && course.prerequisites.length > 0) {
    schema.coursePrerequisites = course.prerequisites;
  }

  return schema;
}

const SERVICE_TYPE_BY_ID: Record<string, string> = {
  basic: 'Penetration Testing',
  standard: 'Penetration Testing',
  bootcamp: 'Security Training',
};

export interface ServiceSchemaInput {
  id: string;
  title: string;
  overview: string;
  path: string;
  price: string;
}

export function buildService(svc: ServiceSchemaInput) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: svc.title,
    serviceType: SERVICE_TYPE_BY_ID[svc.id] ?? 'Cybersecurity Service',
    category: 'Cybersecurity',
    description: svc.overview,
    url: toAbsoluteUrl(svc.path),
    provider: {
      '@type': 'Organization',
      ...organizationNode(),
    },
    areaServed: 'Africa',
  };

  const range = svc.price.match(/^\$([\d,]+)\s*-\s*\$([\d,]+)\s*USD$/);
  if (range) {
    schema.offers = {
      '@type': 'AggregateOffer',
      lowPrice: range[1].replace(/,/g, ''),
      highPrice: range[2].replace(/,/g, ''),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    };
  }
  return schema;
}

export interface PersonProfileMeta {
  handle: string;
  name: string;
  bio: string;
  url: string;
  sameAs?: string[];
}

export function buildPersonProfile(meta: PersonProfileMeta) {
  const sameAs = Array.isArray(meta.sameAs)
    ? meta.sameAs.filter((u) => u && u.startsWith('http'))
    : [];
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: meta.name || meta.handle,
    alternateName: `@${meta.handle}`,
    description: meta.bio || `${meta.handle} on QYVORA`,
    url: meta.url.startsWith('http') ? meta.url : toAbsoluteUrl(meta.url),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}
