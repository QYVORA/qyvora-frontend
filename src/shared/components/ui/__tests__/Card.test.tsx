import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Card, CardMedia } from '../Card';

describe('Card', () => {
  it('forwards ariaLabel to router links', () => {
    render(
      <MemoryRouter>
        <Card to="/beta" ariaLabel="Beta product discovery">
          Beta
        </Card>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Beta product discovery' })).toHaveAttribute('href', '/beta');
  });

  it('forwards ariaLabel to anchor links', () => {
    render(
      <Card href="https://example.com" ariaLabel="External resource" external>
        External
      </Card>,
    );

    const link = screen.getByRole('link', { name: 'External resource' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('forwards ariaLabel to plain cards', () => {
    const { container } = render(<Card ariaLabel="Non-interactive card">Content</Card>);

    expect(container.querySelector('[aria-label="Non-interactive card"]')).toBeInTheDocument();
  });

  it('uses a stable 16:9 media region and object-cover images by default', () => {
    const { container } = render(
      <CardMedia image="/cover.webp" imageAlt="Course cover">
        Course
      </CardMedia>,
    );

    const image = container.querySelector('img');
    const media = image?.parentElement;
    expect(media).toHaveClass('aspect-[16/9]');
    expect(media?.className).not.toContain('aspect-square');
    expect(image).toHaveClass('object-cover');
  });

  it('does not allow square media ratios', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/shared/components/ui/Card.tsx'), 'utf8');

    expect(source).toContain("export type CardMediaAspect = 'aspect-[16/9]'");
    expect(source).toContain("imageAspect = 'aspect-[16/9]'");
    expect(source).not.toContain('aspect-square');
  });
});
