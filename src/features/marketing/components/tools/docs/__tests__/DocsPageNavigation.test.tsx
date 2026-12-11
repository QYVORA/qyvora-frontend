import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import DocsPageNavigation from '../DocsPageNavigation';
import { TOOLS } from '@/features/marketing/data/tools/registry';

const CurrentPath = () => {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
};

describe('DocsPageNavigation', () => {
  it('lets readers switch guides and open the full documentation catalogue', () => {
    render(
      <MemoryRouter initialEntries={[TOOLS[0].path]}>
        <DocsPageNavigation tool={TOOLS[0]} />
        <CurrentPath />
      </MemoryRouter>,
    );

    const selector = screen.getByRole('combobox', { name: 'Choose a tool guide' });
    expect(selector).toHaveValue(TOOLS[0].path);
    expect(screen.getByRole('link', { name: 'All documentation' })).toHaveAttribute('href', '/docs');

    fireEvent.change(selector, { target: { value: TOOLS[1].path } });
    expect(screen.getByTestId('current-path')).toHaveTextContent(TOOLS[1].path);
  });
});
