import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import DashboardPromoRow from '../DashboardPromoRow';
import { renderDashboard } from './renderDashboard';

vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn() }),
}));

vi.mock('@/core/hooks/usePWA', () => ({
  useInstallPrompt: () => ({
    canPrompt: false,
    isStandalone: false,
    isIos: false,
    install: vi.fn(),
  }),
}));

vi.mock('@/core/services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: [] }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    patch: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} }),
  },
  hasAuthSessionHint: () => false,
  clearAuthSessionHint: vi.fn(),
}));

describe('DashboardPromoRow', () => {
  it('renders without API data', async () => {
    const { container } = renderDashboard(<DashboardPromoRow />);
    await waitFor(() => expect(container).toBeInTheDocument());
  });

  it('keeps the community actions aligned at the bottom of the card', async () => {
    renderDashboard(<DashboardPromoRow />);

    const join = await screen.findByRole('link', { name: /join whatsapp/i });
    expect(join.parentElement).toHaveClass('justify-end');
    expect(join.closest('section')).not.toHaveClass('sm:flex-row');
  });
});
