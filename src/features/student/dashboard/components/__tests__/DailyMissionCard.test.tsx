import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DailyMissionCard from '../DailyMissionCard';
import type { EngagementResponse } from '@/features/student/dashboard/data/missions';
import { renderDashboard } from './renderDashboard';

const toast = vi.hoisted(() => ({ addToast: vi.fn() }));

vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: toast.addToast }),
}));

vi.mock('@/core/hooks/usePWA', () => ({
  useInstallPrompt: () => ({
    canPrompt: false,
    isStandalone: false,
    isIos: false,
    install: vi.fn(),
  }),
}));

vi.mock('@/core/services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: [] }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    patch: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} }),
  },
  hasAuthSessionHint: () => false,
  clearAuthSessionHint: vi.fn(),
}));

const mission = {
  id: 'mission-1',
  title: 'Inspect the log',
  brief: 'Find the suspicious entry.',
  estimatedTime: '10 min',
  difficulty: 'beginner' as const,
  cpReward: 5,
  actionType: 'lab_flag' as const,
};

const engagement = {
  mission,
  status: 'not_started' as const,
  cpAwarded: 0,
};

const renderCard = (value: EngagementResponse | null, loading?: boolean) =>
  renderDashboard(<DailyMissionCard engagement={value} loading={loading} />);

const rerenderCard = (
  rerender: (ui: ReactElement) => void,
  value: EngagementResponse | null,
  loading?: boolean,
) => rerender(
  <MemoryRouter>
    <DailyMissionCard engagement={value} loading={loading} />
  </MemoryRouter>,
);

describe('DailyMissionCard', () => {
  beforeEach(() => {
    toast.addToast.mockClear();
  });

  it('renders without API data', async () => {
    const { container } = renderCard(null);
    await waitFor(() => expect(container).toBeInTheDocument());
  });

  it('does not toast for a mission that was already complete on load', async () => {
    renderCard({ ...engagement, status: 'completed', cpAwarded: 5 });

    await waitFor(() => expect(toast.addToast).not.toHaveBeenCalled());
    expect(screen.queryByText('Mission complete · Inspect the log')).not.toBeInTheDocument();
  });

  it('shows one portal completion toast and no global toast on transition', async () => {
    const { container, rerender } = renderCard(engagement);

    rerenderCard(rerender, { ...engagement, status: 'completed', cpAwarded: 7 });

    const status = await screen.findByRole('status');
    expect(within(status).getByText('Mission complete · Inspect the log')).toBeInTheDocument();
    expect(within(status).getByRole('img', { name: '+7 CP earned' })).toBeInTheDocument();
    expect(container).not.toHaveTextContent('Mission complete');
    expect(toast.addToast).not.toHaveBeenCalled();
  });

  it('clears a stale completion toast when the mission is no longer complete', async () => {
    const { rerender } = renderCard(engagement);

    rerenderCard(rerender, { ...engagement, status: 'completed', cpAwarded: 7 });
    await screen.findByRole('status');

    rerenderCard(rerender, engagement);
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
  });

  it('does not retoast when a refetch returns the same completed status', async () => {
    const { rerender } = renderCard(engagement);
    const completed = { ...engagement, status: 'completed' as const, cpAwarded: 7 };

    rerenderCard(rerender, completed);
    await screen.findByRole('status');

    rerenderCard(rerender, completed, true);
    rerenderCard(rerender, completed, false);

    await waitFor(() => expect(screen.queryByText('Mission complete · Inspect the log')).not.toBeInTheDocument());
    expect(toast.addToast).not.toHaveBeenCalled();
  });

  it('routes the mission action to the matching learning surface', () => {
    renderCard({
      ...engagement,
      mission: { ...mission, actionType: 'course_quiz' },
    });

    expect(screen.getByRole('link', { name: 'Start mission' })).toHaveAttribute('href', '/dashboard/courses');
  });
});
