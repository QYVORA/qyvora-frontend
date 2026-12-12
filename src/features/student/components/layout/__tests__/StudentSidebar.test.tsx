import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import StudentSidebar from '../StudentSidebar';

const auth = vi.hoisted(() => ({
  user: { username: 'operator', email: 'operator@example.com', cp: 420, rank: 'Operator' },
  logout: vi.fn(),
}));

const api = vi.hoisted(() => ({
  get: vi.fn().mockResolvedValue({ data: [] }),
}));

vi.mock('@/core/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn(), clearToasts: vi.fn() }),
}));
vi.mock('@/core/hooks/useScrollLock', () => ({ useScrollLock: vi.fn() }));
vi.mock('@/core/services/request', () => ({ default: api }));
vi.mock('@/features/student/overview/hooks/useStudentOverview', () => ({
  default: () => ({ data: { xpSummary: { streakDays: 12, progression: { rank: 'Operator' } } } }),
}));

const renderSidebar = (path: string, onClose: () => void = vi.fn()) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <StudentSidebar isMobileOpen onMobileClose={onClose} />
    </MemoryRouter>,
  );
  return { onClose };
};

describe('StudentSidebar navigation', () => {
  it('uses the same group labels and children as the desktop topbar', async () => {
    const user = userEvent.setup();
    renderSidebar('/dashboard');

    expect(screen.getByRole('link', { name: 'Labs' })).toHaveAttribute('href', '/dashboard/labs');
    expect(screen.getByRole('link', { name: 'Certificates' })).toHaveAttribute('href', '/dashboard/certificates');
    expect(screen.queryByRole('button', { name: /^Learn$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Compete$/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Practice' }));
    const practice = within(document.getElementById('mobile-nav-practice') as HTMLElement);
    expect(practice.getByRole('link', { name: 'Bootcamp' })).toHaveAttribute('href', '/dashboard/bootcamps');
    expect(practice.getByRole('link', { name: 'Competitive' })).toHaveAttribute('href', '/dashboard/competitive');

    await user.click(screen.getByRole('button', { name: 'Develop' }));
    const develop = within(document.getElementById('mobile-nav-develop') as HTMLElement);
    expect(develop.getByRole('link', { name: 'Network' })).toHaveAttribute('href', '/dashboard/networks');
    expect(develop.getByRole('link', { name: 'Terminal' })).toHaveAttribute('href', '/dashboard/tools/terminal');
  });

  it('exposes the CP group with four destinations and no duplicate Marketplace under Account', async () => {
    const user = userEvent.setup();
    renderSidebar('/dashboard');

    const cp = screen.getByRole('button', { name: /^CP$/i });
    expect(cp).toHaveAttribute('aria-expanded', 'false');

    await user.click(cp);

    const cpGroup = within(document.getElementById('mobile-nav-cp') as HTMLElement);
    expect(cpGroup.getByRole('link', { name: 'Earn' })).toHaveAttribute('href', '/dashboard/earn');
    expect(cpGroup.getByRole('link', { name: 'Shop' })).toHaveAttribute('href', '/dashboard/shop');
    expect(cpGroup.getByRole('link', { name: 'Wallet' })).toHaveAttribute('href', '/dashboard/wallet');
    expect(cpGroup.getByRole('link', { name: 'Marketplace' })).toHaveAttribute('href', '/dashboard/marketplace');

    await user.click(screen.getByRole('button', { name: 'Account' }));

    const accountGroup = within(document.getElementById('mobile-nav-account') as HTMLElement);
    expect(accountGroup.queryByRole('link', { name: 'Marketplace' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Marketplace' })).toHaveLength(1);
  });

  it('auto-expands CP and marks a nested child active', async () => {
    renderSidebar('/dashboard/marketplace/item/42');

    expect(screen.getByRole('button', { name: /^CP$/i })).toHaveAttribute('aria-expanded', 'true');
    const marketplace = screen.getByRole('link', { name: 'Marketplace' });
    expect(marketplace).toHaveAttribute('href', '/dashboard/marketplace');
    expect(marketplace).toHaveAttribute('aria-current', 'page');
    await waitFor(() => expect(api.get).toHaveBeenCalled());
  });

  it('closes the sidebar when a CP destination is selected', async () => {
    const user = userEvent.setup();
    const { onClose } = renderSidebar('/dashboard');

    await user.click(screen.getByRole('button', { name: /^CP$/i }));
    await user.click(screen.getByRole('link', { name: 'Earn' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
