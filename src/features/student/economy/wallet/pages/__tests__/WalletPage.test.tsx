import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const walletState = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
const toast = vi.hoisted(() => ({ addToast: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => ({ addToast: toast.addToast }) }));
vi.mock('@/shared/components/SEO', () => ({ default: () => null }));
vi.mock('@/features/student/economy/hooks/useCpWallet', () => ({ default: () => walletState.value }));

import request from '@/core/services/request';
import type useCpWalletType from '@/features/student/economy/hooks/useCpWallet';
import { EMPTY_CP_BALANCE } from '@/core/services/cp';
import type { CpCatalogItem, CpEntitlement } from '@/core/services/responseSchemas';
import WalletPage from '../WalletPage';

type WalletValue = ReturnType<typeof useCpWalletType>;

const catalogItem: CpCatalogItem = {
  sku: 'hint:level2',
  title: 'Level 2 hint',
  description: 'A deeper hint',
  price: 25,
  kind: 'hint',
  resourceType: '',
  requiresResourceId: false,
};

const entitlement: CpEntitlement = {
  sku: 'hint:level2',
  resourceId: null,
  expiresAt: null,
};

const transactionRow = {
  type: 'purchase',
  points: -25,
  eventId: 'receipt-1',
  sku: 'hint:level2',
  at: '2026-01-01T00:00:00Z',
};

const makeWallet = (overrides: Partial<WalletValue> = {}): WalletValue => ({
  balance: { ...EMPTY_CP_BALANCE, success: true, balance: 120, confirmed: 120 },
  catalog: [catalogItem],
  entitlements: [],
  receipts: [],
  loading: false,
  refreshing: false,
  errors: { balance: false, catalog: false, entitlements: false, receipts: false },
  status: 'ready',
  failedRegions: [],
  refresh: vi.fn(async () => undefined),
  purchase: vi.fn(async () => ({
    success: true,
    alreadyOwned: false,
    balance: 120,
    entitlement: null,
    receipt: null,
  })),
  isOwned: vi.fn(() => false),
  ...overrides,
});

const renderPage = () =>
  render(
    <MemoryRouter>
      <WalletPage />
    </MemoryRouter>,
  );

const mockGetResponse = <T,>(data: T) =>
  ({ data, status: 200, statusText: 'OK', headers: {}, config: {} }) as unknown as Awaited<
    ReturnType<typeof request.get>
  >;

beforeEach(() => {
  vi.clearAllMocks();
  walletState.value = makeWallet();
  vi.mocked(request.get).mockResolvedValue(mockGetResponse({ items: [] }));
});

describe('WalletPage data states', () => {
  it('renders CP balance with the official CP logo and transaction amounts', async () => {
    vi.mocked(request.get).mockResolvedValue(mockGetResponse({ items: [transactionRow] }));

    renderPage();

    expect(await screen.findByRole('img', { name: '-25 CP' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Cyber Points' })).toHaveAttribute('src', expect.stringContaining('cp-emblem'));
    expect(screen.getByText('120')).toBeInTheDocument();
  });

  it('shows empty states when every region succeeds with no records', async () => {
    walletState.value = makeWallet({
      catalog: [],
      entitlements: [],
      receipts: [],
      balance: { ...EMPTY_CP_BALANCE, success: true, balance: 0, confirmed: 0 },
    });

    renderPage();

    expect(await screen.findByText('No transactions yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show owned entitlements' }));
    expect(screen.getByText('No entitlements yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });

  it('shows error states with retry when loads fail', async () => {
    walletState.value = makeWallet({
      catalog: [],
      entitlements: [],
      receipts: [],
      balance: { ...EMPTY_CP_BALANCE, success: true, balance: 0, confirmed: 0 },
      errors: { balance: true, catalog: true, entitlements: true, receipts: true },
      status: 'error',
      failedRegions: ['balance', 'catalog', 'entitlements', 'receipts'],
    });
    vi.mocked(request.get).mockRejectedValue(new Error('offline'));

    renderPage();

    expect(await screen.findByText('Transactions could not be loaded')).toBeInTheDocument();
    expect(screen.getByText('Balance Unavailable')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show owned entitlements' }));
    expect(screen.getByText('Entitlements could not be loaded.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Retry' }).length).toBeGreaterThan(0);
    expect(screen.queryByText('No transactions yet')).not.toBeInTheDocument();
  });

  it('keeps loaded data visible when another region fails', async () => {
    walletState.value = makeWallet({
      entitlements: [entitlement],
      errors: { balance: false, catalog: false, entitlements: false, receipts: true },
      status: 'partial',
      failedRegions: ['receipts'],
    });
    vi.mocked(request.get).mockRejectedValue(new Error('offline'));

    renderPage();

    expect(await screen.findByText('Transactions could not be loaded')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show owned entitlements' }));
    expect(screen.getByText('hint:level2')).toBeInTheDocument();
    expect(screen.queryByText('No entitlements yet')).not.toBeInTheDocument();
  });

  it('does not render page skeletons while loading', async () => {
    walletState.value = makeWallet({
      loading: true,
      status: 'loading',
      catalog: [],
      entitlements: [],
      receipts: [],
    });

    renderPage();

    expect(document.querySelectorAll('[aria-hidden="true"].motion-safe\\:animate-pulse').length).toBe(0);
    expect(screen.queryByText('No transactions yet')).not.toBeInTheDocument();
    expect(await screen.findByText('No transactions yet')).toBeInTheDocument();
  });
});
