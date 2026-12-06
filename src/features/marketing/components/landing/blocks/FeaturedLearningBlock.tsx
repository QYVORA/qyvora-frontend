import React from 'react';
import { ArrowRight } from 'lucide-react';
import { COURSES } from '@/features/student/data/courses/courseStructure';
import { LABS } from '@/features/student/constants/labs';
import { BOOTCAMPS } from '@/features/marketing/content/bootcampData';
import type { Bootcamp } from '@/features/marketing/content/bootcampData';
import { SIMULATIONS } from '@/features/marketing/pages/public/SimulationsPage';
import { SERVICES, type ServiceConfig } from '@/features/marketing/content/servicesConfig';
import { Card } from '@/shared/components/ui/Card';
import { LearningCard } from '@/shared/components/learning/LearningCard';
import { getLabBadgeImage } from '@/shared/learning/labBadges';
import Button from '@/shared/components/ui/Button';
import { MediaCard } from '@/shared/components/ui/card';
import ScrollReveal from '@/shared/components/ScrollReveal';
import { LANDING_FEATURED_LEARNING_COPY } from '@/features/marketing/content/landingContent';
import cpHeaderArt from '@/assets/backgrounds/cp-header.webp';
import cpEmblem from '@/assets/branding/logos/cp-emblem.webp';
import chainLogo from '@/assets/branding/logos/qyvora-chain-logo.webp';
import hpbLogoArt from '@/assets/bootcamp/HPB-logo.webp';
import qoseLogoArt from '@/assets/bootcamp/QOSE-Logo.webp';

const FOUNDATIONS_ART = COURSES.slice(0, 4).map((course) => getLabBadgeImage(course.id)).filter((src): src is string => Boolean(src));
const ATTACK_ART = LABS.slice(0, 4).map((lab) => getLabBadgeImage(lab.id)).filter((src): src is string => Boolean(src));

const bootcampFact = (bootcamp: Bootcamp, label: string) =>
  bootcamp.facts.find((fact) => fact.label === label)?.value;

/**
 * Horizontal service promo. The service artwork fills the card behind a flat
 * canvas scrim so the copy stays readable — same treatment as FinalCtaCard.
 */
const ServicePromoStrip: React.FC<{ service: ServiceConfig }> = ({ service }) => (
  <Card
    to={service.path}
    interactive
    className="relative overflow-hidden md:col-span-2"
  >
    <img
      src={service.art}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
    />
    <div className="pointer-events-none absolute inset-0 bg-canvas/70" aria-hidden="true" />
    <div className="relative flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between md:gap-8 md:p-6">
      <div className="min-w-0">
        <span className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">
          {service.badge}
        </span>
        <h3 className="type-h3 mt-1.5 text-text-primary">{service.title}</h3>
        <p className="type-body-sm mt-1 max-w-prose">{service.overview}</p>
      </div>
      <span className="flex min-h-[48px] shrink-0 items-center gap-2 text-sm font-bold text-accent">
        {LANDING_FEATURED_LEARNING_COPY.serviceStripAction}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </div>
  </Card>
);

const LandingBootcampCard: React.FC<{
  bootcamp: Bootcamp;
  badgeLabel: string;
  ctaLabel: string;
}> = ({ bootcamp, badgeLabel, ctaLabel }) => (
  <LearningCard
    type="bootcamp"
    id={bootcamp.id}
    title={bootcamp.name}
    description={bootcamp.tagline}
    to={bootcamp.path}
    heroArtSrc={bootcamp.logo}
    image={bootcamp.logo}
    imageAlt={bootcamp.logoAlt}
    backgroundArtworks={[bootcamp.id === 'hpb' ? hpbLogoArt : qoseLogoArt]}
    badgeText={badgeLabel}
    duration={bootcampFact(bootcamp, 'Duration')}
    modulesCount={bootcamp.phases.length}
    actionLabel={ctaLabel}
    bootcampPricing={bootcamp.pricing}
  />
);

/**
 * FeaturedLearningBlock — the full learning ecosystem on one landing section.
 * Programme, course, lab, simulation and Cyber Points cards share the
 * canonical LearningCard shape; horizontal service promos separate each pair.
 */
