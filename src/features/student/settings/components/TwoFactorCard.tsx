import React, { useCallback, useEffect, useState } from 'react';
import { Copy, CheckCircle2, Loader2, ShieldCheck, ShieldOff } from 'lucide-react';
import request from '@/core/services/request';
import { useToast } from '@/core/contexts/ToastContext';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import Input from '@/shared/components/ui/Input';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { useTranslation } from '@/shared/components/dashboard/useTranslation';

interface SetupPayload {
  secret?: string;
  otpauthUri?: string;
  qrDataUrl?: string;
}

const CODE_PATTERN = /^\d{6}$/;

const TwoFactorCard: React.FC = () => {
  const { addToast } = useToast();
  const { t } = useTranslation();
  const { copied, copy } = useCopyToClipboard();

  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [setup, setSetup] = useState<SetupPayload | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDisable, setConfirmDisable] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const res = await request.get<{ enabled?: boolean }>('/auth/2fa');
      setEnabled(Boolean(res.data.enabled));
    } catch {
      addToast(t('settings.twoFactor.loadFailed'), 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast, t]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const startSetup = async () => {
    setBusy(true);
    setCodeError('');
    try {
      const res = await request.post<SetupPayload>('/auth/2fa/setup', {});
      setSetup(res.data);
    } catch {
      addToast(t('settings.twoFactor.setupFailed'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const cancelSetup = () => {
    setSetup(null);
    setCode('');
    setCodeError('');
  };

  const submitCode = async (event: React.FormEvent<HTMLFormElement>, action: 'enable' | 'disable') => {
    event.preventDefault();
    if (busy) return;
    const trimmed = code.trim();
    if (!CODE_PATTERN.test(trimmed)) {
      setCodeError(t('auth.twoFactor.wrongCode'));
      return;
    }
    setBusy(true);
    setCodeError('');
    try {
      const res = await request.post<{ enabled?: boolean }>(`/auth/2fa/${action}`, { code: trimmed });
      const nowEnabled = Boolean(res.data.enabled);
      setEnabled(nowEnabled);
      setSetup(null);
      setCode('');
      setConfirmDisable(false);
      addToast(
        nowEnabled ? t('settings.twoFactor.enabled') : t('settings.twoFactor.disabled'),
        'success',
      );
    } catch {
      setCodeError(action === 'enable' ? t('settings.twoFactor.enableFailed') : t('settings.twoFactor.disableFailed'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-4 sm:p-5 md:p-6">
        <div className="flex items-center justify-center py-8" role="status">
          <Loader2 className="w-5 h-5 animate-spin text-accent" aria-hidden="true" />
          <span className="sr-only">{t('settings.twoFactor.loading')}</span>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 sm:p-5 md:p-6">
      <SectionHeader title={t('settings.twoFactor.title')} />
      <p className="type-body-sm mb-5 text-text-secondary">{t('settings.twoFactor.description')}</p>

      <div className="flex items-center gap-3 rounded-lg border border-border-subtle p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
          {enabled ? (
            <ShieldCheck className="w-4 h-4 text-accent" aria-hidden="true" />
          ) : (
            <ShieldOff className="w-4 h-4 text-text-muted" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-medium text-text-primary">
            {enabled ? t('settings.twoFactor.on') : t('settings.twoFactor.off')}
          </div>
          {enabled && (
            <div className="mt-0.5 flex items-center gap-1 text-[12px] font-medium text-accent">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              {t('settings.twoFactor.enabled')}
            </div>
          )}
        </div>
      </div>

      {setup && (
        <div className="mt-5 space-y-4 rounded-lg border border-accent/20 bg-accent/5 p-4">
          <div>
            <p className="mb-1 text-[13px] font-medium text-text-primary">{t('settings.twoFactor.setupTitle')}</p>
            <p className="text-[13px] leading-relaxed text-text-muted">{t('settings.twoFactor.setupDescription')}</p>
          </div>
          {setup.qrDataUrl && (
            <img
              src={setup.qrDataUrl}
              alt={t('settings.twoFactor.setupTitle')}
              className="mx-auto block h-40 w-40 rounded-md border border-border-subtle bg-white p-2"
            />
          )}
          {setup.secret && (
            <div>
              <span className="mb-1.5 block text-[13px] font-medium text-text-muted">{t('settings.twoFactor.secretLabel')}</span>
              <div className="relative">
                <input
                  readOnly
                  value={setup.secret}
                  aria-label={t('settings.twoFactor.secretLabel')}
                  className="w-full rounded-md border border-border-subtle bg-canvas px-4 py-3 pr-12 font-mono text-sm text-text-primary select-all cursor-text outline-none"
                  onFocus={(e) => e.target.select()}
                />
                <button
                  type="button"
                  onClick={() => void copy(setup.secret || '')}
                  aria-label={copied ? 'Copied' : 'Copy setup key'}
                  className="absolute right-2 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center text-text-muted transition-colors hover:text-accent active:scale-95"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4" />}
                  <span role="status" aria-live="polite" className="sr-only">{copied ? 'Copied' : ''}</span>
                </button>
              </div>
            </div>
          )}
          <form onSubmit={(e) => void submitCode(e, 'enable')} className="space-y-3" noValidate>
            <div>
              <label htmlFor="settings-2fa-code" className="mb-1.5 block text-[13px] font-medium text-text-muted">
                {t('settings.twoFactor.confirmLabel')}
              </label>
              <Input
                id="settings-2fa-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder={t('auth.twoFactor.codePlaceholder')}
                value={code}
                error={codeError || undefined}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setCodeError('');
                }}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button type="submit" loading={busy} disabled={busy} className="w-full sm:w-auto">
                {busy ? t('settings.twoFactor.saving') : t('settings.twoFactor.confirmEnable')}
              </Button>
              <Button type="button" variant="ghost" onClick={cancelSetup} disabled={busy} className="w-full sm:w-auto">
                {t('settings.twoFactor.cancel')}
              </Button>
            </div>
          </form>
        </div>
      )}

      {!setup && !enabled && (
        <div className="mt-5">
          <Button onClick={() => void startSetup()} loading={busy} disabled={busy} className="w-full sm:w-auto">
            {t('settings.twoFactor.enable')}
          </Button>
        </div>
      )}

      {!setup && enabled && (
        <div className="mt-5">
          {!confirmDisable ? (
            <Button variant="ghost" onClick={() => setConfirmDisable(true)} disabled={busy} className="w-full sm:w-auto">
              {t('settings.twoFactor.disable')}
            </Button>
          ) : (
            <form onSubmit={(e) => void submitCode(e, 'disable')} className="space-y-3" noValidate>
              <div>
                <label htmlFor="settings-2fa-disable-code" className="mb-1.5 block text-[13px] font-medium text-text-muted">
                  {t('settings.twoFactor.confirmLabel')}
                </label>
                <Input
                  id="settings-2fa-disable-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder={t('auth.twoFactor.codePlaceholder')}
                  value={code}
                  error={codeError || undefined}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setCodeError('');
                  }}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit" loading={busy} disabled={busy} className="w-full sm:w-auto">
                  {busy ? t('settings.twoFactor.saving') : t('settings.twoFactor.disable')}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setConfirmDisable(false);
                    setCode('');
                    setCodeError('');
                  }}
                  disabled={busy}
                  className="w-full sm:w-auto"
                >
                  {t('settings.twoFactor.cancel')}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Card>
  );
};

export default TwoFactorCard;
