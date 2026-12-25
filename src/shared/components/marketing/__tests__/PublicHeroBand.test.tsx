import type { ComponentProps } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Button from '@/shared/components/ui/Button';
import PublicHeroBand from '../PublicHeroBand';

const renderHero = (props: Partial<ComponentProps<typeof PublicHeroBand>> = {}) =>
  render(
    <MemoryRouter>
      <PublicHeroBand
        id="hero"
        kicker="Programmes"
        title="Choose a path"
        description="Hero description"
        actions={<Button to="/learn/hpb">Take action</Button>}
        {...props}
      />
    </MemoryRouter>,
  );

describe('PublicHeroBand', () => {
  it('keeps the heading, description and actions in one left-aligned stack', () => {
    const { container } = renderHero();
    const header = container.querySelector('header.hero-band.public-hero-band');
    const stack = container.querySelector('.items-start.gap-5.text-left');
    const heading = screen.getByRole('heading', { level: 1, name: 'Choose a path' });
    const description = screen.getByText('Hero description');
    const action = screen.getByRole('link', { name: 'Take action' });
    const actionRow = action.parentElement;

    expect(header).toBeTruthy();
    expect(stack).toBeTruthy();
    expect(header).toHaveAttribute('aria-labelledby', heading.id);
    expect(stack?.className).toContain('items-start');
    expect(stack?.className).toContain('text-left');
    expect(description).toHaveClass('public-hero-description');
    expect(actionRow).toHaveClass('justify-start');
    expect(actionRow).not.toHaveClass('justify-center');
    expect(heading.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeGreaterThan(0);
    expect(description.compareDocumentPosition(actionRow ?? document.body) & Node.DOCUMENT_POSITION_FOLLOWING).toBeGreaterThan(0);
  });

  it('renders official art as decorative slanted background', () => {
    const { container } = renderHero({ heroArtSrc: '/badge.webp' });
    const art = container.querySelector('img.hero-art');

    expect(art).toHaveAttribute('src', '/badge.webp');
    expect(art).toHaveAttribute('aria-hidden', 'true');
    expect(art).toHaveClass('hero-art');
  });

  it('leads with the kicker and renders a single decorative brand mark by default', () => {
    const { container } = renderHero();
    const kicker = screen.getByText('Programmes');
    const decorativeArt = container.querySelector('div.hero-art[aria-hidden="true"]');

    expect(kicker).toHaveClass('text-accent');
    expect(decorativeArt?.querySelector('svg[aria-label="QYVORA"]')).toBeTruthy();
    expect(container.querySelectorAll('svg[aria-label="QYVORA"]')).toHaveLength(1);
  });

  it('uses the supplied artwork in the slanted layer instead of the default mark', () => {
    const { container } = renderHero({ heroArt: <span data-testid="art" /> });
    const decorativeArt = container.querySelector('div.hero-art[aria-hidden="true"]');

    expect(decorativeArt).toContainElement(screen.getByTestId('art'));
    expect(container.querySelector('svg[aria-label="QYVORA"]')).toBeNull();
  });
});
