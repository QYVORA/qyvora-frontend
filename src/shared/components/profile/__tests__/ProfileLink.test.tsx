import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ProfileLink from '../ProfileLink';

describe('ProfileLink', () => {
  it('links to the normalized public profile for valid handles', () => {
    render(
      <MemoryRouter>
        <ProfileLink handle="@Ada">View profile</ProfileLink>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'View profile' })).toHaveAttribute('href', '/@ada');
  });

  it.each(['', 'alhassan osman', 'dashboard'])('renders plain text for invalid handle "%s"', (handle) => {
    const { container } = render(
      <MemoryRouter>
        <ProfileLink handle={handle} className="truncate">Operator</ProfileLink>
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Operator')).toBeInTheDocument();
    expect(container.querySelector('span')).toHaveClass('truncate');
  });
});
