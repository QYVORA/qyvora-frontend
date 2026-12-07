import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Info, X } from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import Notice from '@/shared/components/ui/Notice';
import Toggle from '@/shared/components/ui/Toggle';
import { useTranslation } from '@/shared/components/dashboard/useTranslation';
import {
  DEFAULT_PREFERENCES,
  getCookiePreferences,
  setCookiePreferences,
  type CookiePreferences,
} from '@/shared/utils/storageConsent';
import { OPEN_COOKIE_PREFERENCES_EVENT } from '@/shared/utils/cookiePreferences';

const CONSENT_DISMISS_KEY = 'qyvora_consent_dismissed';
const CONSENT_DISMISS_LEGACY = 'qyvora_cookie_dismissed';

const NECESSARY_ONLY: Omit<CookiePreferences, 'consentedAt'> = {
  strictly_necessary: true,
  functional: false,
  analytics: false,
};

const ConsentBanner: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const existing = useMemo(() => getCookiePreferences(), []);
  const dismissed = useMemo(() => {
    try {
      return localStorage.getItem(CONSENT_DISMISS_KEY) === '1'
        || localStorage.getItem(CONSENT_DISMISS_LEGACY) === '1';
    } catch {
      return false;
    }
  }, []);
  const needsConsent = !existing && !dismissed;

  const [resolved, setResolved] = useState(false);
  const [delayReady, setDelayReady] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [manuallyOpened, setManuallyOpened] = useState(false);
  const [prefs, setPrefs] = useState<Omit<CookiePreferences, 'consentedAt'>>(DEFAULT_PREFERENCES);

  useEffect(() => {
    if (!needsConsent) return;
    const timer = setTimeout(() => setDelayReady(true), 1500);
    return () => clearTimeout(timer);
  }, [needsConsent]);

  useEffect(() => {
    const open = () => {
      const stored = getCookiePreferences();
      setPrefs({
        strictly_necessary: true,
        functional: stored?.functional === true,
        analytics: stored?.analytics === true,
      });
      setResolved(false);
      setShowDetails(true);
      setManuallyOpened(true);
    };
    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, open);
    return () => window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, open);
  }, []);

  const isVisible = manuallyOpened || (!resolved && needsConsent && delayReady);

  const save = (choices: Omit<CookiePreferences, 'consentedAt'>) => {
    setCookiePreferences(choices);
    setPrefs(choices);
    setResolved(true);
    setManuallyOpened(false);
  };

  const handleAcceptAll = () => {
    save({ strictly_necessary: true, functional: true, analytics: true });
  };

  const handleNecessaryOnly = () => {
    save(NECESSARY_ONLY);
  };

  const handleDismiss = () => {
    save(NECESSARY_ONLY);
    try {
      localStorage.setItem(CONSENT_DISMISS_KEY, '1');
    } catch {}
  };

  const handleSavePreferences = () => {
    save(prefs);
  };

  const toggleCategory = (cat: keyof typeof prefs) => {
    if (cat === 'strictly_necessary') return;
    setPrefs((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  if (!isVisible) return null;

  return (
    <div
      data-consent-floating="true"
      className="pointer-events-none fixed inset-x-3 bottom-4 z-consent pb-[env(safe-area-inset-bottom,0px)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-[min(28rem,calc(100vw-3rem))]"
    >
      <div className="pointer-events-auto">
        <Notice type="info" title={t('consent.title')}>
          <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
            <div className="min-w-0">
              <p className="break-words text-sm leading-relaxed">{t('consent.description')}</p>
              <p className="mt-2 flex min-w-0 flex-wrap gap-x-2 text-sm">
                <Link to="/cookies" className="font-medium text-accent hover:underline">
                  {t('consent.cookiePolicy')}
                </Link>
                <span aria-hidden="true" className="text-text-tertiary">·</span>
                <Link to="/privacy" className="font-medium text-accent hover:underline">
                  {t('consent.privacyPolicy')}
                </Link>
              </p>
            </div>

            {showDetails && (
              <div className="min-w-0 space-y-1 border-t border-border-subtle pt-3">
                <Toggle
                  label={t('consent.necessaryLabel')}
                  description={t('consent.necessaryDescription')}
                  checked
                  disabled
                  onCheckedChange={() => undefined}
                />
                <Toggle
                  label={t('consent.functionalLabel')}
                  description={t('consent.functionalDescription')}
                  checked={prefs.functional}
                  onCheckedChange={() => toggleCategory('functional')}
                />
                <Toggle
                  label={t('consent.analyticsLabel')}
                  description={t('consent.analyticsDescription')}
                  checked={prefs.analytics}
                  onCheckedChange={() => toggleCategory('analytics')}
                />
              </div>
            )}

            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
              {showDetails ? (
                <>
                  <Button className="min-w-0 flex-1 sm:min-w-[8rem]" variant="secondary" onClick={handleNecessaryOnly}>
                    {t('consent.necessaryOnly')}
                  </Button>
                  <Button className="min-w-0 flex-1 sm:min-w-[8rem]" onClick={handleSavePreferences}>
                    {t('consent.save')}
                  </Button>
                </>
              ) : (
                <>
                  <Button className="min-w-0 flex-1 sm:min-w-[8rem]" onClick={handleAcceptAll}>
                    {t('consent.acceptAll')}
                  </Button>
                  <Button
                    className="min-w-0 flex-1 sm:min-w-[8rem]"
                    variant="secondary"
                    icon={<Info size={14} aria-hidden="true" />}
                    onClick={() => setShowDetails(true)}
                  >
                    {t('consent.customize')}
                  </Button>
                  <Button className="min-w-0 flex-1 sm:min-w-[8rem]" variant="secondary" onClick={handleNecessaryOnly}>
                    {t('consent.necessaryOnly')}
                  </Button>
                </>
              )}
              <Button
                variant="ghost"
                ariaLabel={t('consent.dismiss')}
                icon={<X size={14} aria-hidden="true" />}
                onClick={handleDismiss}
                className="sm:ml-auto sm:flex-none"
              />
            </div>
          </div>
        </Notice>
      </div>
    </div>
  );
});

ConsentBanner.displayName = 'ConsentBanner';

export default ConsentBanner;
