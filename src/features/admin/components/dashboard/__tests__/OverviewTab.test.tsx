import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  adminOverviewSchema,
  adminSecurityEventsSchema,
  adminSecuritySummarySchema,
} from '@/core/services/responseSchemas';
import type { OverviewData } from '../../../pages/AdminDashboardPage';
import OverviewTab from '../OverviewTab';

describe('OverviewTab empty data', () => {
  it('renders safe fallback values without inventing activity', () => {
    const overview = adminOverviewSchema.parse({}) as OverviewData;
    const summary = adminSecuritySummarySchema.parse({});
    const events = adminSecurityEventsSchema.parse({}).items;

    render(
      <MemoryRouter>
        <OverviewTab
          data={overview}
          status="loaded"
          onRetry={vi.fn()}
          onNavigateTab={vi.fn()}
          securitySummary={summary}
          summaryStatus="loaded"
          securityEvents={events}
          eventsStatus="loaded"
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Total users')).toBeTruthy();
    expect(screen.getByText('No recent signups')).toBeTruthy();
    expect(screen.getByText('No role data is available.')).toBeTruthy();
    expect(screen.getByText('No bootcamp snapshot is available.')).toBeTruthy();
    expect(screen.getByText('No top paths recorded.')).toBeTruthy();
    expect(screen.getByText('No security events are available.')).toBeTruthy();
    expect(screen.getAllByText('Not configured').length).toBeGreaterThan(0);
  });
});
