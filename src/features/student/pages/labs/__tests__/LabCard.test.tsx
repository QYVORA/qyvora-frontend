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

  it('renders CP reward', () => {
    renderCard();
    expect(screen.getByText('150 CP')).toBeTruthy();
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
});
