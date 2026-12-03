import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageHero } from '..';

describe('PageHero', () => {
  it('is full width and uses canonical type tokens', () => {
    const { container } = render(
      <PageHero
        kicker="Learning"
        title="Build practical security skills"
        description="Hands-on labs for every level."
      />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass('w-full');
    expect(root.className).not.toMatch(/max-w-/);
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('type-h1');
    expect(screen.getByText('Learning')).toHaveClass('text-kicker');
    expect(screen.getByText('Hands-on labs for every level.')).toHaveClass('max-w-prose');
  });

  it('keeps max-w-prose off actions and children', () => {
    render(
      <PageHero title="Page title" actions={<a href="/learn">Browse learning</a>}>
        <p>Extra context</p>
      </PageHero>,
    );

    expect(screen.getByRole('link', { name: 'Browse learning' })).not.toHaveClass('max-w-prose');
    expect(screen.getByText('Extra context')).not.toHaveClass('max-w-prose');
  });
});
