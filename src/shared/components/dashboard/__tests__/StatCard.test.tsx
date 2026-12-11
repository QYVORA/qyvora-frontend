import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StatCard from '../StatCard';

describe('StatCard', () => {
  it('renders the label, value and trend with v2 surface tokens', () => {
    const { container } = render(
      <StatCard
        label="Active users"
        value={128}
        trend={{ direction: 'up', value: '+12%' }}
        accent
      />,
    );

    expect(screen.getByText('Active users')).toBeInTheDocument();
    expect(screen.getByText('128')).toHaveClass('text-accent');
    expect(screen.getByText('+12%')).toBeInTheDocument();
    expect(screen.getByText('128')).not.toHaveClass('font-mono');
    expect(screen.getByText('+12%')).not.toHaveClass('font-mono');
    const root = container.firstElementChild;
    expect(root).toHaveClass('rounded-2xl', 'border-border-subtle', 'bg-surface');
    expect(root?.className ?? '').not.toMatch(/font-black|tracking-widest|shadow-|active:scale/);
  });

  it('renders clickable stats as a Button with a 48px target', async () => {
    const onClick = vi.fn();
    render(<StatCard label="Revenue" value="GHS 100" onClick={onClick} />);

    const button = screen.getByRole('button', { name: /Revenue/ });
    expect(button).toHaveClass('min-h-[48px]');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders links as anchors and keeps row layout available', () => {
    render(
      <StatCard
        layout="row"
        label="Global workforce gap"
        value="4 Million"
        href="/blogs/workforce"
      />,
    );

    expect(screen.getByRole('link', { name: /Global workforce gap/ })).toHaveAttribute('href', '/blogs/workforce');
  });
});
