import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '@/core/contexts/AuthContext';
import LabCard from '../LabsPage/LabCard';
import { getLabBadgeImage } from '@/shared/learning/labBadges';

const translations: Record<string, string> = {
  'student.labs.labCard.start': 'Start',
};

const defaultProps = {
  id: 'privesc',
  title: 'Privilege Escalation',
  description: 'Escalate from user to root on a Linux system.',
  difficulty: 'advanced',
  cpReward: '150',
  route: '/dashboard/labs/privesc',
  accentColor: '#06B66F',
};

const renderCard = (props = {}) =>
  render(
    <AuthProvider>
      <MemoryRouter>
        <LabCard {...defaultProps} {...props} />
      </MemoryRouter>
    </AuthProvider>,
  );

describe('LabCard', () => {
  it('renders title', () => {
    renderCard();
    expect(screen.getByText('Privilege Escalation')).toBeTruthy();
  });

  it('renders description', () => {
    renderCard();
    expect(screen.getByText(/Escalate from user to root/)).toBeTruthy();
  });

  it('renders CP reward with the official logo', () => {
    const { container } = renderCard();
    expect(screen.getByRole('img', { name: '150 CP' })).toBeInTheDocument();
    expect(container.querySelector('img[src*="cyber-points-logo"]')).toBeInTheDocument();
  });

  it('renders Start button', () => {
    renderCard();
    expect(screen.getByText('Start')).toBeTruthy();
  });

  it('links to the correct route', () => {
    renderCard();
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/dashboard/labs/privesc');
  });

  it('renders the official badge artwork in the image-led card', () => {
    renderCard();
    const link = screen.getByRole('link');
    const image = link.querySelector('img');
    expect(image).toHaveAttribute('src', getLabBadgeImage('privesc'));
    expect(image).toHaveAttribute('alt', 'Privilege Escalation artwork');
    expect(screen.queryByText('01')).toBeNull();
  });

  it('gives the image stage a muted gradient themed to the badge accent', () => {
    renderCard({ accentColor: '#FBBF24' });
    const stage = Array.from(screen.getByRole('link').querySelectorAll('div')).find((element) =>
      element.className.includes('aspect-[16/9]'),
    );
    const style = stage?.getAttribute('style') ?? '';

    const alphas = Array.from(style.matchAll(/rgba\(251, 191, 36, 0\.(\d+)\)/g), (match) => Number(match[1]));
    expect(style).toContain('linear-gradient');
    expect(alphas.length).toBeGreaterThan(0);
    expect(Math.max(...alphas) / 100).toBeLessThanOrEqual(0.16);
  });
});
