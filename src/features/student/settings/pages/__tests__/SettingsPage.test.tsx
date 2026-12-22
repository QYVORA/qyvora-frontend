import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SettingsPage from '../SettingsPage';

const push = vi.hoisted(() => ({
  enabled: false,
  busy: false,
  enable: vi.fn(),
  disable: vi.fn(),
}));

const preferencesMock = vi.hoisted(() => ({
  loading: false,
  saving: false,
  preferences: {
    notifications: {
      email: true,
      push: false,
      sms: false,
      newBlogs: true,
      newNews: true,
      courseUpdates: true,
      marketplaceAlerts: true,
      competitiveEvents: true,
      systemUpdates: true,
      soundEnabled: true,
      desktopNotifications: true,
    },
    learning: {
      preferredDifficulty: 'intermediate',
      studyReminderTime: null,
      weeklyGoalHours: 10,
      showHints: true,
      autoPlayVideos: true,
      showCodeExamples: true,
    },
    display: {
      theme: 'dark',
      language: 'en',
      compactMode: false,
      showAnimations: true,
      fontSize: 'medium',
      codeFontSize: 14,
      codeFontFamily: 'Fira Code',
      codeLineNumbers: true,
      codeMinimap: false,
    },
  },
  updateNotification: vi.fn().mockResolvedValue(true),
  updateDisplay: vi.fn().mockResolvedValue(true),
}));

const routeParams = vi.hoisted(() => ({ section: 'notifications' }));

const toast = vi.hoisted(() => ({ addToast: vi.fn() }));
const api = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/core/hooks/usePWA', () => ({
  usePushNotifications: () => push,
}));
vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: toast.addToast }),
}));
vi.mock('@/core/services/request', () => ({
  default: { get: api.get },
}));
vi.mock('@/shared/hooks/usePreferences', () => ({
  usePreferences: () => ({
    preferences: preferencesMock.preferences,
    loading: preferencesMock.loading,
    saving: preferencesMock.saving,
    updatePreferences: vi.fn(),
    updateNotification: preferencesMock.updateNotification,
    updateLearning: vi.fn(),
    updateDisplay: preferencesMock.updateDisplay,
  }),
}));
vi.mock('@/shared/hooks/useCopyToClipboard', () => ({
  useCopyToClipboard: () => ({ copied: false, copy: vi.fn() }),
}));
const themeContext = vi.hoisted(() => ({ setMode: vi.fn() }));
vi.mock('@/core/contexts/ThemeContext', () => ({
  useThemeContext: () => ({ mode: 'dark', setMode: themeContext.setMode }),
  LIGHT_THEME_ENABLED: true,
}));
vi.mock('@/shared/components/PageLoader', () => ({
  usePageDataReady: vi.fn(),
}));
vi.mock('@/shared/components/SEO', () => ({ default: () => null }));
vi.mock('@/shared/components/ui/FadeIn', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock('@/shared/components/ui/PageHeader', () => ({ default: () => null }));
vi.mock('@/shared/components/layout/PageBody', () => ({
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/shared/components/layout/TwoColumn', () => ({
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/shared/components/ui/SectionHeader', () => ({ default: () => null }));
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useParams: () => ({ section: routeParams.section }) };
});

const renderPage = () => render(<MemoryRouter><SettingsPage /></MemoryRouter>);

const pushToggle = async () => {
  const toggle = await screen.findByRole('switch', { name: 'Push notifications' });
  await waitFor(() => expect(toggle).toBeInTheDocument());
  return toggle;
};

describe('SettingsPage push toggle', () => {
  beforeEach(() => {
    cleanup();
    push.enabled = false;
    push.busy = false;
    push.enable.mockReset().mockResolvedValue('enabled');
    push.disable.mockReset().mockResolvedValue(true);
    preferencesMock.updateNotification.mockReset().mockResolvedValue(true);
    toast.addToast.mockReset();
    api.get.mockReset().mockResolvedValue({ data: {} });
  });

  it('requests and subscribes only on explicit toggle-on', async () => {
    renderPage();
    const toggle = await pushToggle();

    fireEvent.click(toggle);

    await waitFor(() => expect(push.enable).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(preferencesMock.updateNotification).toHaveBeenCalledWith('push', true));
    expect(toast.addToast).toHaveBeenCalledWith('Push notifications enabled.', 'success');
  });

  it('keeps the toggle off and shows feedback when permission is denied', async () => {
    push.enable.mockResolvedValue('denied');
    renderPage();
    const toggle = await pushToggle();

    fireEvent.click(toggle);

    await waitFor(() => expect(push.enable).toHaveBeenCalledTimes(1));
    expect(preferencesMock.updateNotification).not.toHaveBeenCalled();
    expect(toast.addToast).toHaveBeenCalledWith(
      'Notification permission was denied. Push notifications remain off.',
      'error',
    );
  });

  it('unsubscribes before persisting the off preference', async () => {
    push.enabled = true;
    renderPage();
    const toggle = await pushToggle();

    fireEvent.click(toggle);

    await waitFor(() => expect(push.disable).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(preferencesMock.updateNotification).toHaveBeenCalledWith('push', false));
    expect(push.disable.mock.invocationCallOrder[0]).toBeLessThan(
      preferencesMock.updateNotification.mock.invocationCallOrder[0],
    );
    expect(toast.addToast).toHaveBeenCalledWith('Push notifications turned off.', 'success');
  });

  it('does not persist the off preference when unsubscribe fails', async () => {
    push.enabled = true;
    push.disable.mockResolvedValue(false);
    renderPage();
    const toggle = await pushToggle();

    fireEvent.click(toggle);

    await waitFor(() => expect(push.disable).toHaveBeenCalledTimes(1));
    expect(preferencesMock.updateNotification).not.toHaveBeenCalled();
    expect(toast.addToast).toHaveBeenCalledWith(
      'Could not turn off push notifications. Please try again.',
      'error',
    );
  });
});

describe('SettingsPage theme preference', () => {
  beforeEach(() => {
    cleanup();
    routeParams.section = 'appearance';
    preferencesMock.updateDisplay.mockReset().mockResolvedValue(true);
    themeContext.setMode.mockReset();
    toast.addToast.mockReset();
    api.get.mockReset().mockResolvedValue({ data: {} });
  });

  afterEach(() => {
    routeParams.section = 'notifications';
  });

  it('applies and persists a light theme choice', async () => {
    renderPage();

    const light = await screen.findByRole('button', { name: 'Light' });
    fireEvent.click(light);

    expect(themeContext.setMode).toHaveBeenCalledWith('light');
    await waitFor(() =>
      expect(preferencesMock.updateDisplay).toHaveBeenCalledWith('theme', 'light'),
    );
  });

  it('persists the system theme choice instead of dropping it', async () => {
    renderPage();

    const system = await screen.findByRole('button', { name: 'System' });
    fireEvent.click(system);

    expect(themeContext.setMode).toHaveBeenCalledWith('system');
    await waitFor(() =>
      expect(preferencesMock.updateDisplay).toHaveBeenCalledWith('theme', 'system'),
    );
  });
});
