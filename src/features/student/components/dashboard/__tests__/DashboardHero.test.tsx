import { describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import DashboardHero from '../DashboardHero';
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

describe('DashboardHero', () => {
  it('renders without API data', async () => {
    const { container } = renderDashboard(<DashboardHero {...(({} as Parameters<typeof DashboardHero>[0]))} />);
    await waitFor(() => expect(container).toBeInTheDocument());
    const map = container.querySelector('[aria-hidden="true"][style*="data:image/svg+xml"]');
    expect(map).not.toBeNull();
  });
});
