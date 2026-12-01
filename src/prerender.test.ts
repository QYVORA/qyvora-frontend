import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PRERENDER_ROUTE_PATHS, prerender } from './prerender';
import { PATHS, NON_INDEXABLE_PUBLIC_ROUTES, ROUTES } from './shared/config/indexableRoutes';
import { SITE_CONFIG } from './features/marketing/content/siteConfig';
import { BETA_PAGE_SEO } from './features/marketing/content/betaData';
import {
  QYVORA_AI_BETA_EMBEDDED_FRAMEWORKS_COPY,
  QYVORA_AI_BETA_LABEL,
  QYVORA_AI_BETA_PRERENDER,
  QYVORA_AI_BETA_SEO,
} from './features/marketing/content/qyvoraAiBetaData';
import { PUBLIC_ROUTES } from './shared/config/routes';
import { TOOLS } from './features/marketing/data/tools/registry';

const SITE_URL = SITE_CONFIG.brand.siteUrl;
const forbiddenCommercialTerms =
  /\b(?:pric(?:e|ing)|plans|buy|subscribe|subscriptions?|checkout|enterprise|paid)\b|\bplan\b(?![-a-z])/i;

const readFile = (relativePath: string): string =>
  readFileSync(resolve(process.cwd(), relativePath), 'utf8');

const absoluteUrl = (path: string): string => `${SITE_URL}${path === '/' ? '/' : path}`;

describe('prerender — /nzinga', () => {
  it('emits prerendered body and head for the Nzinga tool route', async () => {
    const result = await prerender({
      ssr: true,
      url: '/nzinga',
      route: { url: '/nzinga' },
    });

    expect(typeof result).toBe('object');
    if (typeof result === 'string') throw new Error('expected a PrerenderResult object');

    expect(result.html).toContain('nzinga');
    expect(result.html).toContain('data-prerender="true"');

    const elements = Array.from(result.head?.elements ?? []);
    const title = result.head?.title ?? '';
    expect(title.toLowerCase()).toContain('nzinga');

    const description = elements.find(
      (el) => el.type === 'meta' && el.props.name === 'description',
    );
    expect(description?.props.content).toBeTruthy();

    const nameMeaning = elements.find(
      (el) => el.type === 'meta' && el.props.name === 'qyvora:name-meaning',
    );
    expect(nameMeaning?.props.content).toBe(SITE_CONFIG.brand.nameMeaning);

    const canonical = elements.find((el) => el.type === 'link' && el.props.rel === 'canonical');
    expect(canonical?.props.href).toContain('/nzinga');
  });

  it('lists /nzinga in the indexable route manifest', () => {
    expect(PRERENDER_ROUTE_PATHS).toContain('/nzinga');
    expect(readFile('public/sitemap.xml')).toContain(`<loc>${absoluteUrl('/nzinga')}</loc>`);
  });
});

describe('prerender — beta product discovery', () => {
  it('emits indexable metadata and crawler-visible product statuses', async () => {
    const result = await prerender({
      ssr: true,
      url: PUBLIC_ROUTES.beta,
      route: { url: PUBLIC_ROUTES.beta },
    });

    expect(typeof result).toBe('object');
    if (typeof result === 'string') throw new Error('expected a PrerenderResult object');

    expect(result.html).toContain("Explore what we're building.");
    expect(result.html).toContain('QYVORA AI beta: BETA');
    expect(result.html).toContain('AKSUM: BETA');
    expect(result.html).not.toContain('QYVORA Analytics Tool');
    expect(result.html).not.toContain('ANANSI: BETA');
    expect(result.html).toContain('data-prerender="true"');
    expect(result.html).not.toContain('noindex');
    expect(result.head?.title).toBe(BETA_PAGE_SEO.title);

    const elements = Array.from(result.head?.elements ?? []);
    const robots = elements.find((el) => el.type === 'meta' && el.props.name === 'robots');
    expect(robots?.props.content).not.toContain('noindex');

    const canonical = elements.find((el) => el.type === 'link' && el.props.rel === 'canonical');
    expect(canonical?.props.href).toContain(PUBLIC_ROUTES.beta);
  });

  it('ships the beta route in navigation and sitemap sources', () => {
    expect(PRERENDER_ROUTE_PATHS).toContain(PUBLIC_ROUTES.beta);
    expect(readFile('public/sitemap.xml')).toContain(`<loc>${absoluteUrl(PUBLIC_ROUTES.beta)}</loc>`);

    const configSources = [
      'src/shared/components/layout/publicNav.ts',
      'src/shared/components/layout/PublicNavigation.tsx',
      'src/features/marketing/content/sitemapData.ts',
    ];

    for (const source of configSources) {
      expect(readFile(source), source).toMatch(/beta|PUBLIC_BETA_LINK/);
    }
  });
});

