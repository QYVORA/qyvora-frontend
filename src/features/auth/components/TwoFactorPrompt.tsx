import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card } from '@/shared/components/ui/Card';
import Input from '@/shared/components/ui/Input';
import Button from '@/shared/components/ui/Button';
import { useTranslation } from '@/shared/components/dashboard/useTranslation';

interface TwoFactorPromptProps {
  onSubmit: (code: string) => Promise<void>;
  onBack: () => void;
  error?: string;
  busy?: boolean;
}

const CODE_PATTERN = /^\d{6}$/;

const TwoFactorPrompt: React.FC<TwoFactorPromptProps> = ({ onSubmit, onBack, error, busy = false }) => {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const trimmed = code.trim();
    if (!CODE_PATTERN.test(trimmed)) {
      setLocalError(t('auth.twoFactor.wrongCode'));
      return;
    }
    setLocalError('');
    await onSubmit(trimmed);
  };

  const shownError = localError || error || '';

  return (
    <Card className="p-4 sm:p-8">
      <div className="mb-8">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-accent/30 bg-accent/10">
          <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
        </div>
        <h1 className="type-h1 mb-1 font-bold text-text-primary">{t('auth.twoFactor.title')}</h1>
        <p className="type-body-sm">{t('auth.twoFactor.description')}</p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <label htmlFor="login-2fa-code" className="type-label mb-2 block uppercase tracking-[0.12em] text-text-tertiary">
            {t('auth.twoFactor.codeLabel')}
          </label>
          <Input
            id="login-2fa-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            placeholder={t('auth.twoFactor.codePlaceholder')}
            error={shownError || undefined}
            className="text-center font-mono text-lg tracking-[0.4em]"
            autoFocus
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
              setLocalError('');
            }}
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={busy} loading={busy}>
          {t('auth.twoFactor.submit')}
        </Button>
        <Button type="button" variant="ghost" size="lg" className="w-full" disabled={busy} onClick={onBack}>
          {t('auth.twoFactor.back')}
        </Button>
      </form>
    </Card>
  );
};

export default TwoFactorPrompt;
