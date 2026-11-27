import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { adminOverviewSchema } from '@/core/services/responseSchemas';
import type { ToastType } from '@/core/contexts/ToastContext';
import type { AdminUser } from '../../../types/admin.types';
import { renderAdminTab } from './renderAdminTab';
import UsersTab from '../UsersTab';

const makeUser = (overrides: Partial<AdminUser> = {}): AdminUser => ({
  id: 'u1',
  name: 'Alice Operator',
  hackerHandle: 'alice',
  email: 'alice@example.com',
  role: 'student',
  cpPoints: 1200,
  bootcampAccessRevoked: false,
  blockedUntil: null,
  recoveryToken: 'recovery-token-123',
  recoveryTokenAcknowledgedAt: null,
  lastLoginAt: null,
  lastLoginIp: '',
  ...overrides,
});

const renderUsers = (
  users: AdminUser[],
  options: {
    status?: 'loading' | 'loaded' | 'error';
    addToast?: (msg: string, type: ToastType) => void;
    patchUser?: (id: string, payload: Record<string, unknown>, msg: string) => Promise<void>;
    handleUserBlockToggle?: (target: AdminUser) => Promise<void>;
    handleDeleteUser?: (target: AdminUser) => Promise<void>;
  } = {},
) => {
  const addToast = options.addToast ?? vi.fn<(msg: string, type: ToastType) => void>();
  const patchUser = options.patchUser ?? vi.fn<(id: string, payload: Record<string, unknown>, msg: string) => Promise<void>>().mockResolvedValue(undefined);
  const handleUserBlockToggle = options.handleUserBlockToggle ?? vi.fn<(target: AdminUser) => Promise<void>>().mockResolvedValue(undefined);
  const handleDeleteUser = options.handleDeleteUser ?? vi.fn<(target: AdminUser) => Promise<void>>().mockResolvedValue(undefined);

  renderAdminTab(
    <UsersTab
      users={users}
      overview={adminOverviewSchema.parse({ users: { total: users.length, active24h: 1, byRole: {} } })}
      status={options.status ?? 'loaded'}
      onRetry={vi.fn()}
      addToast={addToast}
      patchUser={patchUser}
      handleUserBlockToggle={handleUserBlockToggle}
      handleDeleteUser={handleDeleteUser}
    />,
  );

  return { addToast, patchUser, handleUserBlockToggle, handleDeleteUser };
};

describe('UsersTab', () => {
  it('renders safe empty-table state when no users are returned', () => {
    renderUsers([]);

    expect(screen.getByText('No users found')).toBeTruthy();
    expect(screen.getByText('Total Users')).toBeTruthy();
    expect(screen.getAllByText('0').length).toBeGreaterThan(0);
  });

  it('renders a dedicated error state and hides the table', () => {
    renderUsers([makeUser()], { status: 'error' });

    expect(screen.getByText('Data currently unavailable')).toBeTruthy();
    expect(screen.getByText('User list could not be loaded.')).toBeTruthy();
    expect(screen.queryByText('No users found')).toBeNull();
  });

  it('invokes block, delete, and bootcamp access callbacks from row actions', async () => {
    const { patchUser, handleUserBlockToggle, handleDeleteUser } = renderUsers([makeUser()]);

    fireEvent.click(screen.getAllByText('Allowed')[0]);
    expect(patchUser).toHaveBeenCalledWith('u1', { bootcampAccessRevoked: true }, 'Access revoked');

    fireEvent.click(screen.getByText('Block'));
    expect(handleUserBlockToggle).toHaveBeenCalledWith(expect.objectContaining({ id: 'u1' }));

    fireEvent.click(screen.getByText('Delete User'));
    expect(handleDeleteUser).toHaveBeenCalledWith(expect.objectContaining({ id: 'u1' }));

    const restored = renderUsers([makeUser({ bootcampAccessRevoked: true })]);
    fireEvent.click(screen.getAllByText('Revoked')[0]);
    expect(restored.patchUser).toHaveBeenCalledWith('u1', { bootcampAccessRevoked: false }, 'Access restored');
  });

  it('copies an unmasked recovery token and reports success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const { addToast } = renderUsers([makeUser()]);

    fireEvent.click(screen.getAllByRole('button', { name: 'Copy recovery token' })[0]);

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('recovery-token-123'));
    expect(addToast).toHaveBeenCalledWith('Token copied to clipboard', 'success');
  });

  it('renders protected and blocked states without exposing a token', () => {
    renderUsers([
      makeUser({
        id: 'u2',
        email: 'blocked@example.com',
        blockedUntil: '2999-01-01T00:00:00.000Z',
        recoveryToken: '••••',
        recoveryTokenAcknowledgedAt: '2026-11-01T00:00:00.000Z',
      }),
    ]);

    expect(screen.getAllByText('Protected').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Blocked').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Copy recovery token' })).toBeNull();
  });
});
