import React from 'react';
import { Logo, QyvoraMark } from '@/shared/components/brand';
import DottedMapOverlay from '@/shared/components/ui/DottedMapOverlay';
import { cn } from '@/shared/utils/cn';

export interface PublicHeroStat {
  label: React.ReactNode;
  value: React.ReactNode;
  accent?: boolean;
}

interface PublicHeroBandProps {
  id?: string;
  kicker?: React.ReactNode;
  mark?: React.ReactNode;
  status?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  stats?: PublicHeroStat[];
  actions?: React.ReactNode;
  heroArtSrc?: string;
  heroArt?: React.ReactNode;
  titleId?: string;
  className?: string;
  children?: React.ReactNode;
}

const PublicHeroBand: React.FC<PublicHeroBandProps> = ({
  id,
  kicker,
  mark,
  status,
  title,
  description,
  meta,
  stats,
  actions,
  heroArtSrc,
  heroArt,
  titleId,
  className,
  children,
}) => {
  const generatedId = React.useId();
  const headingId = titleId ?? generatedId;
  const descriptionId = `${headingId}-description`;
  const usesDefaultLogo = mark === undefined;
  const resolvedMark = usesDefaultLogo ? <Logo size="md" /> : mark;
  const resolvedHeroArt = heroArt === undefined && !heroArtSrc ? <QyvoraMark /> : heroArt;
  const hasLockup = Boolean(resolvedMark || kicker || status);

  return (
    <header
      id={id}
      aria-labelledby={headingId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn('hero-band public-hero-band', className)}
    >
      <DottedMapOverlay opacity={0.1} />
      {heroArtSrc && (
        <img src={heroArtSrc} alt="" aria-hidden="true" className="hero-art" />
      )}
      {resolvedHeroArt && (
        <div
          aria-hidden="true"
          className="hero-art flex items-center justify-center [&_svg]:h-full [&_svg]:w-full"
        >
          {resolvedHeroArt}
        </div>
      )}
      <div aria-hidden="true" className="hero-shade" />

      <div className="relative z-10 flex min-h-[inherit] w-full flex-col justify-center px-[var(--app-gutter,12px)] pb-10 pt-[calc(var(--app-topbar-h,64px)+env(safe-area-inset-top)+32px)] md:pb-12 md:pt-[calc(var(--app-topbar-h,80px)+env(safe-area-inset-top)+48px)] lg:pb-14">
        <div className="flex w-full min-w-0 flex-col items-start gap-5 text-left">
          {hasLockup && (
            <div className="flex w-full min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
              {resolvedMark && (
                usesDefaultLogo ? (
                  <span className="flex shrink-0 items-center">
                    {resolvedMark}
                  </span>
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center sm:h-16 sm:w-16 [&_img]:h-full [&_img]:w-full [&_img]:object-contain [&_svg]:h-full [&_svg]:w-full">
                    {resolvedMark}
                  </span>
                )
              )}
              <div className="flex min-w-0 flex-col items-start gap-2">
                {kicker && (
                  <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">
                    {kicker}
                  </p>
                )}
                {status && (
                  <div className="flex w-full flex-wrap items-center justify-start gap-2">
                    {status}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex w-full min-w-0 flex-col items-start gap-3 text-left">
            <h1
              id={headingId}
              className="text-3xl font-bold leading-tight tracking-tight text-text-primary md:text-4xl lg:text-5xl"
            >
              {title}
            </h1>
            {description && (
              <p
                id={descriptionId}
                className="wc-prose public-hero-description text-sm leading-7 text-text-secondary md:text-base"
              >
                {description}
              </p>
            )}
            {meta && (
              <div className="flex w-full flex-wrap items-center justify-start gap-x-6 gap-y-2 text-left">
                {meta}
              </div>
            )}
          </div>

          {stats && stats.length > 0 && (
            <dl className="flex w-full flex-wrap items-start justify-start gap-x-8 gap-y-3 text-left">
              {stats.map((stat, index) => (
                <div
                  key={`${String(stat.label)}-${index}`}
                  className="flex min-w-0 flex-col items-start gap-0.5"
                >
                  <dd
                    className={cn(
                      'type-h2 tabular-nums leading-none',
                      stat.accent ? 'text-accent' : 'text-text-primary',
                    )}
                  >
                    {stat.value}
                  </dd>
                  <dt className="text-sm text-text-muted">{stat.label}</dt>
                </div>
              ))}
            </dl>
          )}

          {actions && (
            <div className="flex w-full flex-wrap items-center justify-start gap-3 text-left">
              {actions}
            </div>
          )}
          {children}
        </div>
      </div>
    </header>
  );
};

export default PublicHeroBand;
