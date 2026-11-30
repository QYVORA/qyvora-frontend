import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MissionProgressToast from './MissionProgressToast';

const onDismiss = vi.fn();

const renderToast = () => render(
  <div style={{ transform: 'translateZ(0)' }}>
    <MissionProgressToast kind="lab_push" title="Inspect the log" reward={7} onDismiss={onDismiss} />
  </div>,
);

describe('MissionProgressToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    onDismiss.mockClear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders through a body portal outside transformed card ancestors', () => {
    const { container } = renderToast();
    const status = screen.getByRole('status');

    expect(container.contains(status)).toBe(false);
    expect(document.body.contains(status)).toBe(true);
    expect(status).toHaveTextContent('Mission complete · Inspect the log');
    expect(within(status).getByRole('img', { name: '+7 CP earned' })).toBeInTheDocument();
  });

  it('auto-dismisses and clears its timer on unmount', () => {
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');
    const { unmount } = renderToast();

    act(() => vi.advanceTimersByTime(5999));
    expect(onDismiss).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledOnce();

    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    clearTimeoutSpy.mockRestore();
  });

  it('keeps mute and manual dismiss controls working', () => {
    renderToast();
    const status = screen.getByRole('status');

    const muteButton = within(status).getByRole('button', { name: 'Mute mission sounds' });
    fireEvent.click(muteButton);
    expect(localStorage.getItem('qv:cp-sound-muted')).toBe('true');
    expect(within(status).getByRole('button', { name: 'Unmute mission sounds' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(within(status).getByRole('button', { name: 'Unmute mission sounds' }));
    expect(localStorage.getItem('qv:cp-sound-muted')).toBe('false');

    fireEvent.click(within(status).getByRole('button', { name: 'Dismiss mission completion' }));
    expect(onDismiss).toHaveBeenCalled();
  });
});
