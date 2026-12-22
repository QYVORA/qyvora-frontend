import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import PreferencesApplier from '../PreferencesApplier';

const auth = vi.hoisted(() => ({ user: { uid: 'user-1' } as { uid: string } | null }));
const themeState = vi.hoisted(() => ({ setMode: vi.fn() }));
const preferencesState = vi.hoisted(() => ({
  theme: 'dark' as string,
  loading: true,
}));

vi.mock('@/core/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/core/contexts/ThemeContext', () => ({
  useThemeContext: () => ({ setMode: themeState.setMode }),
}));
vi.mock('@/shared/hooks/usePreferences', () => ({
  usePreferences: () => ({
    preferences: {
      display: {
        theme: preferencesState.theme,
        fontSize: 'medium',
        showAnimations: true,
      },
    },
    loading: preferencesState.loading,
  }),
}));

describe('PreferencesApplier', () => {
  beforeEach(() => {
    themeState.setMode.mockReset();
    preferencesState.theme = 'dark';
    preferencesState.loading = true;
    auth.user = { uid: 'user-1' };
    document.documentElement.removeAttribute('data-font-size');
    document.documentElement.removeAttribute('data-animations');
  });

  it('applies the saved database theme once preferences finish loading', async () => {
    preferencesState.theme = 'light';
    render(<PreferencesApplier />);
    expect(themeState.setMode).not.toHaveBeenCalled();

    preferencesState.loading = false;
    render(<PreferencesApplier />);

    await waitFor(() => expect(themeState.setMode).toHaveBeenCalledWith('light'));
  });

  it('does not touch the theme while preferences are still loading', () => {
    preferencesState.theme = 'light';
    render(<PreferencesApplier />);

    expect(themeState.setMode).not.toHaveBeenCalled();
    expect(document.documentElement.getAttribute('data-font-size')).toBeNull();
  });

  it('applies nothing for signed-out visitors', () => {
    auth.user = null;
    preferencesState.loading = false;
    preferencesState.theme = 'light';
    render(<PreferencesApplier />);

    expect(themeState.setMode).not.toHaveBeenCalled();
  });

  it('ignores an unexpected stored theme value', async () => {
    preferencesState.theme = 'neon';
    preferencesState.loading = false;
    render(<PreferencesApplier />);

    await waitFor(() =>
      expect(document.documentElement.getAttribute('data-font-size')).toBe('medium'),
    );
    expect(themeState.setMode).not.toHaveBeenCalled();
  });
});