const FeaturedLearningBlock: React.FC = () => {
  return (
    <section className="relative w-full overflow-hidden bg-canvas" data-theme-persist="dark">
      <div className="relative w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="type-label mb-1.5 uppercase tracking-[0.12em] text-accent">
                {LANDING_FEATURED_LEARNING_COPY.kicker}
              </p>
              <h2 className="type-h2 text-3xl font-bold text-text-primary md:text-5xl">
                {LANDING_FEATURED_LEARNING_COPY.title}
              </h2>
              <p className="type-body mt-2 max-w-prose">
                {LANDING_FEATURED_LEARNING_COPY.description}
              </p>
            </div>
            <Button
              to="/learn"
              variant="ghost"
              className="shrink-0"
              trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              {LANDING_FEATURED_LEARNING_COPY.browseAll}
            </Button>
          </div>
        </ScrollReveal>

        <div className="grid gap-4 md:grid-cols-2">
          <LandingBootcampCard
            bootcamp={BOOTCAMPS.qose}
            badgeLabel={LANDING_FEATURED_LEARNING_COPY.qoseBadge}
            ctaLabel={LANDING_FEATURED_LEARNING_COPY.exploreQose}
          />

          <LandingBootcampCard
            bootcamp={BOOTCAMPS.hpb}
            badgeLabel={LANDING_FEATURED_LEARNING_COPY.featuredBadge}
            ctaLabel={LANDING_FEATURED_LEARNING_COPY.enterBootcamp}
          />

          <ServicePromoStrip service={SERVICES[0]} />

          <LearningCard
            type="course"
            title={LANDING_FEATURED_LEARNING_COPY.foundationsTitle}
            description={LANDING_FEATURED_LEARNING_COPY.foundationsDescription(COURSES.length)}
            to="/learn?tab=labs"
            backgroundArtworks={FOUNDATIONS_ART}
            tags={[LANDING_FEATURED_LEARNING_COPY.labsLabel]}
            lessonsCount={`${COURSES.length} ${LANDING_FEATURED_LEARNING_COPY.labsCountLabel}`}
            actionLabel={LANDING_FEATURED_LEARNING_COPY.exploreLabs}
          />

          <LearningCard
            type="lab"
            title={LANDING_FEATURED_LEARNING_COPY.attackTitle}
            description={LANDING_FEATURED_LEARNING_COPY.attackDescription}
            to="/learn?tab=labs"
            backgroundArtworks={ATTACK_ART}
            tags={[LANDING_FEATURED_LEARNING_COPY.labsLabel]}
            lessonsCount={`${LABS.length} ${LANDING_FEATURED_LEARNING_COPY.labsCountLabel}`}
            actionLabel={LANDING_FEATURED_LEARNING_COPY.exploreLabs}
          />

          <ServicePromoStrip service={SERVICES[1]} />

          <LearningCard
            type="product"
            title={LANDING_FEATURED_LEARNING_COPY.simulationsTitle}
            description={LANDING_FEATURED_LEARNING_COPY.simulationsDescription}
            to="/learn/simulations"
            backgroundArtworks={SIMULATIONS.map((sim) => sim.logo)}
            tags={[LANDING_FEATURED_LEARNING_COPY.simulationsLabel]}
            lessonsCount={`${SIMULATIONS.length} ${LANDING_FEATURED_LEARNING_COPY.simulationsCountLabel}`}
            duration={LANDING_FEATURED_LEARNING_COPY.simulationsAvailability}
            actionLabel={LANDING_FEATURED_LEARNING_COPY.exploreSimulations}
          />

          <MediaCard
            to="/cp"
            eyebrow={LANDING_FEATURED_LEARNING_COPY.cyberPointsLabel}
            title={LANDING_FEATURED_LEARNING_COPY.cyberPointsTitle}
            description={LANDING_FEATURED_LEARNING_COPY.cyberPointsDescription}
            images={[cpEmblem, chainLogo, cpHeaderArt]}
            imageAlt="Cyber Points and QYVORA Chain artwork"
            mediaKind="logo"
            meta={<span className="type-meta">{LANDING_FEATURED_LEARNING_COPY.cyberPointsAvailability}</span>}
            actions={(
              <span className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                {LANDING_FEATURED_LEARNING_COPY.exploreCp}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            className="h-full"
          />

          <ServicePromoStrip service={SERVICES[2]} />
        </div>

        <div className="mt-8">
          <Button to="/learn" variant="ghost">
            {LANDING_FEATURED_LEARNING_COPY.browseLearning}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedLearningBlock;
