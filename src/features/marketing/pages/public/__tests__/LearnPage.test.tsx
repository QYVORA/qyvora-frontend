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
      const artwork = screen.getAllByRole('img', { name: `${lab.title} artwork` });
      expect(artwork.some((node) => node.getAttribute('src') === getLabBadgeImage(lab.id))).toBe(true);
      expect(screen.getAllByRole('heading', { name: lab.title }).length).toBeGreaterThan(0);
    }
  });

  it('uses the official CP logo for lab CP rewards', () => {
    const { container } = renderLearn('labs');

    const rewardLogos = container.querySelectorAll('img[src*="cp-emblem"]');
    expect(rewardLogos.length).toBeGreaterThan(0);
    expect(screen.getAllByRole('img', { name: / CP$/ }).length).toBeGreaterThan(0);
  });

  it('uses the official CP logo in the CP tab and CP panel', () => {
    renderLearn('cp');

    const logos = screen.getAllByRole('img', { name: 'CyberPoints logo' });
    expect(logos.length).toBeGreaterThanOrEqual(2);
    for (const logo of logos) {
      expect(logo.getAttribute('src')).toContain('cp-emblem');
    }
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'learn-tab-cp');
  });

  it('renders only the two bootcamp cards without comparison or curriculum preview', () => {
    renderLearn('bootcamp');

    expect(screen.getByRole('heading', { name: 'Hacker Protocol Bootcamp' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Offensive Security Engineer Bootcamp' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /View HPB/i })).toHaveAttribute('href', '/learn/hpb');
    expect(screen.getByRole('link', { name: /Explore QOSE/i })).toHaveAttribute('href', '/learn/qose');

    expect(screen.queryByRole('heading', { name: /Two programmes, one progression/i })).toBeNull();
    expect(screen.queryByRole('heading', { name: /See how each programme is sequenced/i })).toBeNull();
    expect(screen.queryByRole('heading', { name: /Entering the Profession/i })).toBeNull();
    expect(screen.queryByRole('heading', { name: /Career Acceleration/i })).toBeNull();
  });

  it('points the bootcamp comparison CTA at the combined bootcamp view', () => {
    renderLearn('bootcamp');

    const compareLinks = screen.getAllByRole('link', { name: /Compare bootcamps/i });
    expect(compareLinks.length).toBeGreaterThan(0);
    for (const link of compareLinks) {
      expect(link).toHaveAttribute('href', '/learn?tab=bootcamp');
    }
  });
});
