import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { prerender } from './prerender';
import { SITE_CONFIG } from './features/marketing/content/siteConfig';
import { BETA_PAGE_SEO } from './features/marketing/content/betaData';
import { QYVORA_AI_BETA_SEO } from './features/marketing/content/qyvoraAiBetaData';
import { PUBLIC_ROUTES } from './shared/config/routes';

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

  it('lists /nzinga in the build prerender route set', () => {
    const config = readFileSync(resolve(process.cwd(), 'vite.config.ts'), 'utf8');
    expect(config).toContain("'/nzinga'");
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
    expect(result.html).toContain('QYVORA AI beta — BETA');
    expect(result.html).toContain('AKSUM — BETA');
    expect(result.html).not.toContain('QYVORA Analytics Tool');
    expect(result.html).not.toContain('ANANSI —');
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
    const routeSources = ['vite.config.ts', 'public/sitemap.xml'];
    const configSources = [
      'src/shared/components/layout/publicNav.ts',
      'src/shared/components/layout/PublicNavigation.tsx',
      'src/features/marketing/content/sitemapData.ts',
    ];

    routeSources.forEach((source) => {
      const contents = readFileSync(resolve(process.cwd(), source), 'utf8');
      expect(contents).toContain(PUBLIC_ROUTES.beta);
    });

    configSources.forEach((source) => {
      const contents = readFileSync(resolve(process.cwd(), source), 'utf8');
      expect(contents).toMatch(/beta|PUBLIC_BETA_LINK/);
    });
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
    expect(result.html).toContain('data-prerender="true"');
    expect(result.html).not.toContain('noindex');

    expect(result.head?.title).toBe(QYVORA_AI_BETA_SEO.title);

    const elements = Array.from(result.head?.elements ?? []);
    const robots = elements.find((el) => el.type === 'meta' && el.props.name === 'robots');
    expect(robots?.props.content).not.toContain('noindex');

    const canonical = elements.find((el) => el.type === 'link' && el.props.rel === 'canonical');
    expect(canonical?.props.href).toContain(PUBLIC_ROUTES.qyvoraAi);
  });

  it('ships the public beta route in navigation and sitemap sources', () => {
    const routeSources = ['vite.config.ts', 'public/sitemap.xml'];
    const configSources = [
      'src/shared/components/layout/publicNav.ts',
      'src/shared/components/layout/PublicNavigation.tsx',
      'src/features/marketing/content/sitemapData.ts',
      'src/features/marketing/pages/public/ResourcesPage.tsx',
    ];

    routeSources.forEach((source) => {
      const contents = readFileSync(resolve(process.cwd(), source), 'utf8');
      expect(contents).toContain(PUBLIC_ROUTES.qyvoraAi);
    });

    configSources.forEach((source) => {
      const contents = readFileSync(resolve(process.cwd(), source), 'utf8');
      expect(contents).toMatch(/qyvoraAi|PUBLIC_AI_LINK/);
    });

    const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf8');
    expect(robots).not.toContain('Disallow: /beta');

    const page = readFileSync(
      resolve(
        process.cwd(),
        'src/features/marketing/pages/public/QyvoraAiBetaPage.tsx',
      ),
      'utf8',
    );
    expect(page).not.toContain('noindex');
  });
});

const readPrerenderRoutes = (): string[] => {
  const config = readFileSync(resolve(process.cwd(), 'vite.config.ts'), 'utf8');
  return Array.from(config.matchAll(/^\s*'(\/[^']*)',$/gm), (match) => match[1]);
};

const readRouteContentRoutes = (): string[] => {
  const source = readFileSync(resolve(process.cwd(), 'src/prerender.tsx'), 'utf8');
  return Array.from(source.matchAll(/^ {2}'(\/[^']*)': \{/gm), (match) => match[1]);
};

const readToolRoutes = (): string[] => {
  const registry = readFileSync(
    resolve(process.cwd(), 'src/features/marketing/data/tools/registry.ts'),
    'utf8',
  );
  return Array.from(registry.matchAll(/path: '(\/[^']*)'/g), (match) => match[1]);
};

const readSitemapRoutes = (): string[] => {
  const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  return Array.from(
    sitemap.matchAll(/<loc>https:\/\/qyvora\.org(\/[^<]*)<\/loc>/g),
    (match) => match[1].replace(/\/$/, '') || '/',
  );
};

describe('prerender route parity', () => {
  it('keeps prerender routes, route content, and sitemap in sync', () => {
    const prerenderRoutes = readPrerenderRoutes();
    const contentRoutes = readRouteContentRoutes();
    const toolRoutes = readToolRoutes();
    const sitemapRoutes = readSitemapRoutes();

    expect([...new Set(prerenderRoutes)].sort()).toEqual([...new Set(sitemapRoutes)].sort());
    expect(contentRoutes.filter((route) => !prerenderRoutes.includes(route))).toEqual([]);
    expect(
      prerenderRoutes.filter(
        (route) => !contentRoutes.includes(route) && !toolRoutes.includes(route),
      ),
    ).toEqual([]);
  });

  it('excludes legacy redirects from indexable routes', () => {
    const prerenderRoutes = readPrerenderRoutes();
    const sitemapRoutes = readSitemapRoutes();

    expect(prerenderRoutes).not.toContain('/leaderboard/all');
    expect(sitemapRoutes).not.toContain('/leaderboard/all');
    expect(sitemapRoutes.filter((route) => route.startsWith('/courses/'))).toEqual([]);
  });
});
