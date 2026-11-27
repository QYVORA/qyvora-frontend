import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SyncIndicator from '../SyncIndicator';

describe('SyncIndicator', () => {
  it('announces the last sync time in a status region', () => {
    render(<SyncIndicator lastSync="10:42" />);

    expect(screen.getByRole('status')).toHaveTextContent('Last updated: 10:42');
  });

  it('announces the empty state when nothing has synced', () => {
    render(<SyncIndicator lastSync={null} />);

    expect(screen.getByRole('status')).toHaveTextContent('No data yet');
  });

  it('uses a Button for retry when a sync fails', async () => {
    const onRetry = vi.fn();
    render(<SyncIndicator lastSync={null} error="Sync failed" onRetry={onRetry} />);

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Sync failed');
    expect(status).toHaveClass('text-danger');

    const retry = screen.getByRole('button', { name: 'Retry' });
    expect(retry).toHaveClass('min-h-[48px]', 'rounded-md');
    await userEvent.click(retry);
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
