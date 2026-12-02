import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ConsentBanner from '../ConsentBanner';
import { OPEN_COOKIE_PREFERENCES_EVENT } from '@/shared/utils/cookiePreferences';

const popupManager = vi.hoisted(() => ({ usePopupManager: vi.fn() }));

vi.mock('@/core/hooks/usePopupManager', () => ({
  usePopupManager: popupManager.usePopupManager,
}));

const renderBanner = () =>
  render(
    <MemoryRouter>
      <ConsentBanner />
    </MemoryRouter>,
  );

const storedPreferences = () => JSON.parse(localStorage.getItem('qyvora_cookie_preferences') ?? '{}');

describe('ConsentBanner', () => {
  beforeEach(() => {
    localStorage.clear();
    popupManager.usePopupManager.mockClear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('renders as a floating bottom-corner notice with optional toggles starting off', () => {
    renderBanner();

    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    const notice = screen.getByRole('status');
    expect(notice).toHaveAttribute('data-message-type', 'info');
    expect(notice.className).not.toMatch(/\b(?:fixed|absolute|z-\w+|shadow|backdrop-blur)\b/);

    const host = document.querySelector('[data-consent-floating="true"]');
    expect(host).toBeInTheDocument();
    expect(host?.className).toContain('fixed');
    expect(host?.className).toContain('z-consent');
    expect(host?.className).toContain('bottom-4');
    expect(host?.className).toContain('inset-x-3');
    expect(host?.className).toContain('md:left-6');
    expect(host?.className).toContain('md:bottom-6');
    expect(popupManager.usePopupManager).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Customize' }));
    expect(screen.getByRole('switch', { name: 'Functional' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('switch', { name: 'Analytics' })).toHaveAttribute('aria-checked', 'false');
  });

  it('accepts all choices and hides the notice', () => {
    renderBanner();
    act(() => {
      vi.advanceTimersByTime(1500);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(storedPreferences()).toMatchObject({
      strictly_necessary: true,
      functional: true,
      analytics: true,
    });
  });

  it('stores explicit false choices for the necessary-only action', () => {
    renderBanner();
    act(() => {
      vi.advanceTimersByTime(1500);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Necessary only' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(storedPreferences()).toMatchObject({
      strictly_necessary: true,
      functional: false,
      analytics: false,
    });
  });

  it('writes explicit false preferences when the notice is dismissed', () => {
    renderBanner();
    act(() => {
      vi.advanceTimersByTime(1500);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss consent notice' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(storedPreferences()).toMatchObject({
      strictly_necessary: true,
      functional: false,
      analytics: false,
    });
  });

  it('saves customized choices with labelled switches', () => {
    renderBanner();
    act(() => {
      vi.advanceTimersByTime(1500);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Customize' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Analytics' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save my choices' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(storedPreferences().analytics).toBe(true);
    expect(storedPreferences().functional).toBe(false);
  });

  it('reopens the inline choices from the cookie preferences event with stored values', () => {
    localStorage.setItem('qyvora_cookie_preferences', JSON.stringify({
      strictly_necessary: true,
      functional: false,
      analytics: true,
    }));
    renderBanner();

    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT));
    });

    expect(screen.getByRole('status')).toHaveAttribute('data-message-type', 'info');
    expect(screen.getByRole('switch', { name: 'Functional' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('switch', { name: 'Analytics' })).toHaveAttribute('aria-checked', 'true');
    expect(popupManager.usePopupManager).not.toHaveBeenCalled();
  });
});
