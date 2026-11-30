import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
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
vi.mock('@/features/student/hooks/useStudentOverview', () => ({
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

describe('StudentSidebar CP navigation', () => {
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

  it('auto-expands CP and marks a nested child active', () => {
    renderSidebar('/dashboard/marketplace/item/42');

    expect(screen.getByRole('button', { name: /^CP$/i })).toHaveAttribute('aria-expanded', 'true');
    const marketplace = screen.getByRole('link', { name: 'Marketplace' });
    expect(marketplace).toHaveAttribute('href', '/dashboard/marketplace');
    expect(marketplace).toHaveAttribute('aria-current', 'page');
  });

  it('closes the sidebar when a CP destination is selected', async () => {
    const user = userEvent.setup();
    const { onClose } = renderSidebar('/dashboard');

    await user.click(screen.getByRole('button', { name: /^CP$/i }));
    await user.click(screen.getByRole('link', { name: 'Earn' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
