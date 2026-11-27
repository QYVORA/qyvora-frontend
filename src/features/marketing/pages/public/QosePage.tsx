import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, Clock, Wallet } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import { LearningCard } from '@/shared/components/learning/LearningCard';
import ScrollReveal from '@/shared/components/ScrollReveal';
import BootcampFacts, { BootcampLogo } from '@/features/marketing/components/bootcamp/BootcampFacts';
import ProgrammeHeroCard from '@/features/marketing/components/programmes/ProgrammeHeroCard';
import ProgrammeCtaCard from '@/features/marketing/components/programmes/ProgrammeCtaCard';
import QoseRegistrationForm from '@/features/marketing/components/bootcamp/QoseRegistrationForm';
import { BOOTCAMPS, getQoseRegistrationState } from '@/features/marketing/content/bootcampData';
import {
  FALLBACK_QOSE_PRICING,
  buildQosePricing,
  type QosePricing,
} from '@/features/marketing/content/qosePricing';
import { getQoseInfo } from '@/features/qose/services/qose.service';
import { QOSE_BOOTCAMP_CONFIG } from '@/features/student/constants/learningStructure';
import qoseHeaderBg from '@/assets/backgrounds/qose-header.webp';

const QOSE = BOOTCAMPS.qose;

const QOSE_COHORT_DETAILS = [
  'Published registration deadline: 14 December 2026 (grace period open)',
  'Classes began 1 December 2026',
  'Three months, delivered online',
  'Kali Linux, VMs and containerized labs',
  'Prerequisite: Hacker Protocol Bootcamp',
];

/**
 * QOSE — QYVORA Offensive Security Engineer Bootcamp.
 *
 * Programme facts, phases and audience come from the QOSE programme
 * documentation. Cohort 1 registration is date-gated in UTC and the public
 * form starts a Paystack checkout; the seat is confirmed only after the first
 * payment is verified server-side.
 * Cohort dates are reported from the published window; registration is open
 * through an explicit grace period.
 *
 * Structure mirrors `/hpb`: the same hero card, facts strip, phase cards,
 * room index, ethics card and mapped CTA card, using QOSE content throughout.
 */
