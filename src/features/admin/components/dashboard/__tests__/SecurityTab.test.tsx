import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { adminSecurityEventsSchema, adminSecuritySummarySchema } from '@/core/services/responseSchemas';
import type { SecurityEventItem } from '../../../types/admin.types';
import { LocationProbe, renderAdminTab } from './renderAdminTab';
import SecurityTab from '../SecurityTab';

const makeEvent = (id: string, requestId: string, action: string): SecurityEventItem => ({
  id,
  createdAt: '2026-11-20T10:00:00.000Z',
  eventType: 'auth_failure',
  action,
  path: '/auth/login',
  statusCode: 401,
  ipAddress: '10.0.0.1',
  requestId,
});

describe('SecurityTab', () => {
  it('renders safe empty summary and event states', () => {
    renderAdminTab(
      <SecurityTab
        securitySummary={adminSecuritySummarySchema.parse({})}
        securityEvents={adminSecurityEventsSchema.parse({}).items}
      />,
    );

    expect(screen.getByText('Events 24h')).toBeTruthy();
    expect(screen.getByText('Unique IPs 24h')).toBeTruthy();
    expect(screen.getByText('Auth Failures 24h')).toBeTruthy();
    expect(screen.getByText('No security events')).toBeTruthy();
  });

  it('filters events by requestId from the URL and clears the filter', () => {
    renderAdminTab(
      <><SecurityTab securitySummary={adminSecuritySummarySchema.parse({})} securityEvents={[
        makeEvent('s1', 'req-1', 'first login failure'),
        makeEvent('s2', 'req-2', 'second login failure'),
      ]} /><LocationProbe /></>,
      ['/mr-robot/dashboard?tab=security&requestId=req-2'],
    );

    expect(screen.getByText('Filtered by request')).toBeTruthy();
    expect(screen.getByText('req-2')).toBeTruthy();
    expect(screen.getAllByText('second login failure').length).toBeGreaterThan(0);
    expect(screen.queryByText('first login failure')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Clear request filter' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/mr-robot/dashboard');
    expect(screen.getAllByText('first login failure').length).toBeGreaterThan(0);
    expect(screen.getAllByText('second login failure').length).toBeGreaterThan(0);
  });

  it('renders independent summary and event error states', () => {
    renderAdminTab(
      <SecurityTab
        securitySummary={adminSecuritySummarySchema.parse({})}
        securityEvents={[]}
        summaryStatus="error"
        eventsStatus="error"
        onRetry={vi.fn()}
      />,
    );

    expect(screen.getByText('Security summary could not be loaded.')).toBeTruthy();
    expect(screen.getByText('Security events could not be loaded.')).toBeTruthy();
    expect(screen.queryByText('No security events')).toBeNull();
  });
});
