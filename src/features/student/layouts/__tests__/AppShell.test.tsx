import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AppShell from '../AppShell';

const push = vi.hoisted(() => ({
  requestPermission: vi.fn(),
  get: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/core/services/request', () => ({
  default: { get: push.get, post: push.post },
}));

vi.mock('@/features/student/components/layout/StudentDesktopTopbar', () => ({
  default: () => <div>Student topbar</div>,
}));
vi.mock('@/features/student/components/layout/StudentSidebar', () => ({
  default: () => <div>Student sidebar</div>,
}));
vi.mock('@/features/student/profile/components/UsernameChangeModal', () => ({
  default: () => null,
}));
vi.mock('@/shared/components/ConsentBanner', () => ({ default: () => <div>Consent</div> }));
vi.mock('@/shared/components/layout/PwaStatus', () => ({ default: () => <div>PWA status</div> }));
vi.mock('@/shared/components/learning/TerminalWrapper', () => ({ TerminalWrapper: () => null }));
vi.mock('@/features/student/components/simulations', () => ({
  SimulationProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock('@/features/student/components/tools/NetworkBuilder', () => ({ default: () => null }));
vi.mock('@/features/student/utils/savedLabs', () => ({ recordRecentLearningPath: vi.fn() }));

function renderShell() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          element={
            <AppShell
              featureNotice="New feature is planned"
              featureNoticeDismissLabel="Dismiss feature notice"
            />
          }
        >
          <Route index element={<div>Dashboard content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('AppShell feature notice', () => {
  it('renders feature messages in an inline top strip inside the document flow', () => {
    const { container } = renderShell();
    const strip = screen.getByRole('status');

    expect(strip).toHaveTextContent('New feature is planned');
    expect(strip).toHaveAttribute('data-message-type', 'coming-soon');
    expect(strip.closest('#main-content')).toBeInTheDocument();
    expect(strip.className).not.toMatch(/\b(?:fixed|absolute|z-\w+|shadow|backdrop-blur)\b/);
    expect(container.querySelector('.fixed')).toBeNull();
  });

  it('dismisses the feature strip without registering a popup', () => {
    renderShell();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss feature notice' }));

    expect(screen.queryByText('New feature is planned')).not.toBeInTheDocument();
  });
});

describe('AppShell push behavior', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'Notification', {
      configurable: true,
      writable: true,
      value: { permission: 'default', requestPermission: push.requestPermission },
    });
    Object.defineProperty(window, 'PushManager', {
      configurable: true,
      writable: true,
      value: class {},
    });
    push.requestPermission.mockClear();
    push.get.mockClear();
    push.post.mockClear();
  });

  afterEach(() => {
    Reflect.deleteProperty(window, 'Notification');
    Reflect.deleteProperty(window, 'PushManager');
  });

  it('does not request push permission, fetch VAPID or subscribe on mount', async () => {
    renderShell();
    await import('@/core/services/pwa');

    expect(push.requestPermission).not.toHaveBeenCalled();
    expect(push.get).not.toHaveBeenCalledWith('/push/vapid-public-key');
    expect(push.post).not.toHaveBeenCalledWith('/push/subscribe', expect.anything());
  });
});
