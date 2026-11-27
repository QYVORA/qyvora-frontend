import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { AuditLogEntry } from '../../../types/admin.types';
import { LocationProbe, renderAdminTab } from './renderAdminTab';
import AuditLogTab from '../AuditLogTab';

const request = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: request }));

const makeEntry = (overrides: Partial<AuditLogEntry> = {}): AuditLogEntry => ({
  id: 'audit-1',
  admin: { id: 'admin-1', name: 'Root Admin', email: 'root@example.com' },
  action: 'user_blocked',
  targetType: 'user',
  targetId: 'user-12345678901234567890',
  metadata: {},
  ipAddress: '10.0.0.8',
  correlationId: 'req-123',
  createdAt: '2026-11-20T10:00:00.000Z',
  ...overrides,
});

const renderAuditLog = () => renderAdminTab(<><AuditLogTab /><LocationProbe /></>);

describe('AuditLogTab', () => {
  beforeEach(() => {
    request.get.mockReset().mockResolvedValue({
      data: { items: [], total: 0, pages: 1, page: 1, availableActions: [] },
    });
  });

  it('requests the first page and renders the empty state safely', async () => {
    renderAuditLog();

    await waitFor(() => expect(request.get).toHaveBeenCalledWith('/admin/audit-log?limit=30&page=1'));
    expect(await screen.findByText('No audit log entries')).toBeTruthy();
    expect(screen.getByText('0 entries')).toBeTruthy();
  });

  it('surfaces a load failure without inventing entries', async () => {
    request.get.mockRejectedValueOnce(new Error('offline'));

    renderAuditLog();

    expect(await screen.findByText('Audit log could not be loaded.')).toBeTruthy();
    expect(screen.getByText('Audit log unavailable')).toBeTruthy();
    expect(screen.queryByText('No audit log entries')).toBeNull();
  });

  it('sends action, date, and correlation filters as query parameters', async () => {
    request.get.mockResolvedValue({
      data: {
        items: [makeEntry()],
        total: 1,
        pages: 1,
        page: 1,
        availableActions: ['user_blocked', 'role_changed'],
      },
    });

    renderAuditLog();
    expect((await screen.findAllByText('user blocked')).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByDisplayValue('All Actions'), { target: { value: 'role_changed' } });
    await waitFor(() => expect(screen.getByLabelText('From date')).toBeTruthy());
    fireEvent.change(screen.getByLabelText('From date'), { target: { value: '2026-11-01' } });
    fireEvent.change(screen.getByLabelText('To date'), { target: { value: '2026-11-30' } });
    fireEvent.change(screen.getByLabelText('Correlation ID'), { target: { value: ' req-123 ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

    await waitFor(() =>
      expect(request.get).toHaveBeenCalledWith(
        '/admin/audit-log?limit=30&page=1&action=role_changed&dateFrom=2026-11-01&dateTo=2026-11-30&correlationId=req-123',
      ),
    );
  });

  it('fetches the requested page and displays pagination status', async () => {
    request.get.mockImplementation(async (url: string) => {
      const page = Number(new URLSearchParams(url.split('?')[1]).get('page') ?? '1');
      return {
        data: {
          items: [makeEntry({ id: `audit-${page}`, action: `page_${page}_action` })],
          total: 90,
          pages: 3,
          page,
          availableActions: [],
        },
      };
    });

    renderAuditLog();
    expect(await screen.findByText('Page 1 of 3')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

    await waitFor(() => expect(request.get).toHaveBeenCalledWith('/admin/audit-log?limit=30&page=2'));
    expect(await screen.findByText('Page 2 of 3')).toBeTruthy();
    expect(screen.getByText('page 2 action')).toBeTruthy();
  });

  it('pivots a correlation ID to the security tab', async () => {
    request.get.mockResolvedValue({ data: { items: [makeEntry()], total: 1, pages: 1, page: 1 } });

    renderAuditLog();
    const pivot = await screen.findByRole('button', { name: 'View related security events' });

    fireEvent.click(pivot);

    expect(screen.getByTestId('location')).toHaveTextContent('/?tab=security&requestId=req-123');
  });
});
