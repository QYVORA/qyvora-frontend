import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FinalCtaCard from '../FinalCtaCard';

describe('FinalCtaCard', () => {
  it('renders the landing-page CTA scene and one primary action', () => {
    const { container } = render(
      <MemoryRouter>
        <FinalCtaCard
          title="Ready for your next lab?"
          description="Pick a lab and start practising now."
          primaryLabel="Browse labs"
          primaryHref="/learn?tab=labs"
          secondaryLabel="See the beta download"
          secondaryHref="/beta/qyvora-ai"
        />
      </MemoryRouter>,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass('wc-cta', 'w-full');
    const card = root.firstElementChild as HTMLElement;
    expect(card).toHaveClass('w-full', 'rounded-2xl');
    expect(card).toHaveClass('min-h-[360px]', 'md:min-h-[400px]');
    expect(card.className).not.toMatch(/max-w-/);
    expect(container.querySelector('img')).toHaveAttribute('aria-hidden', 'true');

    const primary = screen.getByRole('link', { name: 'Browse labs' });
    expect(primary).toHaveAttribute('href', '/learn?tab=labs');
    expect(primary).toHaveAttribute('data-variant', 'primary');
    expect(screen.getByRole('link', { name: 'See the beta download' })).toHaveAttribute(
      'href',
      '/beta/qyvora-ai',
    );
    expect(
      screen.getAllByRole('link').filter((link) => link.getAttribute('data-variant') === 'primary'),
    ).toHaveLength(1);
  });

  it('renders the kicker outside the heading', () => {
    render(
      <MemoryRouter>
        <FinalCtaCard
          kicker="Join the platform"
          title="Start learning"
          primaryLabel="Browse labs"
          primaryHref="/learn?tab=labs"
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Join the platform').tagName).toBe('P');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Start learning');
  });

  it('uses the shared mapped scene when a background is provided', () => {
    const { container } = render(
      <MemoryRouter>
        <FinalCtaCard
          title="Ready for your next lab?"
          primaryLabel="Browse labs"
          primaryHref="/learn?tab=labs"
          background="/cta.webp"
        />
      </MemoryRouter>,
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveClass('wc-cta');
    expect(wrapper).toHaveAttribute('data-theme-persist', 'dark');
    const card = wrapper.firstElementChild as HTMLElement;
    expect(card).toHaveClass('min-h-[360px]', 'md:min-h-[400px]');
    const image = container.querySelector('img') as HTMLImageElement;
    expect(image).toHaveAttribute('src', '/cta.webp');
    expect(image).toHaveAttribute('aria-hidden', 'true');
  });

  it('supports external destinations without dead links', () => {
    render(
      <FinalCtaCard
        title="Read the docs"
        primaryLabel="Open docs"
        primaryHref="https://qyvora.org/docs"
      />,
    );

    const link = screen.getByRole('link', { name: 'Open docs' });
    expect(link).toHaveAttribute('href', 'https://qyvora.org/docs');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('supports an action-only primary button', () => {
    const onPrimaryClick = vi.fn();
    render(
      <FinalCtaCard
        title="Request an assessment"
        primaryLabel="Start request"
        onPrimaryClick={onPrimaryClick}
      />,
    );

    const button = screen.getByRole('button', { name: 'Start request' });
    fireEvent.click(button);
    expect(onPrimaryClick).toHaveBeenCalledOnce();
  });

  it('does not render a card for a dead primary destination', () => {
    const { container } = render(
      <FinalCtaCard title="No destination" primaryLabel="Go" primaryHref="#" />,
    );

    expect(container.firstElementChild).toBeNull();
  });
});
