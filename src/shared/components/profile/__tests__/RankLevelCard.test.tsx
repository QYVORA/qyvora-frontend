import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import RankLevelCard from '../RankLevelCard';

describe('RankLevelCard', () => {
  it('shows backend-provided rank and lifetime XP separately from CP', () => {
    render(
      <RankLevelCard
        rank="Operator"
        tierId="operator"
        lifetimeXp={430}
        nextRank="Specialist"
        progress={18}
        pointsToNext={570}
        cp={75}
      />,
    );

    expect(screen.getByText('Operator')).toBeInTheDocument();
    expect(screen.getByText('430 lifetime XP')).toBeInTheDocument();
    expect(screen.getByText('570 XP to go')).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.queryByText(/CP to go/)).not.toBeInTheDocument();
  });

  it('does not show progress copy when the backend reports the top tier', () => {
    render(
      <RankLevelCard
        rank="Master Operator"
        tierId="master-operator"
        lifetimeXp={10000}
      />,
    );

    expect(screen.getByText('Top rank reached')).toBeInTheDocument();
    expect(screen.getByText('10,000 lifetime XP')).toBeInTheDocument();
  });
});
