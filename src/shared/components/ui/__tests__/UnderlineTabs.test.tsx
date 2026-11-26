import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UnderlineTabs, { type TabItem } from '../UnderlineTabs';

const tabs: TabItem[] = [
  { value: 'labs', label: 'Labs' },
  { value: 'rooms', label: 'Rooms' },
  { value: 'bootcamps', label: 'Bootcamps' },
  { value: 'cp', label: 'CyberPoints' },
];

const Harness: React.FC = () => {
  const [value, setValue] = React.useState('labs');
  return (
    <UnderlineTabs
      tabs={tabs}
      value={value}
      onChange={setValue}
      ariaLabel="Learn sections"
      idPrefix="learn"
    />
  );
};

describe('UnderlineTabs', () => {
  it('wires tab ids and controlled panels', () => {
    render(<Harness />);

    const labs = screen.getByRole('tab', { name: 'Labs' });
    expect(labs).toHaveAttribute('id', 'learn-tab-labs');
    expect(labs).toHaveAttribute('aria-controls', 'learn-panel-labs');
    expect(labs).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Rooms' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tab', { name: 'Rooms' })).not.toHaveAttribute('aria-controls');
  });

  it('keeps a horizontally scrollable mobile strip', () => {
    render(<Harness />);

    expect(screen.getByRole('tablist')).toHaveClass('scroll-x', 'no-scrollbar', 'snap-x');
    expect(screen.getByRole('tab', { name: 'CyberPoints' })).toHaveClass('min-h-[48px]', 'shrink-0');
  });

  it('moves selection and focus with arrow keys', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    screen.getByRole('tab', { name: 'Labs' }).focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Rooms' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Rooms' })).toHaveFocus();
  });
});
