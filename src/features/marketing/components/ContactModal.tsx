import React, { useEffect, useState } from 'react';
import { Mail, Send, MessageSquare, User } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import request from '@/core/services/request';
import { Dialog, DialogContent } from '@/shared/components/ui/Dialog';
import Button from '@/shared/components/ui/Button';
import { Field, InlineAlert, Input, Textarea } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { SITE_CONFIG } from '../content/siteConfig';

const CONTACT_MODAL_EVENT = 'qyvora:open-contact-modal';

export function openContactModal() {
  window.dispatchEvent(new Event(CONTACT_MODAL_EVENT));
}

type ContactTriggerProps = {
  children: React.ReactNode;
  className?: string;
  activeClassName?: string;
  isActive?: boolean;
  onOpen?: () => void;
  type?: 'button' | 'link';
};

export const ContactTrigger: React.FC<ContactTriggerProps> = ({
  children,
  className,
  activeClassName,
  isActive = false,
  onOpen,
  type = 'button',
}) => {
  const handleOpen = () => {
    onOpen?.();
    openContactModal();
  };

  if (type === 'link') {
    return (
      <a
        href="#"
        onClick={(event) => {
          event.preventDefault();
          handleOpen();
        }}
        className={cn(className, isActive && activeClassName)}
        aria-current={isActive ? 'page' : undefined}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      className={cn(className, isActive && activeClassName)}
      aria-current={isActive ? 'page' : undefined}
    >
      {children}
    </button>
  );
};

type ContactType = 'student' | 'business';

const ContactModalHost: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [contactType, setContactType] = useState<ContactType>('student');

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener(CONTACT_MODAL_EVENT, handleOpen);
    return () => window.removeEventListener(CONTACT_MODAL_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setContactType('student');
    }
  }, [open]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');

    try {
      const formData = new FormData(event.currentTarget);
      await request.post('/public/contact', {
        name: formData.get('name'),
        email: formData.get('email'),
        subject: `[${contactType === 'student' ? 'Student' : 'Business'}] Contact Form Inquiry`,
        message: formData.get('message'),
      });
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        title={"Contact"}
        description={"Send a message to the QYVORA operations desk."}
        maxWidth="max-w-xl"
        className="max-h-[calc(100svh-2rem)] overflow-y-auto"
      >
        {status === 'sent' ? (
          <div className="flex flex-col items-center justify-center py-12 gap-5 text-center">
            <div className="flex h-16 w-16 items-center justify-center">
              <IconCheck size={32} className="text-accent" />
            </div>
            <h3 className="text-xl font-bold text-text-primary">{"Message sent"}</h3>
            <p className="text-sm text-text-muted max-w-md leading-relaxed break-words">
              {"Thank you for reaching out. We'll get back to you within 24-48 hours."}
            </p>
            <Button type="button" variant="primary" onClick={() => setStatus('idle')} className="mt-2">
              {"Send another"}
            </Button>
          </div>
        ) : (
          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {/* Contact Type Toggle */}
            <div className="flex items-center justify-between gap-3 pb-4">
              <span className="type-label text-text-muted">{"Category"}</span>
              <div className="flex w-full gap-2 md:w-60">
                <Button
                  type="button"
                  size="sm"
                  variant={contactType === 'student' ? 'primary' : 'secondary'}
                  aria-pressed={contactType === 'student'}
                  className="flex-1"
                  onClick={() => setContactType('student')}
                >
                  {"Student"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={contactType === 'business' ? 'primary' : 'secondary'}
                  aria-pressed={contactType === 'business'}
                  className="flex-1"
                  onClick={() => setContactType('business')}
                >
                  {"Business"}
                </Button>
              </div>
            </div>

            {/* Name Field */}
            <Field
              label={
                <span className="inline-flex items-center gap-2">
                  <User className="h-3 w-3" />
                  {"Your Name"}
                </span>
              }
            >
              <Input
                name="name"
                type="text"
                required
                minLength={2}
                placeholder="John Doe"
              />
            </Field>

            {/* Email Field */}
            <Field
              label={
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  {"Your Email"}
                </span>
              }
            >
              <Input
                name="email"
                type="email"
                required
                placeholder="your.email@example.com"
              />
            </Field>

            {/* Message Field */}
            <Field
              label={
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="h-3 w-3" />
                  {"Message"}
                </span>
              }
            >
              <Textarea
                name="message"
                rows={6}
                required
                placeholder={contactType === 'student' 
                  ? "Describe your question or issue. Include any relevant details like bootcamp name, challenge ID, or error messages..."
                  : "Tell us about your security needs. Include information about your organization, services you're interested in, and any specific requirements..."}
              />
            </Field>

            {/* Error Message */}
            {status === 'error' && (
              <InlineAlert variant="danger">
                {"Failed to send message. Please try again or email us directly at "}
                {SITE_CONFIG.contact.opsEmail}
              </InlineAlert>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              loading={status === 'sending'}
              className="w-full !font-bold !tracking-[0.1em] !px-8 !py-4 !text-sm gap-3"
            >
              {status === 'sending' ? (
                "Sending Message..."
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  {"Send Message"}
                </>
              )}
            </Button>


          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ContactModalHost;
