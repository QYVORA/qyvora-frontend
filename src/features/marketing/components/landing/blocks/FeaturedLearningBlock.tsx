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
import HpbAvatar, { type HpbVariant } from '@/shared/components/HpbAvatar';
import LabBadge from '@/shared/components/LabBadge';
import { getLabBadgeAsset } from '@/shared/learning/labBadges';
import CpLogo from '@/shared/components/CpLogo';
import Button from '@/shared/components/ui/Button';
import ScrollReveal from '@/shared/components/ScrollReveal';
import featuredLearningBand from '@/assets/backgrounds/featured-learning-band.webp';

const QOSE_PHASES = QOSE_BOOTCAMP_CONFIG.phases;
const QOSE_ROOM_COUNT = QOSE_PHASES.reduce((total, phase) => total + phase.rooms.length, 0);
const FOUNDATIONS_ART = getLabBadgeAsset(COURSES[0].id)?.image;
const ATTACK_ART = getLabBadgeAsset(LABS[0].id)?.image;

/**
 * FeaturedLearningBlock — the full learning ecosystem on one landing section.
 * Hacker Protocol Bootcamp is the flagship, featured card; QOSE, courses,
 * labs, simulations and Cyber Points sit beside it as destination cards. Cards
 * render naturally so the collection continues visibly below.
 */
