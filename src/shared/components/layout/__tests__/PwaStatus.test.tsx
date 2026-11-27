import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import PwaStatus from '../PwaStatus';

const pwa = vi.hoisted(() => ({
  useServiceWorkerUpdate: vi.fn(),
  useOnlineStatus: vi.fn(),
  useInstallPrompt: vi.fn(),
}));
const popupManager = vi.hoisted(() => ({ usePopupManager: vi.fn() }));

vi.mock('@/core/hooks/usePWA', () => ({
  useServiceWorkerUpdate: pwa.useServiceWorkerUpdate,
  useOnlineStatus: pwa.useOnlineStatus,
  useInstallPrompt: pwa.useInstallPrompt,
}));
vi.mock('@/core/hooks/usePopupManager', () => ({
  usePopupManager: popupManager.usePopupManager,
}));

describe('PwaStatus', () => {
  beforeEach(() => {
    localStorage.clear();
    popupManager.usePopupManager.mockClear();
    pwa.useServiceWorkerUpdate.mockReturnValue({
      updateAvailable: true,
      update: vi.fn().mockResolvedValue(undefined),
    });
    pwa.useOnlineStatus.mockReturnValue(false);
    pwa.useInstallPrompt.mockReturnValue({
      canPrompt: true,
      isStandalone: false,
      isIos: false,
      install: vi.fn().mockResolvedValue('accepted'),
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('stacks update, offline and install notices in one floating column', () => {
    const { container } = render(<PwaStatus />);

    expect(screen.getByText('Update ready')).toBeInTheDocument();
    expect(screen.getByText('// OFFLINE')).toBeInTheDocument();
    expect(screen.getByText('Install QYVORA')).toBeInTheDocument();
    expect(container.querySelectorAll('.fixed')).toHaveLength(1);
    expect(screen.getAllByRole('status')).toHaveLength(3);
    expect(popupManager.usePopupManager).not.toHaveBeenCalled();
  });
});
