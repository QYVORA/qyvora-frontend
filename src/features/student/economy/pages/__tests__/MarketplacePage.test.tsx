import type { HTMLAttributes, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  addToast: vi.fn(),
  wallet: { value: {} as Record<string, unknown> },
}));

vi.mock('motion/react', () => ({
  motion: {
    div: ({
      children,
      initial,
      animate,
      transition,
      ...rest
    }: HTMLAttributes<HTMLDivElement> & {
      initial?: unknown;
      animate?: unknown;
      transition?: unknown;
      children?: ReactNode;
    }) => <div {...rest}>{children}</div>,
  },
}));
vi.mock('@/core/services/request', () => ({ default: { get: mocks.get, post: mocks.post } }));
vi.mock('@/core/contexts/ToastContext', () => ({ useToast: () => ({ addToast: mocks.addToast }) }));
vi.mock('@/shared/components/SEO', () => ({ default: () => null }));
vi.mock('@/shared/components/cp/CpCatalogItemCard', () => ({
  default: ({ item }: { item: { title: string } }) => <div>{item.title}</div>,
}));
vi.mock('@/features/student/economy/hooks/useCpWallet', () => ({ default: () => mocks.wallet.value }));

import { EMPTY_CP_BALANCE } from '@/core/services/cp';
import type useCpWalletType from '@/features/student/economy/hooks/useCpWallet';
import type { CpCatalogItem } from '@/core/services/responseSchemas';
import MarketplacePage from '../MarketplacePage';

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

const product = {
  id: 'product-1',
  title: 'Signal report',
  description: 'A field report',
  cpPrice: 40,
};

const transaction = {
  _id: 'tx-1',
  type: 'purchase',
  productId: 'product-1',
  note: 'Signal report',
  createdAt: '2026-01-01T00:00:00Z',
  points: -40,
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

const setResponses = (
  products: unknown[],
  transactions: unknown[],
  failProducts = false,
  failTransactions = false,
) => {
  mocks.get.mockImplementation((url: string) => {
    const target = String(url);
    if (target.includes('/public/cp-products')) {
      return failProducts
        ? Promise.reject(new Error('offline'))
        : Promise.resolve({ data: { items: products } });
    }
    if (target.includes('/cp/transactions')) {
      return failTransactions
        ? Promise.reject(new Error('offline'))
        : Promise.resolve({ data: { items: transactions } });
    }
    return Promise.resolve({ data: {} });
  });
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <MarketplacePage />
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  mocks.wallet.value = makeWallet();
  setResponses([], []);
});

describe('MarketplacePage data states', () => {
  it('shows empty states when products and transactions are empty', async () => {
    const user = userEvent.setup();
    mocks.wallet.value = makeWallet({ catalog: [], balance: { ...EMPTY_CP_BALANCE, success: true, balance: 0, confirmed: 0 } });
    setResponses([], []);

    renderPage();

    expect(await screen.findByText('No standalone catalog items found.')).toBeInTheDocument();
    expect(screen.getByText('No items found.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Market' }));
    expect(await screen.findByText('No items found.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });

  it('shows error states with retry when product and transaction loads fail', async () => {
    const user = userEvent.setup();
    mocks.wallet.value = makeWallet({
      catalog: [],
      balance: { ...EMPTY_CP_BALANCE, success: true, balance: 0, confirmed: 0 },
      errors: { balance: true, catalog: true, entitlements: false, receipts: false },
      status: 'partial',
      failedRegions: ['balance', 'catalog'],
    });
    setResponses([], [], true, true);

    renderPage();

    expect(await screen.findByText('Marketplace items could not be loaded')).toBeInTheDocument();
    expect(screen.getByText('CP catalog could not be loaded')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Retry' }).length).toBeGreaterThan(0);
    expect(screen.queryByText('No items found.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Market' }));
    expect(await screen.findByText('Transaction history could not be loaded')).toBeInTheDocument();
  });

  it('keeps loaded products and shows compact notices for partial failures', async () => {
    mocks.wallet.value = makeWallet({
      errors: { balance: false, catalog: false, entitlements: true, receipts: false },
      status: 'partial',
      failedRegions: ['entitlements'],
    });
    setResponses([product], [transaction], false, true);

    renderPage();

    expect(await screen.findByText('Signal report')).toBeInTheDocument();
    expect(screen.getByText('Entitlements could not be loaded')).toBeInTheDocument();
    expect(screen.queryByText('CP catalog could not be loaded')).not.toBeInTheDocument();
    expect(screen.queryByText('No items found.')).not.toBeInTheDocument();
  });

  it('shows a success toast after purchasing a product', async () => {
    const user = userEvent.setup();
    setResponses([product], []);
    mocks.post.mockResolvedValue({ data: {} });

    renderPage();

    await user.click(await screen.findByRole('button', { name: 'Unlock' }));

    await waitFor(() =>
      expect(mocks.addToast).toHaveBeenCalledWith('Signal report purchased successfully.', 'success'),
    );
  });

  it('shows an error toast when a product purchase fails', async () => {
    const user = userEvent.setup();
    setResponses([product], []);
    mocks.post.mockRejectedValue(new Error('offline'));

    renderPage();

    await user.click(await screen.findByRole('button', { name: 'Unlock' }));

    await waitFor(() =>
      expect(mocks.addToast).toHaveBeenCalledWith('Purchase failed.', 'error'),
    );
  });
});
