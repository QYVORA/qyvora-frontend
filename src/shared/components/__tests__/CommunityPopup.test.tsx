import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import CommunityPopup from '../CommunityPopup';

const auth = vi.hoisted(() => ({ useAuth: vi.fn() }));
const popupManager = vi.hoisted(() => ({ usePopupManager: vi.fn() }));

vi.mock('@/core/contexts/AuthContext', () => ({ useAuth: auth.useAuth }));
vi.mock('@/core/hooks/usePopupManager', () => ({
  usePopupManager: popupManager.usePopupManager,
}));

describe('CommunityPopup', () => {
  beforeEach(() => {
    localStorage.clear();
    auth.useAuth.mockReturnValue({ user: null });
    popupManager.usePopupManager.mockClear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('renders as an inline status card after engagement without popup registration', () => {
    const { container } = render(<CommunityPopup />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(45_000);
    });

    const card = screen.getByRole('status');
    expect(card).toHaveAttribute('aria-live', 'polite');
    expect(card.className).not.toMatch(/\b(?:fixed|absolute|z-\w+|shadow|backdrop-blur)\b/);
    expect(container.querySelector('[data-message-type="beta"]')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Join now' })).toHaveAttribute('target', '_blank');
    expect(popupManager.usePopupManager).not.toHaveBeenCalled();
  });

  it('dismisses the card and remembers the choice', () => {
    render(<CommunityPopup />);
    act(() => {
      vi.advanceTimersByTime(45_000);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(localStorage.getItem('qyvora_community_dismissed')).toBe('1');
  });

  it('remembers a join action and hides the card', () => {
    render(<CommunityPopup />);
    act(() => {
      vi.advanceTimersByTime(45_000);
    });

    fireEvent.click(screen.getByRole('link', { name: 'Join now' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(localStorage.getItem('qyvora_community_joined')).toBe('1');
  });

  it('does not render for signed-in users', () => {
    auth.useAuth.mockReturnValue({ user: { id: 'student-1' } });
    render(<CommunityPopup />);

    act(() => {
      vi.advanceTimersByTime(45_000);
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(popupManager.usePopupManager).not.toHaveBeenCalled();
  });
});
