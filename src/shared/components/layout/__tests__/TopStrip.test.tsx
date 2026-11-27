import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TopStrip } from '..';

describe('TopStrip', () => {
  it('is full width, inline, and uses a status role', () => {
    const { container } = render(<TopStrip type="coming-soon">New feature is planned</TopStrip>);
    const strip = container.firstElementChild as HTMLElement;

    expect(strip).toHaveAttribute('role', 'status');
    expect(strip).toHaveAttribute('data-message-type', 'coming-soon');
    expect(strip).toHaveClass('w-full');
    expect(strip.className).not.toMatch(/\b(?:fixed|absolute|z-\w+|shadow|backdrop-blur)\b/);
  });

  it('allows dismissal when the policy permits it', () => {
    const onDismiss = vi.fn();
    render(
      <TopStrip type="coming-soon" onDismiss={onDismiss} dismissLabel="Dismiss notice">
        New feature is planned
      </TopStrip>,
    );

    const dismiss = screen.getByRole('button', { name: 'Dismiss notice' });
    fireEvent.click(dismiss);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('does not allow dismissal when the policy rejects it', () => {
    const onDismiss = vi.fn();
    render(
      <TopStrip type="beta" onDismiss={onDismiss} dismissLabel="Dismiss notice">
        Beta is available
      </TopStrip>,
    );

    expect(screen.queryByRole('button', { name: 'Dismiss notice' })).not.toBeInTheDocument();
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
