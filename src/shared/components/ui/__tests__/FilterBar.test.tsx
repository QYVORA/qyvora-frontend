import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import FilterBar from '../FilterBar';

const TABS = [
  { key: 'a', label: 'Tab A' },
  { key: 'b', label: 'Tab B' },
  { key: 'c', label: 'Tab C' },
  { key: 'd', label: 'Tab D' },
];

describe('FilterBar', () => {
  it('renders overflow toggle when tabs exceed maxVisibleTabs and handles search', () => {
    const onTabChange = vi.fn();
    const onSearchChange = vi.fn();

    render(
      <FilterBar
        tabs={TABS}
        activeTab="a"
        onTabChange={onTabChange}
        maxVisibleTabs={2}
        searchValue=""
        onSearchChange={onSearchChange}
        searchPlaceholder="Filter items"
        searchAriaLabel="Filter items"
        statusText="4 items"
      />,
    );

    expect(screen.getByRole('tab', { name: 'Tab A' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Tab C' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '+2 more' }));
    expect(screen.getByRole('tab', { name: 'Tab C' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Tab C' }));
    expect(onTabChange).toHaveBeenCalledWith('c');

    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter items' }), {
      target: { value: 'abc' },
    });
    expect(onSearchChange).toHaveBeenCalledWith('abc');
    expect(screen.getByRole('status')).toHaveTextContent('4 items');
  });
});
