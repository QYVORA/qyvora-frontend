import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LearnPage from '../LearnPage';
import { LABS } from '@/features/student/constants/labs';
import { getLabBadgeImage } from '@/shared/learning/labBadges';

vi.mock('@/shared/components/SEO', () => ({
  default: () => null,
}));

vi.mock('@/shared/components/ScrollReveal', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const renderLearn = (tab: string) =>
  render(
    <MemoryRouter initialEntries={[`/learn?tab=${tab}`]}>
      <LearnPage />
    </MemoryRouter>,
  );

describe('LearnPage lab cards', () => {
  it('never exposes a Courses tab or heading', () => {
    renderLearn('labs');
    expect(screen.queryByRole('tab', { name: /courses/i })).toBeNull();
    expect(screen.queryByRole('heading', { name: /courses/i })).toBeNull();
  });

  it('maps the legacy courses tab to labs', () => {
    renderLearn('courses');
    expect(screen.getByRole('tab', { name: /labs/i })).toHaveAttribute('aria-selected', 'true');
  });

  it('renders every lab with its official artwork in the image-led card', () => {
    renderLearn('labs');

    for (const lab of LABS) {
      const artwork = screen.getByRole('img', { name: `${lab.title} artwork` });
      expect(artwork).toHaveAttribute('src', getLabBadgeImage(lab.id));
      expect(screen.getByRole('heading', { name: lab.title })).toBeTruthy();
    }
  });

  it('uses the official CP logo for lab CP rewards', () => {
    renderLearn('labs');

    const rewardLogos = screen.getAllByRole('img', { name: 'CyberPoints' });
    expect(rewardLogos.length).toBeGreaterThan(0);
    for (const logo of rewardLogos) {
      expect(logo.getAttribute('src')).toContain('cyber-points-logo');
    }
  });

  it('uses the official CP logo in the CP tab and CP panel', () => {
    renderLearn('cp');

    const logos = screen.getAllByRole('img', { name: 'CyberPoints logo' });
    expect(logos.length).toBeGreaterThanOrEqual(2);
    for (const logo of logos) {
      expect(logo.getAttribute('src')).toContain('cyber-points-logo');
    }
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'learn-tab-cp');
  });

  it('shows the current QOSE phases and links the bootcamp CTA to QOSE', () => {
    renderLearn('bootcamp');

    expect(screen.getByRole('heading', { name: /Entering the Profession/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Career Acceleration/i })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /Explore QOSE/i }).length).toBeGreaterThan(0);
  });
});
