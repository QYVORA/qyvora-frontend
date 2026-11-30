import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const walletState = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
const toast = vi.hoisted(() => ({ addToast: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => ({ addToast: toast.addToast }) }));
vi.mock('@/shared/components/SEO', () => ({ default: () => null }));
vi.mock('@/shared/components/cp/CpCatalogItemCard', () => ({
  default: ({ item }: { item: { title: string } }) => <div>{item.title}</div>,
}));
vi.mock('@/features/student/hooks/useCpWallet', () => ({ default: () => walletState.value }));

import request from '@/core/services/request';
import type useCpWalletType from '@/features/student/hooks/useCpWallet';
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

const receipt = {
  type: 'purchase',
  points: -25,
  eventId: 'receipt-1',
  transactionId: null,
  sku: 'hint:level2',
  resourceId: null,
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
  vi.mocked(request.get).mockResolvedValue(mockGetResponse({
    items: [],
    transfers: [],
    data: [],
  }));
});

describe('WalletPage data states', () => {
  it('renders CP amounts with the official CP logo', async () => {
    walletState.value = makeWallet({ receipts: [receipt] });

    const { container } = renderPage();

    expect(await screen.findByRole('img', { name: '120 CP' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '-25 CP' })).toBeInTheDocument();
    expect(container.querySelectorAll('img[alt=""]')).toHaveLength(2);
  });

  it('shows empty states when every region succeeds with no records', async () => {
    walletState.value = makeWallet({ catalog: [], entitlements: [], receipts: [], balance: { ...EMPTY_CP_BALANCE, success: true, balance: 0, confirmed: 0 } });

    renderPage();

    expect(await screen.findByText('No standalone catalog items are available right now.')).toBeInTheDocument();
    expect(screen.getByText('You have not unlocked anything yet.')).toBeInTheDocument();
    expect(screen.getByText('No CP activity recorded yet.')).toBeInTheDocument();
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

    expect(await screen.findByText('Shop could not be loaded')).toBeInTheDocument();
    expect(screen.getByText('Entitlements could not be loaded')).toBeInTheDocument();
    expect(screen.getByText('CP history could not be loaded')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Retry' }).length).toBeGreaterThan(0);
    expect(screen.queryByText('No CP activity recorded yet.')).not.toBeInTheDocument();
  });

  it('keeps loaded data visible with a compact notice for partial failures', async () => {
    walletState.value = makeWallet({
      receipts: [receipt],
      errors: { balance: false, catalog: false, entitlements: true, receipts: false },
      status: 'partial',
      failedRegions: ['entitlements'],
    });
    vi.mocked(request.get).mockRejectedValue(new Error('offline'));

    renderPage();

    expect(await screen.findByText('Level 2 hint')).toBeInTheDocument();
    expect(screen.getByText('Entitlements could not be loaded')).toBeInTheDocument();
    expect(screen.getByText('Recent CP activity could not be loaded. Try again.')).toBeInTheDocument();
    expect(screen.getByText('purchase')).toBeInTheDocument();
    expect(screen.queryByText('You have not unlocked anything yet.')).not.toBeInTheDocument();
  });

  it('does not render page skeletons while loading', () => {
    walletState.value = makeWallet({
      loading: true,
      status: 'loading',
      catalog: [],
      entitlements: [],
      receipts: [],
    });

    renderPage();

    expect(document.querySelectorAll('[aria-hidden="true"].motion-safe\\:animate-pulse').length).toBe(0);
    expect(screen.queryByText('No standalone catalog items are available right now.')).not.toBeInTheDocument();
  });
});
