import React from 'react';
import { CalendarDays, CheckCircle2, Wallet } from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import ProgrammeCtaCard from '@/features/marketing/components/programmes/ProgrammeCtaCard';
import QoseRegistrationForm from '@/features/marketing/components/bootcamp/QoseRegistrationForm';
import { BOOTCAMPS, getQoseRegistrationState } from '@/features/marketing/content/bootcampData';
import type { QosePricing } from '@/features/marketing/content/qosePricing';

const QOSE = BOOTCAMPS.qose;

const QOSE_COHORT_DETAILS = [
  'Published registration deadline: 14 December 2026 (grace period open)',
  'Classes began 1 December 2026',
  'Three months, delivered online',
  'Kali Linux, VMs and containerized labs',
  'Prerequisite: Hacker Protocol Bootcamp',
];

interface QoseEnrolmentPanelProps {
  registration: ReturnType<typeof getQoseRegistrationState>;
  pricing: QosePricing;
}

const QoseEnrolmentPanel: React.FC<QoseEnrolmentPanelProps> = ({ registration, pricing }) => {
  const firstInstalmentAmount = pricing.instalments.at(0)?.amount ?? 'GH₵300';
  const secondInstalmentAmount = pricing.instalments.at(1)?.amount ?? 'GH₵250';
  const thirdInstalmentAmount = pricing.instalments.at(2)?.amount ?? 'GH₵250';

  return (
    <section aria-labelledby="qose-enrolment-title" className="space-y-6">
      <div className="mb-6 md:mb-8">
        <span className="block text-kicker font-bold uppercase tracking-[0.12em] text-accent">
          Tuition and dates
        </span>
        <h2
          id="qose-enrolment-title"
          className="type-h2 mt-2 font-bold tracking-tight text-text-primary"
        >
          Full payment or three instalments
        </h2>
        <p className="mt-2 max-w-prose text-sm leading-7 text-text-secondary md:text-base">
          {`The published registration deadline was 14 December 2026 at 23:59 GMT; a grace period is open. Classes began 1 December. Pay the full ${pricing.totalLabel} or start with ${firstInstalmentAmount}, then ${secondInstalmentAmount} in month 2 and ${thirdInstalmentAmount} in month 3. A seat is confirmed only after the payment is verified on our server.`}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {pricing.instalments.map((instalment) => (
          <Card key={instalment.month} className="flex flex-col gap-3 p-[var(--app-card-pad)]">
            <div className="flex items-center justify-between gap-3">
              <span className="type-label uppercase tracking-[0.12em] text-text-tertiary">
                {instalment.month}
              </span>
              <Wallet className="h-5 w-5 text-accent" aria-hidden="true" />
            </div>
            <p className="text-3xl font-bold tracking-tight text-text-primary">{instalment.amount}</p>
            <p className="type-body-sm text-text-secondary">{instalment.note}</p>
          </Card>
        ))}
      </div>

      <Card className="flex flex-col gap-5 p-[var(--app-card-pad)] md:flex-row md:items-start md:gap-8 md:p-8">
        <div className="min-w-0 flex-1">
          <span className="block text-kicker font-bold uppercase tracking-[0.12em] text-accent">
            Total tuition
          </span>
          <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary">{pricing.totalLabel}</p>
          <p className="type-body-sm mt-2 text-text-secondary">
            Choose full payment or the three-instalment plan in the form below. Pay securely through Paystack; your seat is confirmed once the first transaction is verified.
          </p>
        </div>
        <div className="w-full rounded-md border border-border-subtle bg-surface-raised p-4 md:max-w-md">
          <div className="mb-3 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="type-label uppercase tracking-[0.12em] text-text-tertiary">
              Cohort details
            </span>
          </div>
          <ul className="flex flex-col gap-2">
            {QOSE_COHORT_DETAILS.map((detail) => (
              <li key={detail} className="flex gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span className="type-body-sm text-text-secondary">{detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <ProgrammeCtaCard
        kicker="Enrolment"
        title={
          registration.status === 'closed'
            ? 'Registration closed'
            : registration.gracePeriod
              ? 'QOSE Cohort 1 · Registration grace period'
              : 'QOSE Cohort 1 · Classes began 1 December 2026'
        }
        description={
          registration.status === 'open'
            ? `The published deadline has passed, but the grace period is open. Register and pay ${pricing.totalLabel} in full, or start with ${firstInstalmentAmount} and pay ${secondInstalmentAmount} in each of the next two months. Your seat is confirmed after the first payment is verified.`
            : registration.status === 'pre-registration'
              ? 'Registration details will be announced on this page and in the QOSE community group. Classes began 1 December 2026.'
              : 'The published registration window has closed. Contact the QOSE team about a future cohort.'
        }
      >
        {registration.status === 'open' ? (
          <QoseRegistrationForm
            bootcampId="qose"
            source="qose_page"
            submitLabel="Continue to secure payment"
            plans={pricing.planOptions}
          />
        ) : null}
        <Button href={QOSE.whatsappUrl} external variant="secondary" className="mt-3 text-sm">
          Join the QOSE WhatsApp group
        </Button>
        <Button to="/qose/payment/callback" variant="ghost" className="mt-2 text-sm">
          Already paid? Recover your receipt
        </Button>
      </ProgrammeCtaCard>
    </section>
  );
};

export default QoseEnrolmentPanel;
