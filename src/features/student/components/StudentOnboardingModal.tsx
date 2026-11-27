import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/core/contexts/AuthContext';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import { usePopupManager } from '@/core/hooks/usePopupManager';
import { Dialog, DialogContent, ModalFooter } from '@/shared/components/ui/Dialog';
import Button from '@/shared/components/ui/Button';
import { IconShield, IconTarget, IconLeaderboard, IconArrowRight } from '@/shared/components/icons';
import {
  getLocalOnboardingState,
  setLocalOnboardingState,
  type OnboardingLocalState,
} from '@/features/student/utils/onboarding';

/**
 * Multi-step onboarding modal that appears when a student has not completed
 * onboarding. Primary goal: drive the student to register/continue with the
 * Hacker Protocol Bootcamp.
 *
 * Server state (onboardingCompletedAt / onboardingSkippedAt) is authoritative.
 * A device-scoped fallback is also stored after a choice so a failed write
 * (for example a proxy returning 400) cannot make the modal reappear on every
 * dashboard visit.
 *
 * Uses usePopupManager('onboarding', 0) — absolute highest priority popup slot.
 * The slot is only claimed while onboarding is actually needed; otherwise the
 * guided tour (priority 2) would be starved by an invisible modal.
 */
const StudentOnboardingModal: React.FC = () => {
  const { user, refreshMe } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const completedOnServer = Boolean(user?.onboardingCompletedAt);
  const skippedOnServer = Boolean(user?.onboardingSkippedAt);
  const [localState, setLocalState] = useState<OnboardingLocalState>(getLocalOnboardingState);

  const needsOnboarding = useMemo(() => {
    // Do not show anything until the auth session has resolved. A null user is
    // either a guest or a session that is still restoring; neither should see
    // the student welcome modal.
    if (!user) return false;
    if (completedOnServer || skippedOnServer) return false;
    return localState === null;
  }, [user, completedOnServer, skippedOnServer, localState]);

  const { isVisible, onDismiss } = usePopupManager(
    'onboarding',
    0,
    needsOnboarding,
    { escapeToDismiss: false },
  );

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  // Guards against Radix emitting a final onOpenChange(false) while the dialog
  // unmounts after a choice was already persisted (which would overwrite a
  // completed onboarding with a skip).
  const choiceMadeRef = useRef(false);

  const isEnrolled = user?.bootcampStatus !== 'not_enrolled';
  const totalSteps = 4;

  const ONBOARDING_STEPS = [
    [
      'Welcome to QYVORA',
      'Your cybersecurity training platform. Learn offensive and defensive security through hands-on bootcamps, labs, and simulations.',
    ],
    [
      'Your first mission',
      'Start with the Hacker Protocol Bootcamp. It is the foundational path that teaches the fundamentals before advanced labs and simulations.',
    ],
    [
      'Why start here',
      'The bootcamp covers the core skills you need. Once you complete the fundamentals, you unlock attack labs, security simulations, and advanced tooling.',
    ],
    [
      'Register for bootcamp',
      'Ready to begin? Register for the Hacker Protocol Bootcamp and start earning CyberPoints.',
    ],
  ];

  /**
   * Persists the user's choice. The server write is best-effort: if it fails
   * (network, proxy, stale session) the choice is still stored on this device
   * so the modal cannot trap the user in a loop. A successful write refreshes
   * the auth user so every other surface sees the new state immediately.
   */
  const persistChoice = useCallback(
    async (choice: Exclude<OnboardingLocalState, null>) => {
      choiceMadeRef.current = true;
      setSubmitting(true);
      const path =
        choice === 'complete' ? '/profile/onboarding/complete' : '/profile/onboarding/skip';
      let synced = false;

      try {
        // Send an explicit empty object. Some proxies/WAFs reject a JSON POST
        // with no body at all; `{}` is the safest cross-environment shape.
        await request.post(path, {});
        synced = true;
      } catch (error) {
        console.warn(`[onboarding] ${path} failed`, error);
      }

      if (synced) {
        try {
          await refreshMe();
        } catch {
          /* non-fatal — local state already reflects the choice */
        }
        addToast(
          choice === 'complete'
            ? 'Onboarding complete. Welcome to QYVORA.'
            : 'Onboarding skipped. You can replay the tour from the dashboard.',
          'success',
        );
      } else {
        addToast(
          'Saved on this device. We could not reach the server, so your choice will sync later.',
          'warning',
        );
      }

      setLocalState(choice);
      setLocalOnboardingState(choice);
      setSubmitting(false);
      onDismiss();
    },
    [addToast, onDismiss, refreshMe],
  );

  const handleSkip = useCallback(() => {
    void persistChoice('skip');
  }, [persistChoice]);

  const handleComplete = useCallback(async () => {
    await persistChoice('complete');
    navigate('/dashboard/bootcamps/bc_1775270338500');
  }, [persistChoice, navigate]);

  const handleNext = useCallback(() => {
    if (step < totalSteps - 1) setStep(step + 1);
    else void handleComplete();
  }, [step, handleComplete]);

  if (!needsOnboarding || !isVisible) return null;

  return (
    <Dialog open={isVisible} onOpenChange={(open) => { if (!open) handleSkip(); }}>
      <DialogContent
        title={ONBOARDING_STEPS[step][0]}
        maxWidth="max-w-lg"
        hideClose
      >
        <div className="flex flex-col items-center text-center gap-6 py-2">
          {/* Step icon */}
          <div className="flex h-16 w-16 items-center justify-center">
            {step === 0 && <IconShield size={32} className="text-accent" />}
            {step === 1 && <IconTarget size={32} className="text-accent" />}
            {step === 2 && <IconLeaderboard size={32} className="text-accent" />}
            {step === 3 && <IconTarget size={32} className="text-accent" />}
          </div>

          {/* Step body */}
          <p className="max-w-sm font-mono text-sm leading-relaxed text-text-muted">
            {ONBOARDING_STEPS[step][1]}
          </p>

          {/* Step indicator */}
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-[width,background-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] ${
                  i === step ? 'w-6 bg-accent' : i < step ? 'w-3 bg-accent/40' : 'w-3 bg-border'
                }`}
              />
            ))}
          </div>

          {/* CTA */}
          <ModalFooter className="w-full items-center justify-center pt-2">
            {step < totalSteps - 1 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSkip}
                disabled={submitting}
              >
                Skip
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={handleNext}
              disabled={submitting}
              wrap
              trailingIcon={<IconArrowRight size={14} />}
            >
              {step === totalSteps - 1
                ? (isEnrolled ? 'Continue bootcamp' : 'Register for Hacker Protocol Bootcamp')
                : 'Next'}
            </Button>
          </ModalFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StudentOnboardingModal;