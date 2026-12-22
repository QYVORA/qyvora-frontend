import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AvatarMenu from '../AvatarMenu';

const auth = vi.hoisted(() => ({
  user: { username: 'operator', email: 'operator@example.com', cp: 420, rank: 'Operator' },
  logout: vi.fn(),
}));

vi.mock('@/core/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn(), clearToasts: vi.fn() }),
}));
vi.mock('@/shared/hooks/useFullscreen', () => ({
  useFullscreen: () => ({ isFullscreen: false, toggleFullscreen: vi.fn() }),
}));
const themeState = vi.hoisted(() => ({ setMode: vi.fn(), toggleTheme: vi.fn() }));
vi.mock('@/core/contexts/ThemeContext', () => ({
  LIGHT_THEME_ENABLED: true,
  useThemeContext: () => ({ theme: 'dark', mode: 'dark', setMode: themeState.setMode, toggleTheme: themeState.toggleTheme }),
}));
const requestMock = vi.hoisted(() => ({ put: vi.fn() }));
vi.mock('@/core/services/request', () => ({
  default: { put: requestMock.put },
}));

const rect = (x: number, y: number, right: number, bottom: number): DOMRect =>
  ({ x, y, right, bottom, left: x, top: y, width: right - x, height: bottom - y }) as DOMRect;

const renderMenu = () =>
  render(
    <MemoryRouter>
      <header>
        <AvatarMenu />
      </header>
    </MemoryRouter>,
  );

describe('AvatarMenu', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    themeState.setMode.mockReset();
    requestMock.put.mockReset().mockResolvedValue({ data: {} });
  });

  it('renders the account avatar with an accent border', () => {
    renderMenu();

    const avatar = screen.getByRole('img', { name: 'Avatar for operator' });
    expect(avatar).toHaveClass('border', 'border-accent');
  });

  it('persists the light-mode quick toggle to preferences', async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(screen.getByRole('button', { name: /Account menu/i }));

    await user.click(await screen.findByRole('menuitem', { name: /Light mode/i }));

    expect(themeState.setMode).toHaveBeenCalledWith('light');
    await waitFor(() =>
      expect(requestMock.put).toHaveBeenCalledWith('/profile/preferences', {
        display: { theme: 'light' },
      }),
    );
  });

  it('floats the menu below the trigger and repositions when the viewport changes', async () => {
    let triggerRect = rect(940, 16, 1000, 64);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this.getAttribute('aria-label') === 'Account menu') return triggerRect;
      return rect(0, 0, 0, 0);
    });

    const user = userEvent.setup();
    renderMenu();
    await user.click(screen.getByRole('button', { name: /Account menu/i }));

    const menu = await screen.findByRole('menu');
    expect(menu.closest('header')).toBeNull();
    expect(menu).toHaveClass('fixed');
    expect(menu).toHaveStyle({ top: '72px', left: '760px' });

    triggerRect = rect(60, 16, 120, 64);
    fireEvent(document, new Event('fullscreenchange'));
    expect(menu).toHaveStyle({ top: '72px', left: '8px' });
  });

  it('clamps the menu inside the viewport on narrow screens', async () => {
    const originalWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 375 });
    try {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        if (this.getAttribute('aria-label') === 'Account menu') return rect(340, 16, 364, 64);
        return rect(0, 0, 0, 0);
      });

      const user = userEvent.setup();
      renderMenu();
      await user.click(screen.getByRole('button', { name: /Account menu/i }));

      const menu = await screen.findByRole('menu');
      expect(menu).toHaveStyle({ left: '124px' });
      expect(parseFloat(menu.style.left) + 240).toBeLessThanOrEqual(375);
    } finally {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalWidth });
    }
  });
});
