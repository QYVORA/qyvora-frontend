import React, { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import request from '@/core/services/request';
import ScrollReveal from '@/shared/components/ScrollReveal';
import Button from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';
import { Card } from '@/shared/components/ui/Card';
import { useTranslation } from '@/shared/components/dashboard/useTranslation';

type NewsletterStatus = 'idle' | 'submitting' | 'success' | 'error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ERROR_ID = 'newsletter-email-error';

const readServerError = (err: unknown): string => {
  if (typeof err !== 'object' || err === null) return '';
  const data = (err as { response?: { data?: { error?: unknown } } }).response?.data;
  return typeof data?.error === 'string' ? data.error : '';
};

const NewsletterBlock: React.FC = () => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<NewsletterStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') || '').trim();
    const companyWebsite = String(formData.get('companyWebsite') || '');

    if (!EMAIL_PATTERN.test(email)) {
      setErrorMessage(t('marketing.newsletter.invalidEmail'));
      setStatus('error');
      return;
    }

    setErrorMessage('');
    setStatus('submitting');

    try {
      await request.post('/public/newsletter', { email, companyWebsite });
      setSubscribedEmail(email);
      setStatus('success');
    } catch (err) {
      const serverMessage = readServerError(err);
      setErrorMessage(
        serverMessage === 'Invalid email address'
          ? t('marketing.newsletter.invalidEmail')
          : t('marketing.newsletter.error'),
      );
      setStatus('error');
    }
  };

  const handleReset = () => {
    setErrorMessage('');
    setSubscribedEmail('');
    setStatus('idle');
  };

  const busy = status === 'submitting';

  return (
    <section className="w-full bg-canvas">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <Card className="p-4 sm:p-6 md:p-10">
            <div className="grid gap-6 md:grid-cols-2 md:items-center md:gap-10">
              <div className="flex min-w-0 flex-col gap-2">
                <p className="type-label uppercase tracking-[0.12em] text-accent">
                  {t('marketing.newsletter.kicker')}
                </p>
                <h2 className="type-h2 break-words text-balance text-text-primary">
                  {t('marketing.newsletter.title')}
                </h2>
                <p className="type-body-sm text-text-secondary">
                  {t('marketing.newsletter.description')}
                </p>
              </div>

              <div className="min-w-0">
                {status === 'success' ? (
                  <div role="status" className="flex flex-col items-start gap-3">
                    <span className="flex h-12 w-12 items-center justify-center">
                      <CheckCircle2 className="h-7 w-7 text-accent" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-bold text-text-primary">
                      {t('marketing.newsletter.successTitle')}
                    </h3>
                    <p className="type-body-sm text-text-secondary">
                      {t('marketing.newsletter.successDescription', { email: subscribedEmail })}
                    </p>
                    <Button type="button" variant="secondary" size="lg" onClick={handleReset}>
                      {t('marketing.newsletter.successReset')}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
                    <label
                      htmlFor="newsletter-email"
                      className="type-label block uppercase tracking-[0.12em] text-text-tertiary"
                    >
                      {t('marketing.newsletter.emailLabel')}
                    </label>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                      <Input
                        id="newsletter-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder={t('marketing.newsletter.emailPlaceholder')}
                        disabled={busy}
                        error={status === 'error'}
                        aria-describedby={status === 'error' ? ERROR_ID : undefined}
                      />
                      <Button
                        type="submit"
                        size="lg"
                        loading={busy}
                        className="w-full sm:w-auto"
                      >
                        {busy ? t('marketing.newsletter.submitting') : t('marketing.newsletter.submit')}
                      </Button>
                    </div>

                    <div className="absolute left-[-9999px]" aria-hidden="true">
                      <label htmlFor="newsletter-company-website">Company website</label>
                      <input
                        id="newsletter-company-website"
                        name="companyWebsite"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    {status === 'error' && (
                      <p
                        id={ERROR_ID}
                        role="alert"
                        className="flex items-start gap-2 type-body-sm text-semantic-danger"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errorMessage}</span>
                      </p>
                    )}

                    {busy && (
                      <p role="status" className="sr-only">
                        {t('marketing.newsletter.submitting')}
                      </p>
                    )}

                    <p className="type-meta text-text-muted">
                      {t('marketing.newsletter.privacyNote')}
                    </p>
                  </form>
                )}
              </div>
            </div>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default NewsletterBlock;
