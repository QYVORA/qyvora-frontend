import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import LeaderboardRow from '../LeaderboardRow';
import type { LeaderboardEntry } from '../types';

const entry: LeaderboardEntry = {
  rank: 4,
  userId: 'user-4',
  name: 'Operator Four',
  hackerHandle: 'op4',
  organization: '',
  cp: 1250,
  rankLabel: 'Operator',
  roomsCompleted: 12,
  streakDays: 7,
};

describe('LeaderboardRow domain values', () => {
  it('renders CP with the official logo in desktop and mobile slots', () => {
    const { container } = render(
      <MemoryRouter>
        <LeaderboardRow entry={entry} user={null} />
      </MemoryRouter>,
    );

    expect(screen.getAllByRole('img', { name: '1,250 CP' })).toHaveLength(2);
    expect(container.querySelectorAll('img[alt=""]')).toHaveLength(2);
  });

  it('renders the streak with a shared streak count', () => {
    render(
      <MemoryRouter>
        <LeaderboardRow entry={entry} user={null} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('img', { name: '7 day streak' })).toBeInTheDocument();
  });

  it('keeps valid handles clickable with a normalized profile path', () => {
    render(
      <MemoryRouter>
        <LeaderboardRow entry={entry} user={null} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link')).toHaveAttribute('href', '/@op4');
  });

  it('renders invalid handles as plain text with a rank label fallback', () => {
    render(
      <MemoryRouter>
        <LeaderboardRow
          entry={{ ...entry, hackerHandle: 'alhassan osman', name: 'Alhassan Osman', rankLabel: '' }}
          user={null}
        />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('alhassan osman')).toBeInTheDocument();
    expect(screen.getAllByText('Operator').length).toBeGreaterThan(0);
  });
});
