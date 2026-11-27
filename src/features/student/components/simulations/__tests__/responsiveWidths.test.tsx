import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimelineInvestigation } from '../TimelineInvestigation';
import { OsintDashboard } from '../OsintDashboard';
import type { OsintModule, TimelineEvent } from '../types';

const events: TimelineEvent[] = [
  {
    id: 'e1',
    timestamp: '10:00:00',
    title: 'Suspicious login',
    description: 'Failed login from unknown IP',
    category: 'auth',
    severity: 'high',
  },
];

const modules: OsintModule[] = [
  { id: 'm1', type: 'whois', label: 'WHOIS', result: 'Domain: example.com' },
];

describe('simulation panel widths', () => {
  it('gives the timeline detail pane a smaller mobile width and keeps its desktop width', async () => {
    const user = userEvent.setup();
    const { container } = render(<TimelineInvestigation events={events} />);

    await user.click(screen.getByText('Suspicious login'));

    const detail = container.querySelector('.border-l');
    expect(detail).toHaveClass('w-[200px]', 'md:w-[280px]');
  });

  it('gives the OSINT module tabs a smaller mobile width and keeps their desktop width', () => {
    const { container } = render(<OsintDashboard modules={modules} />);

    const tabs = container.querySelector('.border-r');
    expect(tabs).toHaveClass('w-[110px]', 'md:w-[160px]');
  });
});