describe('prerender — QYVORA AI beta', () => {
  it('emits indexable metadata and crawler-visible content', async () => {
    const result = await prerender({
      ssr: true,
      url: PUBLIC_ROUTES.qyvoraAi,
      route: { url: PUBLIC_ROUTES.qyvoraAi },
    });

    expect(typeof result).toBe('object');
    if (typeof result === 'string') throw new Error('expected a PrerenderResult object');

    expect(result.html).toContain('QYVORA AI beta');
    expect(result.html).toContain(QYVORA_AI_BETA_LABEL);
    expect(result.html).toContain(QYVORA_AI_BETA_EMBEDDED_FRAMEWORKS_COPY);
    expect(result.html).toContain('data-prerender="true"');
    expect(result.html).not.toContain('noindex');

    expect(result.head?.title).toBe(QYVORA_AI_BETA_SEO.title);

    const betaCopy = JSON.stringify(QYVORA_AI_BETA_PRERENDER);
    expect(betaCopy).toContain(QYVORA_AI_BETA_LABEL);
    expect(betaCopy).toContain(QYVORA_AI_BETA_EMBEDDED_FRAMEWORKS_COPY);
    expect(betaCopy).not.toMatch(forbiddenCommercialTerms);

    const elements = Array.from(result.head?.elements ?? []);
    const robots = elements.find((el) => el.type === 'meta' && el.props.name === 'robots');
    expect(robots?.props.content).not.toContain('noindex');

    const canonical = elements.find((el) => el.type === 'link' && el.props.rel === 'canonical');
    expect(canonical?.props.href).toContain(PUBLIC_ROUTES.qyvoraAi);
  });

  it('ships the public beta route in navigation and sitemap sources', () => {
    expect(PRERENDER_ROUTE_PATHS).toContain(PUBLIC_ROUTES.qyvoraAi);
    expect(readFile('public/sitemap.xml')).toContain(
      `<loc>${absoluteUrl(PUBLIC_ROUTES.qyvoraAi)}</loc>`,
    );

    const configSources = [
      'src/shared/components/layout/publicNav.ts',
      'src/shared/components/layout/PublicNavigation.tsx',
      'src/features/marketing/content/sitemapData.ts',
      'src/features/marketing/pages/public/ResourcesPage.tsx',
    ];

    for (const source of configSources) {
      expect(readFile(source), source).toMatch(/qyvoraAi|PUBLIC_AI_LINK/);
    }

    expect(readFile('public/robots.txt')).not.toContain('Disallow: /beta');

    const page = readFile('src/features/marketing/pages/public/QyvoraAiBetaPage.tsx');
    expect(page).not.toContain('noindex');
    expect(page).toContain('VITE_QYVORA_AI_BETA_DOWNLOAD_URL');

    expect(readFile('.env.example')).toContain('VITE_QYVORA_AI_BETA_DOWNLOAD_URL');
  });
});

