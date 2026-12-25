import React from 'react';
import Button from '@/shared/components/ui/Button';
import TypewriterText from '@/shared/components/TypewriterText';
import MarqueeStrip from '@/shared/components/marketing/MarqueeStrip';
import { BrandGithubIcon } from '@/shared/components/icons';
import { goToGithubAuth } from '@/core/services/oauth';
import { cn } from '@/shared/utils/cn';
import {
  LANDING_HERO_COPY,
  LANDING_HERO_LONGEST_PHRASE,
} from '@/features/marketing/landing/data/landingContent';
import heroDesktopBg from '@/assets/backgrounds/hero-desktop.webp';
import heroMobileBg from '@/assets/backgrounds/hero-mobile.webp';

const MEANING_WORDS = ['Question', 'Your', 'Vulnerabilities', 'Own', 'Risk', 'Adapt'] as const;

const MARQUEE_REPEAT_COUNT = 3;

const HeroBlock: React.FC = () => (
  <section
    className="relative flex min-h-dvh w-full overflow-hidden bg-canvas"
    data-theme-persist="dark"
  >
    <img
      src={heroDesktopBg}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden h-full w-full select-none object-cover lg:block"
    />
    <img
      src={heroMobileBg}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block h-full w-full select-none object-cover object-bottom lg:hidden"
    />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-canvas/70" />

    <div className="relative flex w-full flex-col justify-center px-4 pb-24 pt-24 md:px-8 md:pb-28 md:pt-32 lg:px-12">
      <div className="flex min-w-0 max-w-3xl flex-col items-start">
        <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          <span aria-hidden="true" className="h-px w-8 bg-accent" />
          {LANDING_HERO_COPY.platformLabel}
        </p>

        <h1 className="type-display text-balance break-words font-bold leading-[1.05] tracking-tight text-text-primary">
          <span className="block">{LANDING_HERO_COPY.tagline}</span>
          <span className="relative mt-1 block text-accent">
            <span aria-hidden="true" className="invisible block select-none pr-1.5">
              {LANDING_HERO_LONGEST_PHRASE}
            </span>
            <span className="absolute inset-0">
              <TypewriterText words={LANDING_HERO_COPY.rotatingPhrases} />
            </span>
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-text-secondary md:text-lg">
          {LANDING_HERO_COPY.body}
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button to="/register" variant="primary" size="lg" className="w-full sm:w-auto">
            {LANDING_HERO_COPY.primaryCta}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="w-full sm:w-auto"
            icon={<BrandGithubIcon />}
            onClick={() => goToGithubAuth('/dashboard')}
          >
            {LANDING_HERO_COPY.secondaryCta}
          </Button>
        </div>
      </div>
    </div>

    <MarqueeStrip
      items={MEANING_WORDS}
      repeatCount={MARQUEE_REPEAT_COUNT}
      keyOf={(word) => word}
      className="absolute inset-x-0 bottom-0 z-10 border-t border-border-subtle bg-canvas/80 backdrop-blur-sm"
      renderItem={(word, _index, isDuplicate) => (
        <div
          className={cn(
            'flex h-16 items-center gap-8 pr-8 md:h-20 md:gap-12 md:pr-12',
            isDuplicate && 'motion-reduce:hidden',
          )}
        >
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-text-secondary md:text-base">
            <span className="text-accent">{word[0]}</span>
            {word.slice(1)}
          </span>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
        </div>
      )}
    />
  </section>
);

export default HeroBlock;