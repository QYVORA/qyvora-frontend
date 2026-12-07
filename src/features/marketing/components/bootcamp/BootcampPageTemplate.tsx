import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import BootcampFacts, { BootcampLogo } from '@/features/marketing/components/bootcamp/BootcampFacts';
import {
  PublicHeroBand,
  FinalCtaCard,
  RelatedContentSection,
  FaqAccordion,
} from '@/shared/components/marketing';
import ScrollReveal from '@/shared/components/ScrollReveal';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { Card } from '@/shared/components/ui/Card';
import { ContentCard } from '@/shared/components/ui/card';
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
  const [openPhaseId, setOpenPhaseId] = useState<string | null>(learningPhases[0]?.id ?? null);

  const jumpToPhaseRooms = (phaseId: string) => () => {
    setOpenPhaseId(phaseId);
    requestAnimationFrame(() => {
      document.getElementById(`${bootcamp.id}-rooms-${phaseId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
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
          <section id="primary-content" aria-labelledby={`${bootcamp.id}-overview-title`} className="space-y-6">
            <SectionHeader
              titleId={`${bootcamp.id}-overview-title`}
              kicker={copy.overview.kicker}
              title={copy.overview.title}
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
              <ContentCard
                eyebrow={copy.overview.whatItIs}
                title={bootcamp.name}
                description={bootcamp.overview}
                descriptionClassName="line-clamp-none"
              />
              <ContentCard
                eyebrow={copy.overview.whoItIsFor}
                title="Target learners"
                description={bootcamp.audience}
                descriptionClassName="line-clamp-none"
              />
            </div>
            <ContentCard
              eyebrow={copy.overview.whatItCovers}
              title="Core competencies"
            >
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
            </ContentCard>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section id="supporting-content" className="space-y-12 md:space-y-16">
            <div aria-labelledby={`${bootcamp.id}-curriculum-title`} className="space-y-6">
              <SectionHeader
                titleId={`${bootcamp.id}-curriculum-title`}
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
                      onClick={jumpToPhaseRooms(phase.id)}
                      badgeText={`Phase ${index + 1}`}
                      duration={`${hours}h`}
                      roomsCount={phase.rooms.length}
                      actionLabel={copy.curriculum.action}
                      className="min-h-[240px]"
                    />
                  );
                })}
              </div>
            </div>

            <div aria-labelledby={`${bootcamp.id}-rooms-title`} className="space-y-6">
              <SectionHeader
                titleId={`${bootcamp.id}-rooms-title`}
                kicker={copy.rooms.kicker}
                title={copy.rooms.title}
              />
              <Card className="divide-y divide-border-subtle overflow-hidden p-0">
                {learningPhases.map((phase, index) => {
                  const isOpen = openPhaseId === phase.id;
                  return (
                    <div
                      key={phase.id}
                      id={`${bootcamp.id}-rooms-${phase.id}`}
                      className="scroll-mt-24"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenPhaseId(isOpen ? null : phase.id)}
                        className="flex min-h-[56px] w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-surface-raised md:px-7"
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="type-label shrink-0 uppercase tracking-[0.12em] text-accent">
                            {`Phase ${index + 1}`}
                          </span>
                          <span className="text-sm font-bold tracking-tight text-text-primary md:text-base">
                            {phase.title}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3">
                          <span className="type-meta">{`${phase.rooms.length} rooms`}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-accent transition-transform duration-[var(--dur-base)] ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                      {isOpen && (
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
                      )}
                    </div>
                  );
                })}
              </Card>
            </div>

            {enrolment && <div id={enrolmentId}>{enrolment}</div>}

            <div aria-labelledby={`${bootcamp.id}-ethics-title`} className="space-y-6">
              <SectionHeader
                titleId={`${bootcamp.id}-ethics-title`}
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
          <section id="faq" aria-labelledby={`${bootcamp.id}-faq-title`} className="space-y-6">
            <SectionHeader
              titleId={`${bootcamp.id}-faq-title`}
              kicker={copy.faq.kicker}
              title={copy.faq.title}
            />
            <FaqAccordion items={copy.faq.items} defaultOpenFirst />
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <RelatedContentSection
            id="related-products"
            kicker={copy.related.kicker}
            title={copy.related.title}
            description={copy.related.description}
            columns={3}
            items={copy.related.items.map((item) => ({
              to: item.to,
              title: item.title,
              subtitle: item.description,
              badge: item.badgeText,
              image: item.image,
              artworks: item.artworks,
            }))}
          />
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
