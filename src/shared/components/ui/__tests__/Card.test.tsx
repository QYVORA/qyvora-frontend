import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Card } from '../Card';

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
});