const QosePage = () => {
  const phases = QOSE_BOOTCAMP_CONFIG.phases;

  const scrollToRooms = (anchorId: string) => () => {
    document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Refresh the CTA state while the page remains open across a boundary.
  const [registration, setRegistration] = useState(() => getQoseRegistrationState());
  const [pricing, setPricing] = useState<QosePricing>(FALLBACK_QOSE_PRICING);

  useEffect(() => {
    const timer = window.setInterval(() => setRegistration(getQoseRegistrationState()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getQoseInfo()
      .then((info) => {
        if (!cancelled) setPricing(buildQosePricing(info));
      })
      .catch(() => {
        // Keep the canonical fallback prices when the catalogue is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const firstInstalmentAmount = pricing.instalments.at(0)?.amount ?? 'GH₵300';
  const secondInstalmentAmount = pricing.instalments.at(1)?.amount ?? 'GH₵250';
  const thirdInstalmentAmount = pricing.instalments.at(2)?.amount ?? 'GH₵250';

  return (
    <div className="w-full bg-canvas">
      <SEO
        title="Offensive Security Engineer Bootcamp (QOSE) | QYVORA"
        description="QOSE is a 3-month, practical-first online bootcamp that turns Hacker Protocol Bootcamp graduates into entry-level offensive-security practitioners."
        breadcrumbName="QOSE"
      />
      <PublicContainer className="pb-20 pt-24 md:pb-24 md:pt-28 lg:pt-32">
        <ProgrammeHeroCard
          headingId="qose-hero-title"
          background={qoseHeaderBg}
          mark={<BootcampLogo bootcamp={QOSE} size="sm" />}
          kicker={"QYVORA · Bootcamp"}
          status={
            <>
              <Badge
                variant={registration.status === 'open' && !registration.gracePeriod ? 'success' : 'warning'}
                size="md"
              >
                {registration.status === 'open' && !registration.gracePeriod
                  ? <CheckCircle2 className="mr-1.5 h-3 w-3" aria-hidden="true" />
                  : <Clock className="mr-1.5 h-3 w-3" aria-hidden="true" />}
                {registration.statusLabel}
              </Badge>
              <span className="type-meta text-text-muted">{`${QOSE.acronym} · ${QOSE.name}`}</span>
            </>
          }
          title={QOSE.name}
          description={QOSE.tagline}
          meta={
            <p className="type-body-sm max-w-2xl text-text-secondary">{registration.statusNote}</p>
          }
          actions={
            <>
              {registration.status === 'closed' ? (
                <Button
                  href={QOSE.whatsappUrl}
                  external
                  size="lg"
                  trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  {"Ask about the next cohort"}
                </Button>
              ) : (
                <Button
                  href="#qose-enrol"
                  size="lg"
                  trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  {registration.ctaLabel}
                </Button>
              )}
              <Button to="/hpb" variant="secondary" size="lg">
                {"Prerequisite: HPB"}
              </Button>
            </>
          }
        />

        <div className="mt-4 md:mt-5">
          <BootcampFacts facts={QOSE.facts} />
        </div>

        <ScrollReveal>
          <section aria-labelledby="qose-tuition-title" className="mt-14 md:mt-20">
            <div className="mb-6 md:mb-8">
              <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                {"Tuition & dates"}
              </span>
              <h2
                id="qose-tuition-title"
                className="type-h2 mt-2 font-bold tracking-tight text-text-primary"
              >
                {"Full payment or three instalments."}
              </h2>
              <p className="type-body mt-3 max-w-2xl text-text-secondary">
                {`The published registration deadline was 14 December 2026 at 23:59 GMT; a grace period is open. Classes began 1 December. Pay the full ${pricing.totalLabel} or start with ${firstInstalmentAmount}, then ${secondInstalmentAmount} in month 2 and ${thirdInstalmentAmount} in month 3. A seat is confirmed only after the payment is verified on our server.`}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {pricing.instalments.map((instalment) => (
                <Card key={instalment.month} className="flex flex-col gap-3 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="type-label uppercase tracking-[0.12em] text-text-tertiary">
                      {instalment.month}
                    </span>
                    <Wallet className="h-5 w-5 text-accent" aria-hidden="true" />
                  </div>
                  <p className="text-3xl font-bold tracking-tight text-text-primary">
                    {instalment.amount}
                  </p>
                  <p className="type-body-sm text-text-secondary">{instalment.note}</p>
                </Card>
              ))}
            </div>

            <Card className="mt-4 flex flex-col gap-5 p-6 md:flex-row md:items-start md:gap-8 md:p-8">
              <div className="max-w-xl">
                <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                  {"Total tuition"}
                </span>
                <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary">
                  {pricing.totalLabel}
                </p>
                <p className="type-body-sm mt-2 text-text-secondary">
                  {"Choose full payment or the three-instalment plan in the form below. Pay securely through Paystack; your seat is confirmed once the first transaction is verified. Instalment payers can pay the next amount from the confirmation page."}
                </p>
              </div>
              <div className="w-full max-w-md rounded-md border border-border-subtle bg-surface-raised p-4">
                <div className="mb-3 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span className="type-label uppercase tracking-[0.12em] text-text-tertiary">
                    {"Cohort details"}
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
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section aria-labelledby="qose-overview-title" className="mt-14 md:mt-20">
            <div className="mb-6 md:mb-8">
              <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                {"What it is"}
              </span>
              <h2
                id="qose-overview-title"
                className="type-h2 mt-2 font-bold tracking-tight text-text-primary"
              >
                {"From foundation to structured assessment work"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
              <Card className="flex flex-col gap-3 p-6 md:p-8">
                <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                  {"Overview"}
                </span>
                <p className="type-body text-text-secondary">{QOSE.overview}</p>
              </Card>
              <Card className="flex flex-col gap-3 p-6 md:p-8">
                <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                  {"Who it is for"}
                </span>
                <p className="type-body text-text-secondary">{QOSE.audience}</p>
              </Card>
            </div>

            <Card className="mt-4 flex flex-col gap-4 p-6 md:p-8">
              <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                {"What it covers"}
              </span>
              <ul className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
                {QOSE.covers.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                    <span className="type-body-sm text-text-secondary">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section aria-labelledby="qose-phases-title" className="mt-14 md:mt-20">
            <div className="mb-6 md:mb-8">
              <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                {"The curriculum"}
              </span>
              <h2
                id="qose-phases-title"
                className="type-h2 mt-2 font-bold tracking-tight text-text-primary"
              >
                {"Six phases, twelve modules, forty-seven rooms"}
              </h2>
              <p className="type-body mt-3 max-w-2xl text-text-secondary">
                {"Pick a phase to jump straight to its rooms below. The same engagement cycle repeats at increasing depth — reconnaissance, enumeration, attack surface, validation, exploitation, privilege escalation, lateral movement, evidence and report."}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {phases.map((phase, index) => {
                const rooms = phase.rooms;
                const minutes = rooms.reduce((sum, room) => sum + (room.estimatedMinutes || 0), 0);
                const hours = Math.max(1, Math.round((minutes / 60) * 10) / 10);
                return (
                  <LearningCard
                    key={phase.id}
                    type="bootcamp"
                    onClick={scrollToRooms(`qose-rooms-${phase.id}`)}
                    badge={
                      <span className="flex h-14 w-14 items-center justify-center rounded-md border border-accent/20 bg-accent/10 font-mono text-lg font-bold text-accent">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    }
                    title={phase.title}
                    duration={`${hours}h`}
                    lessonsCount={rooms.length}
                    actionLabel={"Rooms"}
                    className="min-h-[240px]"
                  />
                );
              })}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section aria-labelledby="qose-rooms-heading" className="mt-14 md:mt-20">
            <div className="mb-6 md:mb-8">
              <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                {"Room index"}
              </span>
              <h2
                id="qose-rooms-heading"
                className="type-h2 mt-2 font-bold tracking-tight text-text-primary"
              >
                {"Rooms by phase"}
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              {phases.map((phase) => (
                <Card
                  key={phase.id}
                  id={`qose-rooms-${phase.id}`}
                  className="scroll-mt-24 overflow-hidden p-0"
                >
                  <div className="flex min-h-[56px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 md:px-7">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="type-label shrink-0 uppercase tracking-[0.12em] text-text-tertiary">
                        {`Phase ${phase.id.replace('phase', '')}`}
                      </span>
                      <span className="text-sm font-bold tracking-tight text-text-primary md:text-base">
                        {phase.title}
                      </span>
                    </span>
                    <span className="type-meta shrink-0">
                      {`${phase.rooms.length} rooms`}
                    </span>
                  </div>

                  <ul className="border-t border-border-subtle">
                    {phase.rooms.map((room) => (
                      <li
                        key={room.id}
                        className="flex flex-col gap-1 border-b border-border-subtle px-5 py-4 last:border-b-0 md:flex-row md:items-baseline md:gap-6 md:px-7"
                      >
                        <span className="type-label shrink-0 text-accent md:w-28">
                          {`Room ${room.id}`}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-text-primary">
                            {room.title}
                          </span>
                          {room.moduleTitle && (
                            <span className="type-meta mt-1 block text-text-tertiary">
                              {room.moduleTitle}
                            </span>
                          )}
                          {room.overview && (
                            <span className="type-body-sm mt-1 block text-text-muted">
                              {room.overview}
                            </span>
                          )}
                        </span>
                        <span className="type-meta shrink-0 md:w-24 md:text-right">
                          {room.estimatedMinutes ? `${room.estimatedMinutes}m` : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section aria-labelledby="qose-ethics-title" className="mt-14 md:mt-20">
            <div className="mb-6 md:mb-8">
              <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                {"Ground rules"}
              </span>
              <h2
                id="qose-ethics-title"
                className="type-h2 font-bold tracking-tight text-text-primary"
              >
                {"Authorized work only"}
              </h2>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:gap-5">
              <Card className="flex flex-col gap-4 p-6 md:p-8">
                <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
                  {"Ethics & responsibility"}
                </span>
                <ul className="flex flex-col gap-3">
                  {QOSE.ethics.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <span className="type-body-sm text-text-secondary">{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="type-body-sm border-t border-border-subtle pt-4 text-text-muted">
                  All assessment work is carried out inside written authorization and agreed
                  rules of engagement. No testing without written authorization.
                </p>
              </Card>

              <div id="qose-enrol" className="scroll-mt-24">
                <ProgrammeCtaCard
                  kicker={"Enrolment"}
                  title={
                    registration.status === 'closed'
                      ? "Registration closed"
                      : registration.gracePeriod
                        ? "QOSE Cohort 1 · Registration grace period"
                        : "QOSE Cohort 1 · Classes began 1 December 2026"
                  }
                  description={registration.status === 'open'
                    ? `The published deadline has passed, but the grace period is open. Register and pay ${pricing.totalLabel} in full, or start with ${firstInstalmentAmount} and pay ${secondInstalmentAmount} in each of the next two months. Your seat is confirmed after the first payment is verified.`
                    : registration.status === 'pre-registration'
                      ? "Registration details will be announced on this page and in the QOSE community group. Classes began 1 December 2026."
                      : "The published registration window has closed. Contact the QOSE team about a future cohort."}
                >
                  {registration.status === 'open' ? (
                    <QoseRegistrationForm
                      bootcampId="qose"
                      source="qose_page"
                      submitLabel="Continue to secure payment"
                      plans={pricing.planOptions}
                    />
                  ) : null}
                  <Button
                    href={QOSE.whatsappUrl}
                    external
                    variant="secondary"
                    className="mt-3 text-sm"
                  >
                    {"Join the QOSE WhatsApp group"}
                  </Button>
                  <Button
                    to="/qose/payment/callback"
                    variant="ghost"
                    className="mt-2 text-sm"
                  >
                    {"Already paid? Recover your receipt"}
                  </Button>
                </ProgrammeCtaCard>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </PublicContainer>
    </div>
  );
};

export default QosePage;
