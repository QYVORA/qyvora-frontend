import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { goToGithubAuth } from '@/core/services/oauth';
import HeroBlock from '../HeroBlock';

vi.mock('@/core/services/oauth', () => ({
  goToGithubAuth: vi.fn(),
}));

vi.mock('@/shared/components/TypewriterText', () => ({
  default: () => <span>become a hacker.</span>,
}));

describe('HeroBlock', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the two CTA controls in the required order', () => {
    render(
      <MemoryRouter>
        <HeroBlock />
      </MemoryRouter>,
    );

    const register = screen.getByRole('link', { name: 'Register for Free' });
    const github = screen.getByRole('button', { name: 'Continue with GitHub' });

    expect(register).toHaveAttribute('href', '/register');
    expect(register.compareDocumentPosition(github) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(github.querySelector('svg')).not.toBeNull();
  });

  it('does not repeat the brand lockup or name meaning in the hero', () => {
    const { container } = render(
      <MemoryRouter>
        <HeroBlock />
      </MemoryRouter>,
    );

    expect(container.querySelector('.logo-wrap')).toBeNull();
    expect(screen.queryByText(/QYVORA means/i)).not.toBeInTheDocument();
  });

  it('starts GitHub OAuth from the secondary CTA', () => {
    render(
      <MemoryRouter>
        <HeroBlock />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Continue with GitHub' }));

    expect(goToGithubAuth).toHaveBeenCalledWith('/dashboard');
  });

  it('fills the marquee track across wide desktop screens with edge fade styling', () => {
    const { container } = render(
      <MemoryRouter>
        <HeroBlock />
      </MemoryRouter>,
    );

    const marqueeRegion = container.querySelector('.marquee-fade-edges');
    expect(marqueeRegion).not.toBeNull();
    const cards = container.querySelectorAll('.marquee-track [class*="min-w-"]');
    expect(cards.length).toBeGreaterThanOrEqual(18);
    expect(container.querySelector('.marquee-track [class*="border-r"]')).toBeNull();

    const blocks = Array.from(container.querySelectorAll('.marquee-track span.inline-flex'));
    expect(blocks.length).toBeGreaterThanOrEqual(18);
    for (const block of blocks) {
      expect(block.textContent?.trim().split(/\s+/)).toHaveLength(1);
    }

    const inversionFlags = blocks.map((block) => block.getAttribute('data-inverted'));
    expect(new Set(inversionFlags).size).toBe(2);
    expect(inversionFlags[0]).toBe('false');
    expect(inversionFlags[1]).toBe('true');

    expect(screen.getAllByText('Question').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Vulnerabilities').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Adapt').length).toBeGreaterThan(0);
  });
});
