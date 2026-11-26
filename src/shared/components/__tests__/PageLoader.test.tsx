import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PageLoadingProvider, PageRouteReady, usePageDataReady } from '../PageLoader';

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

describe('PageLoadingProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the centralized loader visible until critical data is ready', () => {
    const { rerender } = render(renderGated(false));

    act(() => {
      vi.advanceTimersByTime(200);
    });

    const loader = screen.getByRole('status');
    expect(loader).toHaveTextContent('Loading QYVORA');
    expect(within(loader).getByRole('img', { name: 'QYVORA' })).toBeInTheDocument();
    expect(loader.querySelector('svg[viewBox="0 0 699 510"]')).not.toBeNull();
    expect(loader.querySelector('svg[viewBox="0 0 1536 1024"]')).toBeNull();
    expect(loader.querySelector('.animate-spin')).not.toBeNull();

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
