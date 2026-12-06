import React from 'react';
import { ChevronDown } from 'lucide-react';
import BootcampFacts, { BootcampLogo } from '@/features/marketing/components/bootcamp/BootcampFacts';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import ScrollReveal from '@/shared/components/ScrollReveal';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import { Card } from '@/shared/components/ui/Card';
import { LearningCard } from '@/shared/components/learning/LearningCard';
import type { Bootcamp } from '@/features/marketing/content/bootcampData';
import type { BootcampPageCopy } from '@/features/marketing/content/bootcampPageContent';
import type { LearningPhaseMeta } from '@/features/student/constants/learningStructure';

export interface BootcampPageCtaConfig {
  label: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

interface BootcampPageTemplateProps {
  bootcamp: Bootcamp;
  copy: BootcampPageCopy;
  learningPhases: LearningPhaseMeta[];
  heroStatus: React.ReactNode;
  heroMeta?: React.ReactNode;
  heroActions: React.ReactNode;
  finalCtaPrimary: BootcampPageCtaConfig;
  enrolment?: React.ReactNode;
  enrolmentId?: string;
  className?: string;
}

interface SectionHeadingProps {
  id: string;
  kicker: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
}

const SectionHeading: React.FC<SectionHeadingProps> = ({ id, kicker, title, description }) => (
  <div className="mb-6 md:mb-8">
    <span className="block text-kicker font-bold uppercase tracking-[0.12em] text-accent">
      {kicker}
    </span>
    <h2 id={id} className="type-h2 mt-2 font-bold tracking-tight text-text-primary">
      {title}
    </h2>
    {description && (
      <p className="mt-2 max-w-prose text-sm leading-7 text-text-secondary md:text-base">
        {description}
      </p>
    )}
  </div>
);

const roomLabel = (id: string) => (/^room\d+$/i.test(id) ? id.replace('room', 'Room ') : id);

const BootcampPageTemplate: React.FC<BootcampPageTemplateProps> = ({
  bootcamp,
  copy,
  learningPhases,
  heroStatus,
  heroMeta,
  heroActions,
  finalCtaPrimary,
  enrolment,
  enrolmentId,
  className,
}) => {
  const scrollToRooms = (anchorId: string) => () => {
    document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={className ?? 'w-full bg-canvas'}>
      <PublicHeroBand
        kicker={bootcamp.acronym}
        mark={<BootcampLogo bootcamp={bootcamp} size="sm" />}
        heroArtSrc={bootcamp.logo}
        status={heroStatus}
        title={bootcamp.name}
        description={bootcamp.tagline}
        meta={heroMeta}
        actions={heroActions}
        titleId={`${bootcamp.id}-hero-title`}
        id="hero"
      />

      <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
        <section id="credibility" aria-label="Programme facts">
          <BootcampFacts facts={bootcamp.facts} />
        </section>

        <ScrollReveal>
          <section id="primary-content" aria-labelledby={`${bootcamp.id}-overview-title`}>
            <SectionHeading
              id={`${bootcamp.id}-overview-title`}
              kicker={copy.overview.kicker}
              title={copy.overview.title}
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
              <Card className="flex flex-col gap-3 p-[var(--app-card-pad)] md:p-8">
                <span className="block text-kicker font-bold uppercase tracking-[0.12em] text-accent">
                  {copy.overview.whatItIs}
                </span>
                <p className="type-body text-text-secondary">{bootcamp.overview}</p>
              </Card>
              <Card className="flex flex-col gap-3 p-[var(--app-card-pad)] md:p-8">
                <span className="block text-kicker font-bold uppercase tracking-[0.12em] text-accent">
                  {copy.overview.whoItIsFor}
                </span>
                <p className="type-body text-text-secondary">{bootcamp.audience}</p>
              </Card>
            </div>
            <Card className="mt-4 flex flex-col gap-4 p-[var(--app-card-pad)] md:p-8">
              <span className="block text-kicker font-bold uppercase tracking-[0.12em] text-accent">
                {copy.overview.whatItCovers}
              </span>
              <ul className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
                {bootcamp.covers.map((item) => (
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
          <section id="supporting-content" className="space-y-12 md:space-y-16">
            <div aria-labelledby={`${bootcamp.id}-curriculum-title`}>
              <SectionHeading
                id={`${bootcamp.id}-curriculum-title`}
                kicker={copy.curriculum.kicker}
                title={copy.curriculum.title}
                description={copy.curriculum.description}
              />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {learningPhases.map((phase, index) => {
                  const minutes = phase.rooms.reduce(
                    (sum, room) => sum + (room.estimatedMinutes ?? 0),
                    0,
                  );
                  const hours = Math.max(1, Math.round((minutes / 60) * 10) / 10);
                  return (
                    <LearningCard
                      key={phase.id}
                      type="bootcamp"
                      title={phase.title}
                      description={bootcamp.phases[index]?.summary}
                      image={bootcamp.logo}
                      imageAlt={`${bootcamp.name} artwork`}
                      heroArtSrc={bootcamp.logo}
                      onClick={scrollToRooms(`${bootcamp.id}-rooms-${phase.id}`)}
                      badgeText={`Phase ${index + 1}`}
                      duration={`${hours}h`}
                      lessonsCount={phase.rooms.length}
                      actionLabel={copy.curriculum.action}
                      className="min-h-[240px]"
                    />
                  );
                })}
              </div>
            </div>

            <div aria-labelledby={`${bootcamp.id}-rooms-title`}>
              <SectionHeading id={`${bootcamp.id}-rooms-title`} kicker={copy.rooms.kicker} title={copy.rooms.title} />
              <div className="flex flex-col gap-4">
                {learningPhases.map((phase, index) => (
                  <Card
                    key={phase.id}
                    id={`${bootcamp.id}-rooms-${phase.id}`}
                    className="scroll-mt-24 overflow-hidden p-0"
                  >
                    <div className="flex min-h-[56px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 md:px-7">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="type-label shrink-0 uppercase tracking-[0.12em] text-text-tertiary">
                          {`Phase ${index + 1}`}
                        </span>
                        <span className="text-sm font-bold tracking-tight text-text-primary md:text-base">
                          {phase.title}
                        </span>
                      </span>
                      <span className="type-meta shrink-0">{`${phase.rooms.length} rooms`}</span>
                    </div>
                    <ul className="border-t border-border-subtle">
                      {phase.rooms.map((room) => (
                        <li
                          key={room.id}
                          className="flex flex-col gap-1 border-b border-border-subtle px-5 py-4 last:border-b-0 md:flex-row md:items-baseline md:gap-6 md:px-7"
                        >
                          <span className="type-label shrink-0 text-accent md:w-28">
                            {roomLabel(room.id)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-text-primary">{room.title}</span>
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
            </div>

            {enrolment && <div id={enrolmentId}>{enrolment}</div>}

            <div aria-labelledby={`${bootcamp.id}-ethics-title`}>
              <SectionHeading
                id={`${bootcamp.id}-ethics-title`}
                kicker="Ground rules"
                title="Authorized work only"
              />
              <Card className="p-[var(--app-card-pad)] md:p-8">
                <ul className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
                  {bootcamp.ethics.map((item) => (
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
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section id="faq" aria-labelledby={`${bootcamp.id}-faq-title`}>
            <SectionHeading
              id={`${bootcamp.id}-faq-title`}
              kicker={copy.faq.kicker}
              title={copy.faq.title}
            />
            <Card className="overflow-hidden p-0">
              {copy.faq.items.map((item, index) => (
                <details
                  key={item.question}
                  className="group border-b border-border-subtle px-5 py-4 last:border-b-0 md:px-6"
                  open={index === 0}
                >
                  <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-text-primary marker:content-none">
                    {item.question}
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-text-muted transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="type-body-sm mt-3 max-w-3xl text-text-secondary">{item.answer}</p>
                </details>
              ))}
            </Card>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section id="related-products" aria-labelledby={`${bootcamp.id}-related-title`}>
            <SectionHeading
              id={`${bootcamp.id}-related-title`}
              kicker={copy.related.kicker}
              title={copy.related.title}
              description={copy.related.description}
            />
            <div className="grid gap-4 md:grid-cols-3">
              {copy.related.items.map((item) => (
                <LearningCard
                  key={item.to}
                  type={item.image || item.artworks?.length ? 'bootcamp' : 'resource'}
                  title={item.title}
                  description={item.description}
                  to={item.to}
                  image={item.image}
                  backgroundArtworks={item.artworks}
                  badgeText={item.badgeText}
                  actionLabel="View"
                />
              ))}
            </div>
          </section>
        </ScrollReveal>

        <section id="final-cta" aria-label="Programme call to action">
          <FinalCtaCard
            kicker={copy.finalCta.kicker}
            title={copy.finalCta.title}
            description={copy.finalCta.description}
            primaryLabel={finalCtaPrimary.label}
            primaryHref={finalCtaPrimary.href}
            onPrimaryClick={finalCtaPrimary.onClick}
            secondaryLabel={copy.finalCta.secondaryLabel}
            secondaryHref={copy.finalCta.secondaryHref}
          />
        </section>
      </PublicContainer>
    </div>
  );
};

export default BootcampPageTemplate;
