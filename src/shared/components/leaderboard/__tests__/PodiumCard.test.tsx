import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import PodiumCard from '../PodiumCard';
import type { LeaderboardEntry } from '../types';

const entry: LeaderboardEntry = {
  rank: 1,
  userId: 'user-1',
  name: 'Podium One',
  hackerHandle: 'podium1',
  organization: '',
  cp: 2500,
  rankLabel: 'Strategist',
  roomsCompleted: 10,
  streakDays: 4,
};

describe('PodiumCard', () => {
  it('keeps valid handles clickable with a normalized profile path', () => {
    render(
      <MemoryRouter>
        <PodiumCard entry={entry} rank={1} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link')).toHaveAttribute('href', '/@podium1');
  });

  it('renders invalid handles as plain text with rank fallbacks', () => {
    render(
      <MemoryRouter>
        <PodiumCard
          entry={{ ...entry, hackerHandle: 'alhassan osman', name: 'Alhassan Osman', rankLabel: '' }}
          rank={0}
        />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('alhassan osman')).toBeInTheDocument();
    expect(screen.getByText('Rank #1')).toBeInTheDocument();
    expect(screen.getByText('Operator')).toBeInTheDocument();
  });
});
