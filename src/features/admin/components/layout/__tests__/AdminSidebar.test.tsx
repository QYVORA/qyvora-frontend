import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ADMIN_PATH from '@/shared/utils/adminPath';
import { LocationProbe, renderAdminTab } from '@/features/admin/components/dashboard/__tests__/renderAdminTab';
import AdminSidebar from '../AdminSidebar';

const auth = vi.hoisted(() => ({
  user: { username: 'admin', email: 'admin@example.com' },
  logout: vi.fn(),
}));
const toast = vi.hoisted(() => ({ addToast: vi.fn(), clearToasts: vi.fn() }));

vi.mock('@/core/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => toast }));

const renderSidebar = (collapsed = false, onToggleCollapse = vi.fn()) => {
  renderAdminTab(
    <><AdminSidebar collapsed={collapsed} onToggleCollapse={onToggleCollapse} /><LocationProbe /></>,
    [`${ADMIN_PATH}/dashboard?tab=users`],
  );
  return { onToggleCollapse };
};

describe('AdminSidebar', () => {
  beforeEach(() => {
    auth.logout.mockReset().mockResolvedValue(undefined);
    toast.addToast.mockReset();
    toast.clearToasts.mockReset();
  });

  it('marks the URL tab active and exposes section links', () => {
    renderSidebar();

    const nav = screen.getByRole('navigation', { name: 'Admin' });
    const users = within(nav).getByRole('link', { name: 'Users' });
    expect(users).toHaveAttribute('href', `${ADMIN_PATH}/dashboard?tab=users`);
    expect(users.className).toContain('text-accent');
    expect(within(nav).getByRole('link', { name: 'Incidents' })).toHaveAttribute(
      'href',
      `${ADMIN_PATH}/dashboard?tab=incidents`,
    );
  });

  it('reports collapse state through the callback and ARIA', () => {
    const { onToggleCollapse } = renderSidebar();

    const toggle = screen.getByRole('button', { name: 'Collapse sidebar' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    toggle.click();
    expect(onToggleCollapse).toHaveBeenCalledTimes(1);
  });

  it('renders the collapsed rail with an expand control', () => {
    renderSidebar(true);

    const aside = document.querySelector('aside');
    expect(aside?.className).toContain('w-[76px]');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Collapse sidebar')).toBeNull();
  });

  it('logs out, clears toasts, and returns to the admin root', async () => {
    const clicker = userEvent.setup();
    renderSidebar();

    await clicker.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(auth.logout).toHaveBeenCalledTimes(1));
    expect(toast.clearToasts).toHaveBeenCalledTimes(1);
    expect(toast.addToast).toHaveBeenCalledWith('Signed out successfully.', 'info');
    expect(screen.getByTestId('location')).toHaveTextContent(ADMIN_PATH);
  });
});
