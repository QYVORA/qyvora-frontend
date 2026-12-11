import { beforeEach, describe, expect, it, vi } from 'vitest';
import { warmLandingImageCache, writeLandingSnapshot } from '../landingCache';

const consent = vi.hoisted(() => ({ isCategoryAllowed: vi.fn() }));

vi.mock('@/shared/utils/storageConsent', () => ({
  isCategoryAllowed: consent.isCategoryAllowed,
}));

const snapshot = {
  stats: null,
  bootcamps: [{ id: '1', title: 'Bootcamp', image: '/assets/cover.webp' }],
  marketItems: [],
};

describe('landingCache consent gate', () => {
  beforeEach(() => {
    localStorage.clear();
    consent.isCategoryAllowed.mockReset();
  });

  it('does not write a snapshot without analytics consent', () => {
    consent.isCategoryAllowed.mockReturnValue(false);

    writeLandingSnapshot(snapshot);

    expect(localStorage.getItem('qyvora_landing_cache_v3')).toBeNull();
    expect(consent.isCategoryAllowed).toHaveBeenCalledWith('analytics');
  });

  it('writes a snapshot when analytics consent is granted', () => {
    consent.isCategoryAllowed.mockReturnValue(true);

    writeLandingSnapshot(snapshot);

    const stored = JSON.parse(localStorage.getItem('qyvora_landing_cache_v3') ?? '{}');
    expect(stored).toMatchObject({ bootcamps: snapshot.bootcamps });
    expect(typeof stored.cachedAt).toBe('number');
  });

  it('does not prefetch images without analytics consent', async () => {
    consent.isCategoryAllowed.mockReturnValue(false);
    const cachesOpen = vi.fn();
    const fetchMock = vi.fn();
    Object.defineProperty(window, 'caches', {
      configurable: true,
      writable: true,
      value: { open: cachesOpen },
    });
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      writable: true,
      value: fetchMock,
    });

    await warmLandingImageCache(snapshot);

    expect(cachesOpen).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(consent.isCategoryAllowed).toHaveBeenCalledWith('analytics');
  });

  it('prefetches images when analytics consent is granted', async () => {
    consent.isCategoryAllowed.mockReturnValue(true);
    const match = vi.fn().mockResolvedValue(null);
    const put = vi.fn().mockResolvedValue(undefined);
    const cachesOpen = vi.fn().mockResolvedValue({ match, put });
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, clone: () => ({}) });
    Object.defineProperty(window, 'caches', {
      configurable: true,
      writable: true,
      value: { open: cachesOpen },
    });
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      writable: true,
      value: fetchMock,
    });

    await warmLandingImageCache(snapshot);

    expect(cachesOpen).toHaveBeenCalledWith('qyvora-landing-images-v1');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(put).toHaveBeenCalledTimes(1);
  });
});