interface SitemapEntry {
  path: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

const readSitemapEntries = (): SitemapEntry[] => {
  const entries = Array.from(
    readFile('public/sitemap.xml').matchAll(
      /<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<changefreq>([^<]+)<\/changefreq>\s*<priority>([^<]+)<\/priority>\s*<\/url>/g,
    ),
    (match) => ({
      path: match[1].slice(SITE_URL.length),
      lastmod: match[2],
      changefreq: match[3],
      priority: match[4],
    }),
  );

  for (const entry of entries) {
    expect(entry.path.startsWith('/')).toBe(true);
  }
  return entries;
};

const readLlmsUrls = (): string[] =>
  Array.from(
    readFile('public/llms.txt').matchAll(new RegExp(`${SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/[^\\s)]*`, 'g')),
    (match) => match[0],
  );

describe('indexable route manifest', () => {
  it('keeps prerender routes, route content, and sitemap in sync', async () => {
    const sitemapEntries = readSitemapEntries();

    expect([...PRERENDER_ROUTE_PATHS].sort()).toEqual([...PATHS].sort());
    expect(sitemapEntries.map((entry) => entry.path).sort()).toEqual([...PATHS].sort());
    expect(sitemapEntries).toEqual(
      ROUTES.map(({ path, lastmod, changefreq, priority }) => ({
        path,
        lastmod,
        changefreq,
        priority,
      })),
    );

    for (const path of PATHS) {
      const result = await prerender({ ssr: true, url: path, route: { url: path } });
      if (typeof result === 'string') throw new Error(`expected a PrerenderResult object for ${path}`);

      expect(result.html, path).toContain('data-prerender="true"');
      expect(result.html, path).toMatch(/<h1>[^<]+<\/h1>/);

      const canonical = Array.from(result.head?.elements ?? []).find(
        (element) => element.type === 'link' && element.props.rel === 'canonical',
      );
      expect(canonical?.props.href, path).toBe(absoluteUrl(path));
      expect(result.head?.title, path).toBeTruthy();
    }
  });

  it('covers every tool registry route', () => {
    const manifestToolRoutes = ROUTES.filter((route) => route.category === 'tool').map(
      (route) => route.path,
    );

    expect(manifestToolRoutes.sort()).toEqual(TOOLS.map((tool) => tool.path).sort());
    for (const tool of TOOLS) {
      expect(PATHS, tool.path).toContain(tool.path);
    }
  });

  it('keeps dynamic and private routes out of the indexable manifest', () => {
    expect(PATHS.filter((path) => path.includes(':') || path.includes('*'))).toEqual([]);
    expect(PATHS.filter((path) => NON_INDEXABLE_PUBLIC_ROUTES.includes(path))).toEqual([]);

    const privatePrefixes = [
      '/verify',
      '/qose/payment/callback',
      '/courses',
      '/simulations/:slug',
      '/login',
      '/register',
      '/auth/callback',
      '/change-password',
      '/dashboard',
      '/mr-robot',
    ];
    expect(
      PATHS.filter((path) =>
        privatePrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)),
      ),
    ).toEqual([]);

    expect(PATHS).not.toContain('/leaderboard/all');
    expect(PATHS.filter((path) => path.startsWith('/courses/'))).toEqual([]);
    expect(NON_INDEXABLE_PUBLIC_ROUTES).toEqual(
      expect.arrayContaining([
        '/verify',
        '/verify/:credentialId',
        '/qose/payment/callback',
        '/courses/*',
        '/:handle',
      ]),
    );
  });

  it('generates llms.txt URLs only from the manifest', () => {
    const llms = readFile('public/llms.txt');
    const urls = readLlmsUrls();

    expect(llms).toContain(SITE_CONFIG.brand.nameMeaning);
    expect(urls.sort()).toEqual(PATHS.map(absoluteUrl).sort());

    for (const url of urls) {
      expect(new URL(url).origin).toBe(SITE_URL);
      expect(NON_INDEXABLE_PUBLIC_ROUTES.includes(new URL(url).pathname)).toBe(false);
    }
  });
});
