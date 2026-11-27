/**
 * usePWA.ts
 *
 * React bindings for the PWA service (`src/core/services/pwa.ts`).
 *
 * The service keeps module-level state (install prompt, pending worker update,
 * connectivity) because those browser objects survive remounts; these hooks
 * mirror that state into components via `useSyncExternalStore`.
 */

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  applyUpdate,
  disablePushNotifications,
  enablePushNotifications,
  getInstallState,
  getPushSubscription,
  getUpdateAvailable,
  isOnline,
  promptInstall,
  subscribeToInstallState,
  subscribeToOnlineState,
  subscribeToUpdateState,
  type InstallOutcome,
  type InstallState,
  type PushEnableResult,
} from '../services/pwa';

export type { PushEnableResult } from '../services/pwa';

/**
 * Install prompt state for the current page.
 *
 * `canPrompt` is only true when the browser actually offered a prompt, so the
 * UI can stay silent on desktop browsers that never fire the event while still
 * showing manual instructions to iOS Safari users.
 */
export function useInstallPrompt() {
  const state = useSyncExternalStore(subscribeToInstallState, getInstallState, getInstallState);

  const install = useCallback(async (): Promise<InstallOutcome> => {
    return promptInstall();
  }, []);

  return { ...state, install } satisfies InstallState & { install: () => Promise<InstallOutcome> };
}

/** True when a new build is installed and waiting to take over. */
export function useServiceWorkerUpdate() {
  const updateAvailable = useSyncExternalStore(
    subscribeToUpdateState,
    getUpdateAvailable,
    getUpdateAvailable
  );

  const update = useCallback(async () => {
    await applyUpdate();
  }, []);

  return { updateAvailable, update };
}

/** Browser connectivity — drives the offline indicator. */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribeToOnlineState, isOnline, () => true);
}

export function usePushNotifications() {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void getPushSubscription()
      .then((subscription) => { if (active) setEnabled(Boolean(subscription)); })
      .catch(() => { if (active) setEnabled(false); });
    return () => { active = false; };
  }, []);

  const enable = useCallback(async (): Promise<PushEnableResult> => {
    setBusy(true);
    try {
      const result = await enablePushNotifications();
      if (result === 'enabled') setEnabled(true);
      return result;
    } finally {
      setBusy(false);
    }
  }, []);

  const disable = useCallback(async (): Promise<boolean> => {
    setBusy(true);
    try {
      const success = await disablePushNotifications();
      if (success) setEnabled(false);
      return success;
    } finally {
      setBusy(false);
    }
  }, []);

  return { enabled, busy, enable, disable };
}
