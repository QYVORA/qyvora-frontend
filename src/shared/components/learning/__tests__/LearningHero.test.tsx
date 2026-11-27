import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import LearningHero from '../LearningHero';

describe('LearningHero', () => {
  it('renders the mapped band behind readable hero content', () => {
    const { container } = render(<LearningHero kicker="Lab" title="SQL injection" />);

    const map = container.querySelector('[aria-hidden="true"][style*="data:image/svg+xml"]');
    expect(map).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'SQL injection' })).toBeInTheDocument();
  });
});
