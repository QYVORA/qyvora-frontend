import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { IconShield, IconInfo, IconX } from '@/shared/components/icons';
import { getCookiePreferences, setCookiePreferences, type CookiePreferences } from '../utils/storageConsent';
import { OPEN_COOKIE_PREFERENCES_EVENT } from '@/shared/utils/cookiePreferences';
import { usePopupManager } from '../../core/hooks/usePopupManager';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

const CONSENT_DISMISS_KEY = 'qyvora_consent_dismissed';
const CONSENT_DISMISS_LEGACY = 'qyvora_cookie_dismissed';

const ConsentBanner: React.FC = React.memo(() => {
  const prefersReduced = useReducedMotion();
  const existing = useMemo(() => getCookiePreferences(), []);
  const dismissed = useMemo(() => {
    try {
      return localStorage.getItem(CONSENT_DISMISS_KEY) === '1'
        || localStorage.getItem(CONSENT_DISMISS_LEGACY) === '1';
    } catch { return false; }
  }, []);
  const needsConsent = !existing && !dismissed;

  const { isVisible: managerVisible, onDismiss: managerDismiss } = usePopupManager('consent-banner', 1);

  // Release the popup slot immediately when consent isn't needed so other
  // popups (e.g. onboarding modal) are not blocked by a ghost registration.
  useEffect(() => {
    if (!needsConsent) managerDismiss();
  }, [needsConsent, managerDismiss]);

  const [delayReady, setDelayReady] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [manuallyOpened, setManuallyOpened] = useState(false);
  const [prefs, setPrefs] = useState<Omit<CookiePreferences, 'consentedAt'>>({
    strictly_necessary: true,
    functional: true,
    analytics: true,
  });

  useEffect(() => {
    if (!needsConsent) return;
    const timer = setTimeout(() => setDelayReady(true), 1500);
    return () => clearTimeout(timer);
  }, [needsConsent]);

  // The Cookie Policy page (and any future surface) can reopen these choices
  // after a preference has already been saved or the banner was dismissed.
  useEffect(() => {
    const open = () => {
      const stored = getCookiePreferences();
      if (stored) {
        setPrefs({
          strictly_necessary: true,
          functional: stored.functional,
          analytics: stored.analytics,
        });
      }
      setShowDetails(true);
      setManuallyOpened(true);
    };
    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, open);
    return () => window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, open);
  }, []);

  const isVisible = manuallyOpened || (needsConsent && delayReady && managerVisible);

  const handleAcceptAll = () => {
    setCookiePreferences({ strictly_necessary: true, functional: true, analytics: true });
    setManuallyOpened(false);
    managerDismiss();
  };

  const handleDismiss = () => {
    if (manuallyOpened) {
      setManuallyOpened(false);
      managerDismiss();
      return;
    }
    try { localStorage.setItem(CONSENT_DISMISS_KEY, '1'); } catch {}
    managerDismiss();
  };

  const handleSavePreferences = () => {
    setCookiePreferences(prefs);
    setManuallyOpened(false);
    managerDismiss();
  };

  const toggleCategory = (cat: keyof typeof prefs) => {
    if (cat === 'strictly_necessary') return;
    setPrefs(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={prefersReduced ? false : { y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { y: 100, opacity: 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-0 left-0 right-0 sm:bottom-6 sm:left-6 sm:right-auto z-consent md:max-w-2xl sm:max-w-lg w-full"
        >
          <div className="bg-surface border-t sm:border border-border rounded-2xl p-5 sm:p-6 overflow-hidden">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-2.5 rounded-lg bg-accent/10 text-accent flex-none">
                <IconShield size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-xs sm:text-sm font-bold text-text-primary uppercase tracking-wider mb-1.5">
                  {"Privacy & Cookies"}
                </h3>
                <p className="text-xs sm:text-xs text-text-secondary leading-relaxed">
                  {"We use cookies to secure your session and optimize performance. No 3rd-party tracking."}
                </p>
                <p className="mt-1.5 text-xs text-text-muted">
                  <Link to="/cookies" className="font-bold text-accent hover:underline">
                    {"Cookie Policy"}
                  </Link>
                  {" · "}
                  <Link to="/privacy" className="font-bold text-accent hover:underline">
                    {"Privacy Policy"}
                  </Link>
                </p>
              </div>
              <button
                onClick={handleDismiss}
                className="p-2 rounded-md text-text-muted hover:text-text-primary hover:bg-bg/80 transition-[color,background-color]"
                aria-label={"Dismiss"}
              >
                <IconX size={16} />
              </button>
            </div>

            {showDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="space-y-3 mb-6 pt-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs sm:text-xs font-bold text-text-primary uppercase tracking-wide">{"Strictly Necessary"}</div>
                    <div className="text-xs sm:text-xs text-text-muted">{"Authentication & Security (Always Required)"}</div>
                  </div>
                  <div className="w-9 h-5 bg-accent/40 rounded-full relative opacity-50 cursor-not-allowed">
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-text-primary rounded-full" />
                  </div>
                </div>

                <div
                  className="flex items-center justify-between cursor-pointer group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                  onClick={() => toggleCategory('functional')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCategory('functional'); } }}
                  role="switch"
                  aria-checked={prefs.functional}
                  tabIndex={0}
                >
                  <div>
                    <div className="text-xs sm:text-xs font-bold text-text-primary uppercase tracking-wide group-hover:text-accent transition-colors">{"Functional"}</div>
                    <div className="text-xs sm:text-xs text-text-muted">{"Remembers your theme and UI preferences"}</div>
                  </div>
                  <div className={`w-9 h-5 rounded-full relative transition-colors ${prefs.functional ? 'bg-accent' : 'bg-border'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 bg-text-primary rounded-full transition-[left,right] ${prefs.functional ? 'right-0.5' : 'left-0.5'}`} />
                  </div>
                </div>

                <div
                  className="flex items-center justify-between cursor-pointer group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                  onClick={() => toggleCategory('analytics')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCategory('analytics'); } }}
                  role="switch"
                  aria-checked={prefs.analytics}
                  tabIndex={0}
                >
                  <div>
                    <div className="text-xs sm:text-xs font-bold text-text-primary uppercase tracking-wide group-hover:text-accent transition-colors">{"Analytics"}</div>
                    <div className="text-xs sm:text-xs text-text-muted">{"Anonymized performance and caching"}</div>
                  </div>
                  <div className={`w-9 h-5 rounded-full relative transition-colors ${prefs.analytics ? 'bg-accent' : 'bg-border'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 bg-text-primary rounded-full transition-[left,right] ${prefs.analytics ? 'right-0.5' : 'left-0.5'}`} />
                  </div>
                </div>
              </motion.div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              {showDetails ? (
                <button
                  onClick={handleSavePreferences}
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-accent text-on-accent font-bold uppercase tracking-normal text-xs transition-[filter,transform] duration-[var(--dur-base)] hover:brightness-110 active:scale-95"
                >
                  {"Save My Choices"}
                </button>
              ) : (
                <>
                  <button
                    onClick={handleAcceptAll}
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-accent text-on-accent font-bold uppercase tracking-normal text-xs transition-[filter,transform] duration-[var(--dur-base)] hover:brightness-110 active:scale-95"
                  >
                    {"Accept All"}
                  </button>
                  <button
                    onClick={() => setShowDetails(true)}
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-bg border border-border text-text-primary font-bold uppercase tracking-normal text-xs transition-[filter,transform,background-color,color,border-color] duration-[var(--dur-base)] hover:border-accent/40 hover:bg-accent-dim/20 active:scale-95 inline-flex items-center justify-center gap-2"
                  >
                    <IconInfo size={14} /> {"Customize"}
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

ConsentBanner.displayName = 'ConsentBanner';

export default ConsentBanner;
