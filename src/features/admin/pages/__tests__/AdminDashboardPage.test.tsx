import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import {
  adminOverviewSchema,
  adminSecurityEventsSchema,
  adminSecuritySummarySchema,
} from '@/core/services/responseSchemas';
import ADMIN_PATH from '@/shared/utils/adminPath';
import type { AdminUser } from '@/features/admin/types/admin.types';
import AdminDashboardPage from '../AdminDashboardPage';

const request = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }));
const toast = vi.hoisted(() => ({ addToast: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: request }));
vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => toast }));
vi.mock('@/shared/components/SEO', () => ({ default: () => null }));
vi.mock('@/shared/components/PageLoader', () => ({ usePageDataReady: vi.fn() }));
vi.mock('@/shared/components/ui/Dialog', () => ({ ConfirmDialog: () => null }));

type StubUsersTabProps = {
  patchUser: (id: string, payload: Record<string, unknown>, msg: string) => Promise<void>;
  handleUserBlockToggle: (target: AdminUser) => Promise<void>;
  handleDeleteUser: (target: AdminUser) => Promise<void>;
};

vi.mock('@/features/admin/components/dashboard/UsersTab', () => ({
  default: ({ patchUser, handleUserBlockToggle, handleDeleteUser }: StubUsersTabProps) => (
    <div>
      <span>Users tab</span>
      <button onClick={() => void patchUser('u1', { role: 'admin' }, 'patched')}>Patch role</button>
      <button onClick={() => void handleUserBlockToggle({
        id: 'u1',
        name: 'Alice',
        hackerHandle: 'alice',
        email: 'alice@example.com',
        role: 'student',
        cpPoints: 0,
        bootcampAccessRevoked: false,
        blockedUntil: null,
      })}>Toggle block</button>
      <button onClick={() => void handleDeleteUser({
        id: 'u1',
        name: 'Alice',
        hackerHandle: 'alice',
        email: 'alice@example.com',
        role: 'student',
        cpPoints: 0,
        bootcampAccessRevoked: false,
        blockedUntil: null,
      })}>Request delete</button>
    </div>
  ),
}));

vi.mock('@/features/admin/components/dashboard/BootcampAccessPanel', () => ({ default: () => <div>Bootcamps tab</div> }));
vi.mock('@/features/admin/components/cp-analytics/CpAnalytics', () => ({ default: () => <div>Points tab</div> }));
vi.mock('@/features/admin/components/dashboard/InstructorTab', () => ({ default: () => <div>Instructor tab</div> }));
vi.mock('@/features/admin/components/dashboard/ZeroDayMarketTab', () => ({ default: () => <div>Market tab</div> }));
vi.mock('@/features/admin/components/dashboard/InboxTab', () => ({ default: () => <div>Inbox tab</div> }));
vi.mock('@/features/admin/components/dashboard/BroadcastTab', () => ({ default: () => <div>Broadcast tab</div> }));
vi.mock('@/features/admin/components/dashboard/AuditLogTab', () => ({ default: () => <div>Audit tab</div> }));
vi.mock('@/features/admin/components/dashboard/IncidentsTab', () => ({ default: () => <div>Incidents tab</div> }));
vi.mock('@/features/admin/components/dashboard/QoseTab', () => ({ default: () => <div>QOSE tab</div> }));
vi.mock('@/features/admin/pages/certificates/TemplatesPage', () => ({ default: () => <div>Certificates tab</div> }));

const user: AdminUser = {
  id: 'u1',
  name: 'Alice Operator',
  hackerHandle: 'alice',
  email: 'alice@example.com',
  role: 'student',
  cpPoints: 50,
  bootcampAccessRevoked: false,
  blockedUntil: null,
  recoveryToken: '',
  recoveryTokenAcknowledgedAt: null,
  lastLoginAt: null,
  lastLoginIp: '',
};

const renderPage = (tab = 'overview') =>
  render(
    <MemoryRouter initialEntries={[`${ADMIN_PATH}/dashboard?tab=${tab}`]}>
      <AdminDashboardPage />
    </MemoryRouter>,
  );

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    toast.addToast.mockReset();
    request.patch.mockReset().mockResolvedValue({ data: { audited: true } });
    request.delete.mockReset().mockResolvedValue({ data: {} });
    request.post.mockReset().mockResolvedValue({ data: {} });
    const responses: Record<string, unknown> = {
      '/admin/overview': adminOverviewSchema.parse({}),
      '/admin/users': [user],
      '/admin/cp-products': { items: [] },
      '/admin/security/summary': adminSecuritySummarySchema.parse({}),
      '/admin/security/events?limit=50': adminSecurityEventsSchema.parse({}),
    };
    request.get.mockReset().mockImplementation(async (url: string) => ({ data: responses[url] ?? {} }));
  });

  it('loads every dashboard section through the validating request client', async () => {
    renderPage();

    expect(await screen.findByText('Overview')).toBeTruthy();
    expect(request.get).toHaveBeenCalledWith('/admin/overview');
    expect(request.get).toHaveBeenCalledWith('/admin/users');
    expect(request.get).toHaveBeenCalledWith('/admin/cp-products');
    expect(request.get).toHaveBeenCalledWith('/admin/security/summary');
    expect(request.get).toHaveBeenCalledWith('/admin/security/events?limit=50');
    expect(await screen.findByText('No role data is available.')).toBeTruthy();
    expect(screen.getByText('No recent signups')).toBeTruthy();
  });

  it('renders a sync error when all section requests fail', async () => {
    request.get.mockRejectedValue(new Error('offline'));

    renderPage();

    expect(await screen.findByText('Overview data could not be loaded.')).toBeTruthy();
    expect(screen.getByText('Failed to sync. Some data may be stale.')).toBeTruthy();
  });

  it('renders the tab selected in the URL', async () => {
    renderPage('certificates');

    expect(await screen.findByText('Certificates tab')).toBeTruthy();
  });

  it('patches a user and refreshes all sections', async () => {
    const clicker = userEvent.setup();
    renderPage('users');
    await screen.findByText('Users tab');

    await clicker.click(screen.getByRole('button', { name: 'Patch role' }));

    await waitFor(() => expect(request.patch).toHaveBeenCalledWith('/admin/users/u1', { role: 'admin' }));
    expect(toast.addToast).toHaveBeenCalledWith('patched', 'success');
    await waitFor(() => expect(request.get).toHaveBeenCalledTimes(10));
  });

  it('reports a user block and an unaudited block result', async () => {
    const clicker = userEvent.setup();
    renderPage('users');
    await screen.findByText('Users tab');

    await clicker.click(screen.getByRole('button', { name: 'Toggle block' }));

    await waitFor(() =>
      expect(request.patch).toHaveBeenCalledWith('/admin/users/u1/block', { blocked: true }),
    );
    expect(toast.addToast).toHaveBeenCalledWith('User blocked', 'success');

    request.patch.mockResolvedValueOnce({ data: { audited: false } });
    await clicker.click(screen.getByRole('button', { name: 'Toggle block' }));
    await waitFor(() =>
      expect(toast.addToast).toHaveBeenCalledWith(
        'Action applied, but its audit entry could not be written. Please verify and retry.',
        'warning',
      ),
    );
  });
});
