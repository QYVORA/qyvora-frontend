import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PageLoadingProvider, PageRouteReady, usePageDataReady } from '../PageLoader';

const originalMatchMedia = window.matchMedia;

const GatedContent = ({ ready }: { ready: boolean }) => {
  usePageDataReady(ready);
  return <div>Page content</div>;
};

const renderGated = (ready: boolean) => (
  <MemoryRouter>
    <PageLoadingProvider>
      <PageRouteReady />
      <GatedContent ready={ready} />
    </PageLoadingProvider>
  </MemoryRouter>
);

const stubReducedMotion = () => {
  window.matchMedia = vi.fn().mockImplementation(
    (query: string) =>
      ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as unknown as MediaQueryList,
  ) as unknown as typeof window.matchMedia;
};

describe('PageLoadingProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    window.matchMedia = originalMatchMedia;
  });

  it('delays the loader by 140ms', () => {
    render(renderGated(false));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(139);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('keeps the loader text available to screen readers only', () => {
    render(renderGated(false));

    act(() => {
      vi.advanceTimersByTime(140);
    });

    const loader = screen.getByRole('status');
    expect(within(loader).getByText('Loading QYVORA', { selector: '.sr-only' })).toBeInTheDocument();
    expect(loader.querySelector('p')).toBeNull();
  });

  it('shows a static loader fallback for reduced motion', () => {
    stubReducedMotion();
    render(renderGated(false));

    act(() => {
      vi.advanceTimersByTime(140);
    });

    const loader = screen.getByRole('status');
    expect(within(loader).getByText('Loading QYVORA', { selector: '.sr-only' })).toBeInTheDocument();
    expect(loader.querySelector('svg[viewBox="0 0 699 510"]')).not.toBeNull();
    expect(loader.querySelector('.qyvora-loader-orbit')).toBeNull();
    expect(loader.querySelector('.qyvora-loader-mark')).toBeNull();
    expect(loader.querySelector('.qyvora-loader-bar')).toBeNull();
  });

  it('keeps the centralized loader visible until critical data is ready', () => {
    const { rerender } = render(renderGated(false));

    act(() => {
      vi.advanceTimersByTime(200);
    });

    const loader = screen.getByRole('status');
    expect(within(loader).getByText('Loading QYVORA', { selector: '.sr-only' })).toBeInTheDocument();
    expect(loader.querySelector('svg[viewBox="0 0 699 510"]')).not.toBeNull();
    expect(loader.querySelector('svg[viewBox="0 0 1536 1024"]')).toBeNull();
    expect(loader.querySelector('.qyvora-loader-orbit')).not.toBeNull();
    expect(loader.querySelector('.qyvora-loader-mark')).not.toBeNull();
    expect(loader.querySelector('.qyvora-loader-bar')).not.toBeNull();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    rerender(renderGated(true));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText('Page content')).toBeInTheDocument();
  });

  it('does not show the loader when only the route gate is required', () => {
    render(
      <MemoryRouter>
        <PageLoadingProvider>
          <PageRouteReady />
          <div>Page content</div>
        </PageLoadingProvider>
      </MemoryRouter>,
    );

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText('Page content')).toBeInTheDocument();
  });
});
