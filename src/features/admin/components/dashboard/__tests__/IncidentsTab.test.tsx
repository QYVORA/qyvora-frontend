import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { IncidentItem } from '../../../types/admin.types';
import { LocationProbe, renderAdminTab } from './renderAdminTab';
import IncidentsTab from '../IncidentsTab';

const request = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn() }));
const toast = vi.hoisted(() => ({ addToast: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: request }));
vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => toast }));

const makeIncident = (overrides: Partial<IncidentItem> = {}): IncidentItem => ({
  id: 'inc-1',
  title: 'Auth outage',
  description: 'Login failures in the primary region',
  status: 'open',
  severity: 'high',
  isPublic: false,
  correlationId: 'req#9',
  createdBy: { id: 'admin-1', name: 'Root Admin', email: 'root@example.com' },
  resolvedBy: null,
  resolvedAt: null,
  createdAt: '2026-11-20T10:00:00.000Z',
  updatedAt: '2026-11-20T10:00:00.000Z',
  ...overrides,
});

const renderIncidents = () => renderAdminTab(<><IncidentsTab /><LocationProbe /></>);

describe('IncidentsTab', () => {
  beforeEach(() => {
    toast.addToast.mockReset();
    request.get.mockReset().mockResolvedValue({ data: { items: [], pages: 1, page: 1 } });
    request.post.mockReset().mockResolvedValue({ data: { audited: true } });
    request.patch.mockReset().mockResolvedValue({ data: { audited: true } });
  });

  it('requests the first page and renders the empty state', async () => {
    renderIncidents();

    await waitFor(() => expect(request.get).toHaveBeenCalledWith('/admin/incidents?limit=20&page=1'));
    expect(await screen.findByText('No incidents recorded.')).toBeTruthy();
  });

  it('surfaces a load failure', async () => {
    request.get.mockRejectedValueOnce(new Error('offline'));

    renderIncidents();

    expect(await screen.findByText('Incidents could not be loaded.')).toBeTruthy();
    expect(screen.getByText('Incident tracker unavailable')).toBeTruthy();
    expect(screen.queryByText('No incidents recorded.')).toBeNull();
  });

  it('creates an incident through the validating request client', async () => {
    const user = userEvent.setup();
    renderIncidents();
    await screen.findByText('No incidents recorded.');

    await user.click(screen.getByRole('button', { name: /New incident/i }));
    await user.type(screen.getByLabelText('Title'), 'Auth outage');
    await user.type(screen.getByLabelText('Description'), 'Login failures in the primary region');
    await user.selectOptions(screen.getByLabelText('Severity'), 'high');
    await user.type(screen.getByLabelText(/Correlation ID/), ' req-9 ');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Create incident' }));

    await waitFor(() =>
      expect(request.post).toHaveBeenCalledWith('/admin/incidents', {
        title: 'Auth outage',
        description: 'Login failures in the primary region',
        severity: 'high',
        isPublic: true,
        correlationId: 'req-9',
      }),
    );
    expect(toast.addToast).toHaveBeenCalledWith('Incident created', 'success');
  });

  it('warns when incident creation was not audited', async () => {
    const user = userEvent.setup();
    request.post.mockResolvedValueOnce({ data: { audited: false } });
    renderIncidents();
    await screen.findByText('No incidents recorded.');

    await user.click(screen.getByRole('button', { name: /New incident/i }));
    await user.type(screen.getByLabelText('Title'), 'Audit gap');
    await user.click(screen.getByRole('button', { name: 'Create incident' }));

    await waitFor(() =>
      expect(toast.addToast).toHaveBeenCalledWith(
        'Action applied, but its audit entry could not be written. Please verify and retry.',
        'warning',
      ),
    );
  });

  it('toggles visibility and applies status transitions', async () => {
    const user = userEvent.setup();
    request.get.mockResolvedValue({ data: { items: [makeIncident()], pages: 1, page: 1 } });
    renderIncidents();
    await screen.findByText('Auth outage');

    await user.click(screen.getByRole('button', { name: 'Publish' }));
    await waitFor(() =>
      expect(request.patch).toHaveBeenCalledWith('/admin/incidents/inc-1/status', {
        status: 'open',
        isPublic: true,
      }),
    );
    expect(toast.addToast).toHaveBeenCalledWith('Incident published', 'success');

    await user.click(screen.getByRole('button', { name: 'Monitor' }));
    await waitFor(() =>
      expect(request.patch).toHaveBeenCalledWith('/admin/incidents/inc-1/status', { status: 'monitoring' }),
    );
    expect(toast.addToast).toHaveBeenCalledWith('Incident status updated', 'success');
  });

  it('surfaces a server error from a status mutation', async () => {
    const user = userEvent.setup();
    request.get.mockResolvedValue({ data: { items: [makeIncident()], pages: 1, page: 1 } });
    request.patch.mockRejectedValueOnce({ response: { data: { error: 'Conflict' } } });
    renderIncidents();
    await screen.findByText('Auth outage');

    await user.click(screen.getByRole('button', { name: 'Resolve' }));

    await waitFor(() => expect(toast.addToast).toHaveBeenCalledWith('Conflict', 'error'));
  });

  it('pivots an incident correlation ID to the security tab', async () => {
    const user = userEvent.setup();
    request.get.mockResolvedValue({ data: { items: [makeIncident()], pages: 1, page: 1 } });
    renderIncidents();

    await user.click(await screen.findByRole('button', { name: 'View related security events' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/?tab=security&requestId=req%239');
  });
});
