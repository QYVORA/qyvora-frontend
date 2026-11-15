/**
 * Onboarding state helpers.
 *
 * Server state (`onboardingCompletedAt` / `onboardingSkippedAt`) is the source
 * of truth. This module adds a device-scoped fallback so a failed write (for
 * example a 400 from a proxy in front of the API) cannot trap the user in a
 * loop where the welcome modal reappears on every dashboard visit.
 *
 * The fallback is deliberately local: it only suppresses the modal on the
 * browser where the choice was made. A new device still follows server state.
 */

export type OnboardingLocalState = 'complete' | 'skip' | null;

const ONBOARDING_LOCAL_KEY = 'qyvora_onboarding_dismissed';

interface OnboardingUser {
  onboardingCompletedAt?: string | null;
  onboardingSkippedAt?: string | null;
}

export const getLocalOnboardingState = (): OnboardingLocalState => {
  try {
    const value = localStorage.getItem(ONBOARDING_LOCAL_KEY);
    if (value === 'complete' || value === 'skip') return value;
  } catch {
    /* storage unavailable (private mode, blocked cookies) */
  }
  return null;
};

export const setLocalOnboardingState = (state: Exclude<OnboardingLocalState, null>): void => {
  try {
    localStorage.setItem(ONBOARDING_LOCAL_KEY, state);
  } catch {
    /* storage unavailable — server state still applies on the next load */
  }
};

export const hasCompletedOnboarding = (user?: OnboardingUser | null): boolean =>
  Boolean(user?.onboardingCompletedAt) || getLocalOnboardingState() === 'complete';

export const hasSkippedOnboarding = (user?: OnboardingUser | null): boolean =>
  Boolean(user?.onboardingSkippedAt) || getLocalOnboardingState() === 'skip';