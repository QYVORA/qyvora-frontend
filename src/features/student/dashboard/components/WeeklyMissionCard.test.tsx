import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WeeklyMissionCard from './WeeklyMissionCard';
import type { EngagementResponse } from '@/features/student/dashboard/data/missions';

const toast = vi.hoisted(() => ({ addToast: vi.fn() }));

vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: toast.addToast }),
}));

const engagement = {
  weeklyOperation: {
    id: 'operation-1',
    title: 'Weekly operation',
    brief: 'Complete the objectives.',
    badge: 'Operator',
    cpReward: 10,
    steps: [],
  },
  weeklyStatus: 'not_started' as const,
  weeklyCpAwarded: 0,
};

const renderCard = (value: EngagementResponse | null) =>
  render(
    <MemoryRouter>
      <WeeklyMissionCard engagement={value} />
    </MemoryRouter>,
  );

const renderWithStates = (
  value: EngagementResponse | null,
  loading?: boolean,
  error?: Error | null,
  onRetry?: () => void,
) => render(
  <MemoryRouter>
    <WeeklyMissionCard engagement={value} loading={loading} error={error} onRetry={onRetry} />
  </MemoryRouter>,
);

const rerenderCard = (
  rerender: (ui: ReactElement) => void,
  value: EngagementResponse | null,
  loading?: boolean,
) => rerender(
  <MemoryRouter>
    <WeeklyMissionCard engagement={value} loading={loading} />
  </MemoryRouter>,
);

describe('WeeklyMissionCard request states', () => {
  beforeEach(() => {
    toast.addToast.mockClear();
  });

  it('shows a retryable error instead of presenting a failed request as an empty mission', () => {
    const onRetry = vi.fn();
    renderWithStates(null, false, new Error('Request failed'), onRetry);

    expect(screen.getByRole('alert')).toHaveTextContent('The mission could not be loaded');
    expect(screen.queryByText('No mission is available right now')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('shows the empty state only when the request completed without data or an error', () => {
    renderCard(null);

    expect(screen.getByText(/^No mission is available right now\./)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows one portal completion toast and no global toast on transition', async () => {
    const { container, rerender } = renderCard(engagement);

    rerenderCard(rerender, { ...engagement, weeklyStatus: 'completed', weeklyCpAwarded: 12 });

    const status = await screen.findByRole('status');
    expect(within(status).getByText('Mission complete · Weekly operation')).toBeInTheDocument();
    expect(within(status).getByRole('img', { name: '+12 CP earned' })).toBeInTheDocument();
    expect(container).not.toHaveTextContent('Mission complete');
    expect(toast.addToast).not.toHaveBeenCalled();
    expect(screen.getAllByText('Completed')).toHaveLength(1);
  });

  it('does not retoast when a refetch returns the same completed status', async () => {
    const { rerender } = renderCard(engagement);
    const completed = { ...engagement, weeklyStatus: 'completed' as const, weeklyCpAwarded: 12 };

    rerenderCard(rerender, completed);
    await screen.findByRole('status');

    rerenderCard(rerender, completed, true);
    rerenderCard(rerender, completed, false);

    await waitFor(() => expect(screen.queryByText('Mission complete · Weekly operation')).not.toBeInTheDocument());
    expect(toast.addToast).not.toHaveBeenCalled();
  });

  it('shows the days badge only for a finite remaining duration', () => {
    const { rerender } = renderCard({ ...engagement, weeklyDaysRemaining: 3 });
    expect(screen.getByText('3 days left')).toBeInTheDocument();

    rerenderCard(rerender, { ...engagement, weeklyDaysRemaining: Number.POSITIVE_INFINITY });
    expect(screen.queryByText(/days? left/)).not.toBeInTheDocument();
  });
});
