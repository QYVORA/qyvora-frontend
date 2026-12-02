import React from 'react';
import Button from '@/shared/components/ui/Button';
import { Logo } from '@/shared/components/brand';
import TypewriterText from '@/shared/components/TypewriterText';
import { BrandGithubIcon } from '@/shared/components/icons';
import { goToGithubAuth } from '@/features/auth/oauth';
import type { BackendStats } from '@/features/marketing/components/landing/types';
import {
  LANDING_HERO_COPY,
  LANDING_HERO_LONGEST_PHRASE,
} from '@/features/marketing/content/landingContent';
import heroDesktopBg from '@/assets/backgrounds/hero-desktop.webp';
import heroMobileBg from '@/assets/backgrounds/hero-mobile.webp';

const MEANING_SEGMENTS = [
  { index: '01', word: 'Question', detail: 'your vulnerabilities' },
  { index: '02', word: 'Own', detail: 'risk' },
  { index: '03', word: 'Adapt', detail: 'to the threat' },
] as const;

interface HeroBlockProps {
  stats: BackendStats | null;
}

/**
 * HeroBlock — retargeted around the QYVORA tagline ("Train like a hacker,
 * become a hacker") with a typewriter rotation, plus the mission and the
 * 100,000-professionals goal. One statement, one real proof point, one
 * primary CTA and one secondary link.
 */
const HeroBlock: React.FC<HeroBlockProps> = ({ stats }) => {
  const trained = stats?.stats?.learnersTrained ?? 0;

  return (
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
      <div className="relative flex w-full flex-col justify-center px-3 pb-44 pt-32 md:px-4 md:pb-48 md:pt-36 lg:px-6">
        <div className="flex max-w-2xl flex-col items-start gap-6 md:gap-8">
          <Logo size="md" />
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">{LANDING_HERO_COPY.kicker}</p>
          <p className="text-[11px] font-medium tracking-[0.08em] text-text-tertiary">{LANDING_HERO_COPY.platformLabel}</p>

          <h1 className="type-display text-4xl font-bold text-text-primary sm:text-5xl lg:text-6xl">
            <span className="block">{LANDING_HERO_COPY.tagline}</span>
            <span className="relative block text-accent">
              <span aria-hidden="true" className="invisible block select-none pr-1.5">
                {LANDING_HERO_LONGEST_PHRASE}
              </span>
              <span aria-hidden="false" className="absolute inset-0">
                <TypewriterText words={LANDING_HERO_COPY.rotatingPhrases} />
              </span>
            </span>
          </h1>

          <p className="max-w-xl text-base text-text-secondary md:text-lg">
            {LANDING_HERO_COPY.body}
          </p>

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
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

          {trained > 0 && (
            <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.12em] text-text-muted" role="text">
              <span className="font-bold text-text-primary">{`${trained.toLocaleString()}`}</span>
              {' '}{LANDING_HERO_COPY.trainedLabel}
            </p>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-10 overflow-hidden border-t border-border-subtle bg-canvas [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
      >
        <div className="h-[116px] md:h-[136px]">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className={`flex shrink-0 items-stretch ${copy === 1 ? 'motion-reduce:hidden' : ''}`}
              >
                {MEANING_SEGMENTS.map((segment) => (
                  <div
                    key={`${copy}-${segment.index}`}
                    className="flex min-w-[280px] items-center gap-4 border-r border-border-subtle px-5 md:min-w-[360px] md:px-8"
                  >
                    <span className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-accent/80">
                      {segment.index}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-3xl font-bold uppercase leading-none tracking-tight text-text-primary/85 md:text-5xl">
                        {segment.word}
                      </span>
                      <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-text-muted md:text-xs">
                        {segment.detail}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBlock;