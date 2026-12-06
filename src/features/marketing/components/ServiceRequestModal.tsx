import React, { useEffect, useState } from 'react';
import { Send, Building2, Globe, Phone, User as UserIcon } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import request from '@/core/services/request';
import { Dialog, DialogContent } from '@/shared/components/ui/Dialog';
import Button from '@/shared/components/ui/Button';
import { Field, InlineAlert, Input, Textarea } from '@/shared/components/ui';

const SERVICE_REQUEST_MODAL_EVENT = 'qyvora:open-service-request-modal';

export function openServiceRequestModal(packageTier?: string) {
  window.dispatchEvent(new CustomEvent(SERVICE_REQUEST_MODAL_EVENT, { detail: { packageTier } }));
}

const ServiceRequestModalHost: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [packageTier, setPackageTier] = useState<string | undefined>();

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setPackageTier(detail?.packageTier);
      setOpen(true);
    };
    window.addEventListener(SERVICE_REQUEST_MODAL_EVENT, handleOpen);
    return () => window.removeEventListener(SERVICE_REQUEST_MODAL_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setPackageTier(undefined);
    }
  }, [open]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');

    try {
      const formData = new FormData(event.currentTarget);
      await request.post('/public/service-request', {
        name: formData.get('name'),
        email: formData.get('email'),
        businessName: formData.get('businessName'),
        phone: formData.get('phone'),
        websiteUrl: formData.get('websiteUrl'),
        message: formData.get('message'),
        packageTier: packageTier || 'Standard Inquiry',
      });
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        title={"Request Assessment"}
        description={packageTier ? `Inquiry for ${packageTier}` : "Describe your needs and we'll get back to you."}
        maxWidth="max-w-2xl"
      >
        {status === 'sent' ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface py-10 px-6 gap-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center">
              <IconCheck size={28} className="text-accent" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">{"Request received"}</h3>
            <p className="text-sm text-text-muted">
              {"Your request has been received. We'll contact you shortly."}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-secondary text-xs !py-2 !px-5 mt-2"
            >
              {"Close"}
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-border-subtle bg-surface p-4 sm:p-6 space-y-5">
            <div className="rounded-lg border border-border-subtle bg-surface-raised px-4 py-3">
              <p className="text-xs font-mono leading-relaxed text-text-secondary">
                {packageTier
                  ? <>{"Assessment requested for "}<span className="font-bold text-accent">{packageTier}</span>{"."}</>
                  : "Describe your needs and we'll get back to you."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Full Name */}
                <div className="space-y-2">
                  <label htmlFor="sr-name" className="type-label block uppercase tracking-[0.12em] text-text-tertiary">
                    {"Full Name"}
                  </label>
                  <Input
                    id="sr-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Alhassan Boateng"
                    icon={<UserIcon className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-2">
                  <label htmlFor="sr-email" className="type-label block uppercase tracking-[0.12em] text-text-tertiary">
                    {"Email Address"}
                  </label>
                  <Input
                    id="sr-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    placeholder="operations@yourcompany.africa"
                    icon={<Send className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>

                {/* Business Name */}
                <div className="space-y-2">
                  <label htmlFor="sr-business" className="type-label block uppercase tracking-[0.12em] text-text-tertiary">
                    {"Business Name"}
                  </label>
                  <Input
                    id="sr-business"
                    name="businessName"
                    type="text"
                    autoComplete="organization"
                    placeholder="QYVORA Africa"
                    icon={<Building2 className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-2">
                  <label htmlFor="sr-phone" className="type-label block uppercase tracking-[0.12em] text-text-tertiary">
                    {"Phone Number"}
                  </label>
                  <Input
                    id="sr-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+233 00 000 0000"
                    icon={<Phone className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>
              </div>

              {/* Website URL */}
              <div className="space-y-2">
                <label htmlFor="sr-website" className="type-label block uppercase tracking-[0.12em] text-text-tertiary">
                  {"Website URL"}
                </label>
                <Input
                  id="sr-website"
                  name="websiteUrl"
                  type="url"
                  inputMode="url"
                  placeholder="https://your-application.com"
                  icon={<Globe className="h-4 w-4" aria-hidden="true" />}
                />
              </div>

              {/* Message / Notes */}
              <Field label={"Optional notes / message"}>
                <Textarea
                  id="sr-message"
                  name="message"
                  rows={4}
                  placeholder="Describe your project scope, timeline, or any specific security concerns..."
                />
              </Field>

              {status === 'error' && (
                <InlineAlert variant="danger">
                  {"Failed to send request. Please try again."}
                </InlineAlert>
              )}

              <Button
                type="submit"
                size="lg"
                loading={status === 'sending'}
                className="w-full"
                icon={status === 'sending' ? undefined : <Send className="h-4 w-4" />}
              >
                {status === 'sending' ? "Transmitting..." : "Submit Request"}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestModalHost;
