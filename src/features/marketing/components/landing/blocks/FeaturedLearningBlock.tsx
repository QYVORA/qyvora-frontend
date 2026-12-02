import React from 'react';
import { ArrowRight, FlaskConical, GraduationCap } from 'lucide-react';
import { COURSES } from '@/features/student/data/courses/courseStructure';
import { LABS } from '@/features/student/constants/labs';
import { PHASES } from '@/features/marketing/data/learnData';
import { BOOTCAMPS } from '@/features/marketing/content/bootcampData';
import { QOSE_BOOTCAMP_CONFIG } from '@/features/student/constants/learningStructure';
import { SIMULATIONS } from '@/features/marketing/pages/public/SimulationsPage';
import { Card } from '@/shared/components/ui/Card';
import { LearningCard } from '@/shared/components/learning/LearningCard';
import { getLabBadgeImage } from '@/shared/learning/labBadges';
import CpLogo from '@/shared/components/CpLogo';
import Button from '@/shared/components/ui/Button';
import ScrollReveal from '@/shared/components/ScrollReveal';
import { LANDING_FEATURED_LEARNING_COPY } from '@/features/marketing/content/landingContent';

const QOSE_PHASES = QOSE_BOOTCAMP_CONFIG.phases;
const QOSE_ROOM_COUNT = QOSE_PHASES.reduce((total, phase) => total + phase.rooms.length, 0);
const FOUNDATIONS_ART = COURSES.slice(0, 4).map((course) => getLabBadgeImage(course.id)).filter((src): src is string => Boolean(src));
const ATTACK_ART = LABS.slice(0, 4).map((lab) => getLabBadgeImage(lab.id)).filter((src): src is string => Boolean(src));

/**
 * FeaturedLearningBlock — the full learning ecosystem on one landing section.
 * Hacker Protocol Bootcamp is the flagship, featured card; QOSE, courses,
 * labs, simulations and Cyber Points sit beside it as destination cards. Cards
 * render naturally so the collection continues visibly below.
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
          {/* Flagship — Hacker Protocol Bootcamp */}
          <Card
            to="/hpb"
            interactive
            className="relative flex min-h-[320px] flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-border-subtle bg-surface p-6 md:col-span-2 md:p-8"
          >
            <img
              src={BOOTCAMPS.hpb.logo}
              alt=""
              aria-hidden="true"
              className="learning-hero-art"
            />

            <div className="relative flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-1 text-[12px] font-medium text-accent">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                {LANDING_FEATURED_LEARNING_COPY.featuredBadge}
              </span>
              <span className="type-meta">{PHASES.length} {LANDING_FEATURED_LEARNING_COPY.phasesLabel}</span>
            </div>

            <div className="relative flex flex-col gap-3">
              <h3 className="type-h2 max-w-xl font-bold text-text-primary">
                {LANDING_FEATURED_LEARNING_COPY.bootcampTitle}
              </h3>
              <p className="type-body max-w-lg">
                {LANDING_FEATURED_LEARNING_COPY.bootcampDescription}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {PHASES.map((phase) => (
                  <span
                    key={phase.id}
                    className="rounded-md border border-border-subtle px-2.5 py-1 text-[12px] font-medium text-text-tertiary"
                  >
                    Phase {phase.id}
                  </span>
                ))}
                <span className="ml-1 flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                  {LANDING_FEATURED_LEARNING_COPY.enterBootcamp}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Card>

          <LearningCard
            type="bootcamp"
            title={LANDING_FEATURED_LEARNING_COPY.qoseTitle}
            description={LANDING_FEATURED_LEARNING_COPY.qoseDescription(QOSE_PHASES.length, QOSE_ROOM_COUNT)}
            to={BOOTCAMPS.qose.path}
            heroArtSrc={BOOTCAMPS.qose.logo}
            badgeText={BOOTCAMPS.qose.statusLabel}
            duration={LANDING_FEATURED_LEARNING_COPY.qoseDuration}
            lessonsCount={QOSE_ROOM_COUNT}
            modulesCount={QOSE_PHASES.length}
            actionLabel={LANDING_FEATURED_LEARNING_COPY.exploreQose}
          />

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

          <LearningCard
            type="product"
            title={LANDING_FEATURED_LEARNING_COPY.simulationsTitle}
            description={LANDING_FEATURED_LEARNING_COPY.simulationsDescription}
            to="/simulations"
            icon={<FlaskConical className="h-20 w-20" aria-hidden="true" />}
            tags={[LANDING_FEATURED_LEARNING_COPY.simulationsLabel]}
            lessonsCount={`${SIMULATIONS.length} ${LANDING_FEATURED_LEARNING_COPY.simulationsCountLabel}`}
            duration={LANDING_FEATURED_LEARNING_COPY.simulationsAvailability}
            actionLabel={LANDING_FEATURED_LEARNING_COPY.exploreSimulations}
          />

          <Card
            to="/cp"
            interactive
            className="flex flex-col gap-4 p-[var(--app-card-pad)] sm:flex-row sm:items-center md:col-span-2"
          >
            <span className="flex h-16 w-16 shrink-0 items-center justify-center">
              <CpLogo className="h-14 w-auto object-contain" alt="" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="type-label uppercase tracking-[0.12em] text-text-tertiary">{LANDING_FEATURED_LEARNING_COPY.cyberPointsLabel}</p>
              <h3 className="type-h3 font-bold text-text-primary">
                {LANDING_FEATURED_LEARNING_COPY.cyberPointsTitle}
              </h3>
              <p className="type-body-sm">{LANDING_FEATURED_LEARNING_COPY.cyberPointsDescription}</p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-4 sm:flex-col sm:items-end">
              <span className="type-meta">{LANDING_FEATURED_LEARNING_COPY.cyberPointsAvailability}</span>
              <span className="flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                {LANDING_FEATURED_LEARNING_COPY.exploreCp}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Card>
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
