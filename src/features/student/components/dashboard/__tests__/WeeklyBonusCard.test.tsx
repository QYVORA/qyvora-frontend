import { describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import WeeklyBonusCard from '../WeeklyBonusCard';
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

describe('WeeklyBonusCard', () => {
  it('renders without API data', async () => {
    const { container } = renderDashboard(<WeeklyBonusCard {...(({} as Parameters<typeof WeeklyBonusCard>[0]))} />);
    await waitFor(() => expect(container).toBeInTheDocument());
  });
});
