import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { IMAGE_ASSETS } from '../imageManifest';
import {
  getImageAsset,
  getImageFallbackIcon,
  inferImageCategory,
  resolveImageAsset,
  selectImageAsset,
  selectImageAssets,
} from '../imageSelector';

describe('image manifest', () => {
  it('has unique ids, sources, and complete provenance', () => {
    const ids = new Set<string>();
    const srcs = new Set<string>();
    const downloads = new Set<string>();

    for (const asset of IMAGE_ASSETS) {
      expect(ids.has(asset.id), `duplicate id: ${asset.id}`).toBe(false);
      expect(srcs.has(asset.src), `duplicate src: ${asset.src}`).toBe(false);
      expect(downloads.has(asset.source.downloadUrl), `duplicate download: ${asset.source.downloadUrl}`).toBe(false);
      ids.add(asset.id);
      srcs.add(asset.src);
      downloads.add(asset.source.downloadUrl);
      expect(asset.alt).not.toHaveLength(0);
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
      expect(asset.source.pageUrl).toMatch(/^https:\/\//);
      expect(asset.source.downloadUrl).toMatch(/^https:\/\//);
      expect(asset.source.licenseUrl).toMatch(/^https:\/\//);
      expect(asset.source.creator).not.toHaveLength(0);
    }
  });

  it('points every entry at a committed image file', () => {
    for (const asset of IMAGE_ASSETS) {
      expect(existsSync(join(process.cwd(), 'public', asset.src)), asset.src).toBe(true);
      if (asset.fallbackSrc) {
        expect(existsSync(join(process.cwd(), 'public', asset.fallbackSrc)), asset.fallbackSrc).toBe(true);
      }
    }
  });
});

describe('inferImageCategory', () => {
  it('infers the dominant category from subject keywords', () => {
    expect(inferImageCategory('incident response analyst')).toBe('cybersecurity');
    expect(inferImageCategory('developer terminal workflow')).toBe('technology');
    expect(inferImageCategory('classroom workshop')).toBe('learning');
    expect(inferImageCategory('team portrait')).toBe('people');
    expect(inferImageCategory('illustration of a firewall')).toBe('illustrations');
  });
});

describe('selectImageAsset', () => {
  it('prefers an exact tag inside the requested category', () => {
    expect(
      selectImageAsset({ category: 'cybersecurity', tags: ['incident-response'] })?.id,
    ).toBe('cybersecurity/incident-response');
  });

  it('uses subject keywords and orientation to rank candidates', () => {
    expect(
      selectImageAsset({ subject: 'secure server infrastructure', orientation: 'landscape' })?.id,
    ).toBe('technology/cloud-infrastructure');
  });

  it('selects a portrait learning image for an online learning subject', () => {
    const image = selectImageAsset({ subject: 'online learning student', category: 'learning' });
    expect(image?.id).toBe('learning/online-learning');
    expect(image?.orientation).toBe('portrait');
  });

  it('returns null when nothing matches', () => {
    expect(selectImageAsset({ subject: 'unmatched quota' })).toBeNull();
  });

  it('honours exclusions', () => {
    const first = selectImageAsset({ category: 'people' });
    expect(first).not.toBeNull();

    if (!first) throw new Error('Expected a first image');
    const next = selectImageAsset({ category: 'people', excludeIds: [first.id] });
    expect(next?.id).not.toBe(first.id);
  });

  it('returns a stable ranked list', () => {
    const images = selectImageAssets({ category: 'people', tags: ['student'] }, 2);
    expect(images.map((asset) => asset.id)).toEqual(['people/student-1', 'people/student-2']);
  });
});

describe('image fallbacks', () => {
  it('maps categories to lucide icon names', () => {
    expect(getImageFallbackIcon('cybersecurity')).toBe('ShieldCheck');
    expect(getImageFallbackIcon('technology')).toBe('Cpu');
    expect(getImageFallbackIcon('learning')).toBe('GraduationCap');
    expect(getImageFallbackIcon('people')).toBe('Users');
    expect(getImageFallbackIcon('illustrations')).toBe('Sparkles');
    expect(getImageFallbackIcon(undefined)).toBe('Sparkles');
  });

  it('returns the fallback icon alongside a resolved image', () => {
    const resolved = resolveImageAsset({ category: 'technology' });
    expect(resolved.image?.category).toBe('technology');
    expect(resolved.fallbackIcon).toBe('Cpu');
  });

  it('returns a fallback icon when no image matches', () => {
    const resolved = resolveImageAsset({ subject: 'unmatched quota' });
    expect(resolved.image).toBeNull();
    expect(resolved.fallbackIcon).toBe('Sparkles');
  });
});

describe('getImageAsset', () => {
  it('looks up an asset by id', () => {
    expect(getImageAsset('technology/terminal')?.source.creator).toBe('Rafael Minguet Delgado');
    expect(getImageAsset('missing/asset')).toBeUndefined();
  });
});
