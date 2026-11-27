import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { CpTx } from '../types';
import CpAnalytics from '../CpAnalytics';

const request = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: request }));

const users = [{ id: 'u1', hackerHandle: 'alice', email: 'alice@example.com' }];

const tx = (overrides: Partial<CpTx> = {}): CpTx => ({
  _id: 'tx-1',
  type: 'credit',
  points: 100,
  balanceAfter: 100,
  note: 'lesson complete',
  createdAt: new Date(Date.now() - 60_000).toISOString(),
  user: { hackerHandle: 'alice', email: 'alice@example.com' },
  ...overrides,
});

const renderAnalytics = () => {
  const addToast = vi.fn();
  render(<CpAnalytics users={users} addToast={addToast} />);
  return { addToast };
};

describe('CpAnalytics', () => {
  beforeEach(() => {
    request.post.mockReset().mockResolvedValue({ data: {} });
    request.get.mockReset().mockImplementation(async (url: string) => {
      if (url.startsWith('/admin/cp/transactions?limit=500')) return { data: { items: [] } };
      return { data: { items: [], total: 0 } };
    });
  });

  it('loads the paged ledger and the aggregate snapshot safely', async () => {
    renderAnalytics();

    expect(await screen.findByText('No transactions found.')).toBeTruthy();
    expect(request.get).toHaveBeenCalledWith('/admin/cp/transactions?limit=20&page=1');
    expect(request.get).toHaveBeenCalledWith('/admin/cp/transactions?limit=500&page=1');
    expect(screen.getByText('No data')).toBeTruthy();
  });

  it('derives KPIs from transaction data', async () => {
    request.get.mockImplementation(async (url: string) => {
      if (url.startsWith('/admin/cp/transactions?limit=500')) {
        return {
          data: {
            items: [
              tx(),
              tx({ _id: 'tx-2', type: 'purchase', points: -40, note: 'lab access' }),
            ],
          },
        };
      }
      return { data: { items: [], total: 0 } };
    });

    renderAnalytics();

    expect(await screen.findByText('No transactions found.')).toBeTruthy();
    expect(screen.getByText('CP Issued (30d)').parentElement?.parentElement).toHaveTextContent('100');
    expect(screen.getByText('CP Burned (30d)').parentElement?.parentElement).toHaveTextContent('40');
    expect(screen.getByText('Net Flow (30d)').parentElement?.parentElement).toHaveTextContent('+60');
    expect(screen.getByText('Active Users').parentElement?.parentElement).toHaveTextContent('1');
    expect(screen.getByText('Avg per Tx').parentElement?.parentElement).toHaveTextContent('70');
    expect(screen.getByText('Top Earner').parentElement?.parentElement).toHaveTextContent('alice');
  });

  it('applies ledger type and search filters to the request', async () => {
    const user = userEvent.setup();
    renderAnalytics();
    await screen.findByText('No transactions found.');

    await user.selectOptions(screen.getByDisplayValue('All types'), 'purchase');
    fireEvent.change(screen.getByPlaceholderText('Search user…'), { target: { value: 'alice' } });

    await waitFor(() =>
      expect(request.get).toHaveBeenCalledWith('/admin/cp/transactions?limit=20&page=1&type=purchase&search=alice'),
    );
  });

  it('validates and grants points through the request client', async () => {
    const user = userEvent.setup();
    const { addToast } = renderAnalytics();
    await screen.findByText('No transactions found.');

    await user.click(screen.getByRole('button', { name: 'Execute' }));
    expect(addToast).toHaveBeenCalledWith('Points must be > 0.', 'error');

    await user.type(screen.getByLabelText('Points amount'), '25');
    await user.click(screen.getByRole('button', { name: 'Execute' }));
    expect(addToast).toHaveBeenCalledWith('A reason is required for CP changes.', 'error');

    await user.type(screen.getByLabelText(/Reason/), 'manual correction');
    await user.click(screen.getByRole('button', { name: 'Execute' }));

    await waitFor(() =>
      expect(request.post).toHaveBeenCalledWith('/admin/cp/grant', {
        userIds: ['u1'],
        points: 25,
        reason: 'manual correction',
      }),
    );
    expect(addToast).toHaveBeenCalledWith('Points operation completed', 'success');
  });
});
