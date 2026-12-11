import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TopOperatorsCard from '../TopOperatorsCard';
import { renderDashboard } from './renderDashboard';

vi.mock('@/features/student/economy/hooks/useCpEconomy', () => ({
  useCpEarnedLeaderboard: () => ({
    items: [{
      rank: 1,
      userId: 'user-1',
      handle: 'alhassan osman',
      hackerHandle: 'alhassan osman',
      name: 'Alhassan Osman',
      earnedCp: 10,
      cp: 10,
      streakDays: 0,
      roomsCompleted: 0,
      rankLabel: '',
      organization: '',
      bootcampStatus: null,
      progression: null,
    }],
    loading: false,
    error: false,
    refresh: vi.fn(),
  }),
}));

describe('TopOperatorsCard', () => {
  it('renders invalid handles as plain text instead of broken profile links', () => {
    const { container } = renderDashboard(<TopOperatorsCard />);

    expect(screen.queryByRole('link', { name: /alhassan osman/i })).not.toBeInTheDocument();
    expect(container.querySelector('a[href="/@alhassan%20osman"]')).toBeNull();
    expect(screen.getByText('alhassan osman')).toBeInTheDocument();
    expect(screen.getByText(/Operator · 10 CP/)).toBeInTheDocument();
  });
});
