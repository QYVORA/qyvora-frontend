import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { prerender } from '../../../prerender';
import { ABOUT_NAME_MEANING_COPY } from './aboutPageData';
import { LANDING_HERO_COPY } from './landingContent';
import { ABOUT_PAGE_HEADER, ABOUT_PAGE_SEO } from './seoContent';
import { SITE_CONFIG } from './siteConfig';
import { PATHS } from '../../../shared/config/indexableRoutes';

const CANONICAL_MEANING = 'QYVORA means Question Your Vulnerabilities, Own Risk, Adapt.';

describe('QYVORA name meaning', () => {
  it('uses the canonical phrase as the brand source', () => {
    expect(SITE_CONFIG.brand.nameMeaning).toBe(CANONICAL_MEANING);
    expect(LANDING_HERO_COPY.kicker).toBe(CANONICAL_MEANING);
  });

  it('carries the canonical phrase into About and SEO copy', () => {
    expect(ABOUT_NAME_MEANING_COPY.title).toBe(CANONICAL_MEANING);
    expect(ABOUT_PAGE_SEO.description).toContain(CANONICAL_MEANING);
    expect(ABOUT_PAGE_HEADER.description).toContain(CANONICAL_MEANING);
  });

  it('keeps the canonical phrase in public text sources', () => {
    const sources = [
      'src/features/marketing/content/siteConfig.ts',
      'docs/PUBLIC_PAGE_CONTRACT.md',
      'docs/MARKETING_MAP.md',
      'docs/SEO.md',
      'docs/SEO_ENHANCEMENTS.md',
      'public/llms.txt',
    ];

    for (const source of sources) {
      expect(readFileSync(resolve(process.cwd(), source), 'utf8'), source).toContain(CANONICAL_MEANING);
    }
  });

  it('publishes the canonical phrase and every manifest URL in llms.txt', () => {
    const llms = readFileSync(resolve(process.cwd(), 'public/llms.txt'), 'utf8');
    const siteUrl = SITE_CONFIG.brand.siteUrl;
    const urls = Array.from(llms.matchAll(/(https:\/\/qyvora\.org\/[^\s)]*)/g), (match) => match[1]);

    expect(llms).toContain(CANONICAL_MEANING);
    expect(urls.sort()).toEqual(
      PATHS.map((path) => `${siteUrl}${path === '/' ? '/' : path}`).sort(),
    );
    for (const url of urls) {
      expect(new URL(url).origin).toBe(siteUrl);
    }
  });

  it('renders the canonical phrase in the footer and auth hero from the brand source', () => {
    const sources = [
      'src/shared/components/layout/PublicFooter.tsx',
      'src/features/auth/components/AuthHero.tsx',
    ];

    for (const source of sources) {
      expect(readFileSync(resolve(process.cwd(), source), 'utf8'), source).toContain(
        'SITE_CONFIG.brand.nameMeaning',
      );
    }
  });

  it('renders the canonical phrase in the prerendered home body and head', async () => {
    const result = await prerender({
      ssr: true,
      url: '/',
      route: { url: '/' },
    });

    expect(typeof result).toBe('object');
    if (typeof result === 'string') throw new Error('expected a PrerenderResult object');

    expect(result.html).toContain(CANONICAL_MEANING);

    const nameMeaning = Array.from(result.head?.elements ?? []).find(
      (element) => element.type === 'meta' && element.props.name === 'qyvora:name-meaning',
    );
    expect(nameMeaning?.props.content).toBe(CANONICAL_MEANING);
  });

  it('renders the canonical phrase on the prerendered About route', async () => {
    const result = await prerender({
      ssr: true,
      url: '/about',
      route: { url: '/about' },
    });

    expect(typeof result).toBe('object');
    if (typeof result === 'string') throw new Error('expected a PrerenderResult object');

    expect(result.html).toContain(CANONICAL_MEANING);
    expect(result.head?.title).toBe(ABOUT_PAGE_SEO.title);
  });
});
