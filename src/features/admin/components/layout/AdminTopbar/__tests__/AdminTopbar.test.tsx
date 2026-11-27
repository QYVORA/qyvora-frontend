import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ADMIN_PATH from '@/shared/utils/adminPath';
import { LocationProbe, renderAdminTab } from '@/features/admin/components/dashboard/__tests__/renderAdminTab';
import AdminTopbar from '../AdminTopbar';

const request = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
const auth = vi.hoisted(() => ({
  user: { username: 'admin', email: 'admin@example.com' },
  logout: vi.fn(),
}));
const toast = vi.hoisted(() => ({ addToast: vi.fn(), clearToasts: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: request }));
vi.mock('@/core/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => toast }));

type NotificationsDropdownProps = {
  open: boolean;
  unreadCount: number;
  markAllNotificationsRead: () => void;
};

vi.mock('@/features/admin/components/layout/AdminTopbar/NotificationsDropdown', () => ({
  default: ({ open, unreadCount, markAllNotificationsRead }: NotificationsDropdownProps) =>
    open ? (
      <div data-testid="notifications-dropdown">
        <span>{`${unreadCount} unread`}</span>
        <button type="button" onClick={markAllNotificationsRead}>Mark all read</button>
      </div>
    ) : null,
}));

type MobileMenuProps = { open: boolean; title: string; footer: ReactNode };

vi.mock('@/shared/components/layout/MobileMenu', () => ({
  default: ({ open, title, footer }: MobileMenuProps) =>
    open ? (
      <div data-testid="mobile-menu">
        <span>{title}</span>
        {footer}
      </div>
    ) : null,
}));

vi.mock('@/features/admin/components/layout/AdminTopbar/MobileNotificationsSheet', () => ({ default: () => null }));

const renderTopbar = () =>
  renderAdminTab(<><AdminTopbar /><LocationProbe /></>, [`${ADMIN_PATH}/dashboard`]);

describe('AdminTopbar', () => {
  beforeEach(() => {
    request.get.mockReset().mockResolvedValue({ data: [] });
    request.post.mockReset().mockResolvedValue({ data: {} });
    auth.logout.mockReset().mockResolvedValue(undefined);
    toast.addToast.mockReset();
    toast.clearToasts.mockReset();
  });

  it('loads unread notifications and marks them read through the request client', async () => {
    const clicker = userEvent.setup();
    request.get.mockResolvedValue({
      data: [
        { id: 'n1', title: 'Alert', message: 'Investigate', read: false, createdAt: '2026-11-20T10:00:00.000Z' },
        { id: 'n2', title: 'Notice', message: 'Done', read: true, createdAt: '2026-11-19T10:00:00.000Z' },
      ],
    });

    renderTopbar();

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#main-content');
    const notifications = await screen.findByRole('button', { name: 'Notifications (1 unread)' });

    await clicker.click(notifications);
    expect(screen.getByTestId('notifications-dropdown')).toBeTruthy();

    await clicker.click(screen.getByRole('button', { name: 'Mark all read' }));

    await waitFor(() => expect(request.post).toHaveBeenCalledWith('/notifications/read-all', {}));
    expect(toast.addToast).toHaveBeenCalledWith('Marked as read', 'success');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Notifications' })).toBeTruthy());
  });

  it('fails safe to no notifications when the snapshot request fails', async () => {
    request.get.mockRejectedValueOnce(new Error('offline'));

    renderTopbar();

    await waitFor(() => expect(request.get).toHaveBeenCalledWith('/notifications'));
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeTruthy();
    expect(screen.queryByTestId('notifications-dropdown')).toBeNull();
  });

  it('opens the mobile admin menu', async () => {
    const clicker = userEvent.setup();
    renderTopbar();

    await clicker.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(screen.getByTestId('mobile-menu')).toHaveTextContent('Admin menu');
  });

  it('logs out from the topbar and returns to the admin root', async () => {
    const clicker = userEvent.setup();
    renderTopbar();

    await clicker.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(auth.logout).toHaveBeenCalledTimes(1));
    expect(toast.clearToasts).toHaveBeenCalledTimes(1);
    expect(toast.addToast).toHaveBeenCalledWith('Signed out successfully.', 'info');
    expect(screen.getByTestId('location')).toHaveTextContent(ADMIN_PATH);
  });
});