const FeaturedLearningBlock: React.FC = () => {
  return (
    <section className="relative w-full overflow-hidden bg-canvas" data-theme-persist="dark">
      <img
        src={featuredLearningBand}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-canvas/70" />
      <div className="relative w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="type-label mb-1.5 uppercase tracking-[0.12em] text-accent">
                {"The learning protocol"}
              </p>
              <h2 className="type-h2 text-3xl font-bold text-text-primary md:text-5xl">
                {"Train. Practice. Prove."}
              </h2>
              <p className="type-body mt-2 max-w-prose">
                {"Attack labs, bootcamps, simulations, and Cyber Points earned for every skill you verify."}
              </p>
            </div>
            <Button to="/learn" variant="ghost" className="shrink-0">
              {"Browse all learning"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
              <div className="absolute bottom-8 right-8 hidden h-48 w-48 md:block">
                <HpbAvatar variant="phase5" className="h-full w-full opacity-90" />
              </div>
            </div>

            <div className="relative flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-1 text-[12px] font-medium text-accent">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                {"Featured bootcamp"}
              </span>
              <span className="type-meta">{PHASES.length} {"phases"}</span>
            </div>

            <div className="relative flex flex-col gap-3">
              <h3 className="type-h2 max-w-xl font-bold text-text-primary">
                {"Hacker Protocol Bootcamp"}
              </h3>
              <p className="type-body max-w-lg">
                {"A guided path from first terminal to first exploit: mindset, Linux, networking, web, and social engineering."}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {PHASES.map((phase) => (
                  <span
                    key={phase.id}
                    title={`Phase ${phase.id} · ${phase.name}`}
                    className="flex h-14 w-14 items-center justify-center overflow-hidden"
                  >
                    <HpbAvatar variant={`phase${Number(phase.id)}` as HpbVariant} className="h-full w-auto object-contain" />
                  </span>
                ))}
                <span className="ml-1 flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                  {"Enter the bootcamp"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Card>

          <LearningCard
            type="bootcamp"
            title={'QOSE Bootcamp'}
            description={`Twelve weeks of offensive security engineering: ${QOSE_PHASES.length} phases, ${QOSE_ROOM_COUNT} rooms and a capstone.`}
            to={BOOTCAMPS.qose.path}
            badge={
              <img
                src={BOOTCAMPS.qose.logo}
                alt=""
                width={BOOTCAMPS.qose.logoWidth}
                height={BOOTCAMPS.qose.logoHeight}
                className="h-16 w-16 object-contain"
              />
            }
            badgeText={BOOTCAMPS.qose.statusLabel}
            duration={'12 weeks'}
            lessonsCount={QOSE_ROOM_COUNT}
            modulesCount={QOSE_PHASES.length}
            actionLabel={'Explore QOSE'}
          />

          {/* Labs */}
          <Card to="/learn?tab=labs" interactive className="relative h-[280px] overflow-hidden p-6 [--hero-art-rotate:-12deg]">
            {FOUNDATIONS_ART && (
              <>
                <img src={FOUNDATIONS_ART} alt="" aria-hidden="true" className="learning-hero-art" />
                <div aria-hidden="true" className="learning-hero-shade" />
              </>
            )}
            <div className="relative z-10 flex h-full flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {COURSES.slice(0, 4).map((course) => (
                  <span key={course.id} title={course.title} className="flex h-14 w-14 items-center justify-center overflow-hidden">
                    <LabBadge labId={course.id} className="h-full w-full" />
                  </span>
                ))}
              </div>
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-text-tertiary">{"Labs"}</p>
              <h3 className="text-xl font-bold text-text-primary md:text-2xl">
                {"Self-paced foundations"}
              </h3>
              <p className="flex-1 text-sm text-text-secondary md:text-base">{COURSES.length} {"hands-on labs across the core security stack."}</p>
              <div className="flex items-center justify-between">
                <span className="type-meta">{COURSES.length} {"labs"}</span>
                <span className="type-meta text-accent">{`up to 150 CP`}</span>
              </div>
            </div>
          </Card>

          {/* Labs */}
          <Card to="/learn?tab=labs" interactive className="relative h-[280px] overflow-hidden p-6 [--hero-art-rotate:-12deg]">
            {ATTACK_ART && (
              <>
                <img src={ATTACK_ART} alt="" aria-hidden="true" className="learning-hero-art" />
                <div aria-hidden="true" className="learning-hero-shade" />
              </>
            )}
            <div className="relative z-10 flex h-full flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {LABS.slice(0, 4).map((lab) => (
                  <span key={lab.id} title={lab.title} className="flex h-14 w-14 items-center justify-center overflow-hidden">
                    <LabBadge labId={lab.id} accentColor={lab.accentColor} className="h-full w-full" />
                  </span>
                ))}
              </div>
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-text-tertiary">{"Labs"}</p>
              <h3 className="text-xl font-bold text-text-primary md:text-2xl">
                {"Attack labs"}
              </h3>
              <p className="flex-1 text-sm text-text-secondary md:text-base">{"Realistic exploitation scenarios with live simulated targets."}</p>
              <div className="flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                {"Explore labs"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          </Card>

          {/* Simulations */}
          <Card to="/simulations" interactive className="flex min-h-[240px] flex-col gap-3 p-6">
            <span className="flex h-11 w-11 items-center justify-center text-accent">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-text-tertiary">{"Simulations"}</p>
            <h3 className="type-h3 font-bold text-text-primary">
              {"Live tool demos"}
            </h3>
            <p className="type-body-sm flex-1">{"Interactive browser-based reproductions of offensive workflows."}</p>
            <div className="flex items-center justify-between">
              <span className="type-meta">{SIMULATIONS.length} {"simulations"}</span>
              <span className="type-meta text-accent">{"run instantly"}</span>
            </div>
          </Card>

          {/* Cyber Points */}
          <Card to="/cp" interactive className="flex min-h-[240px] flex-col gap-3 p-6 md:col-span-2">
            <span className="flex h-14 w-14 items-center justify-center">
              <CpLogo className="h-9 w-9" />
            </span>
            <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-text-tertiary">{"Cyber Points"}</p>
            <h3 className="type-h3 font-bold text-text-primary">
              {"Prove it on-chain"}
            </h3>
            <p className="type-body-sm flex-1">{"Every verified achievement earns CP, a verifiable record of your skill."}</p>
            <div className="flex items-center justify-between">
              <span className="type-meta">{"earned everywhere"}</span>
              <span className="flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                {"Explore CP"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Card>
        </div>

        <div className="mt-8">
          <Button to="/learn" variant="ghost">
            {"Browse learning"}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedLearningBlock;