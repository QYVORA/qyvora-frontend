import React from 'react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { cn } from '@/shared/utils/cn';

interface FinalCtaCardProps {
  title: React.ReactNode;
  kicker?: React.ReactNode;
  description?: React.ReactNode;
  primaryLabel?: React.ReactNode;
  /** Live internal route, http(s) URL, mailto, or tel destination. */
  primaryHref?: string;
  onPrimaryClick?: () => void;
  primaryIcon?: React.ReactNode;
  primaryTrailingIcon?: React.ReactNode;
  secondaryLabel?: React.ReactNode;
  secondaryHref?: string;
  secondaryIcon?: React.ReactNode;
  secondaryTrailingIcon?: React.ReactNode;
  /** Custom action/enrolment content rendered when standard primary/secondary buttons aren't enough. */
  children?: React.ReactNode;
  /** Shared mapped scene; defaults to the landing-page artwork and treatment. */
  background?: string;
}

type Destination = { to: string } | { href: string; external?: boolean };

const destinationFor = (target: string): Destination | null => {
  const value = target.trim();
  if (!value || value === '#' || /^javascript:/i.test(value)) return null;
  if (value.startsWith('/')) return { to: value };
  if (/^https?:\/\//i.test(value)) return { href: value, external: true };
  if (/^(mailto:|tel:)/i.test(value)) return { href: value };
  return null;
};

/**
 * Single final action for public pages. Always one Card and one primary Button.
 * The default mapped scene and dimensions match the landing page CTA.
 */
export const FinalCtaCard: React.FC<FinalCtaCardProps> = ({
  title,
  kicker,
  description,
  primaryLabel,
  primaryHref,
  onPrimaryClick,
  primaryIcon,
  primaryTrailingIcon,
  secondaryLabel,
  secondaryHref,
  secondaryIcon,
  secondaryTrailingIcon,
  children,
  background = finalCtaDobia,
}) => {
  const primary = onPrimaryClick
    ? { onClick: onPrimaryClick }
    : destinationFor(primaryHref ?? '');
  const secondary =
    secondaryLabel && secondaryHref ? destinationFor(secondaryHref) : null;

  if (!primary && !children) return null;

  const card = (
    <Card
      className={cn(
        'relative flex w-full flex-col justify-center overflow-hidden rounded-2xl',
        background
          ? 'min-h-[360px] px-6 py-14 md:min-h-[400px] md:px-12 md:py-16'
          : 'p-[var(--app-card-pad)]',
      )}
    >
      {background && (
        <>
          <img
            src={background}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-canvas/70" aria-hidden="true" />
        </>
      )}
      <div
        className={cn(
          'relative flex flex-col',
          background
            ? 'items-start gap-4 md:items-center md:gap-6 md:text-center'
            : 'gap-3',
        )}
      >
        {kicker && (
          <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">
            {kicker}
          </p>
        )}
        <h2 className={cn('type-h2 text-text-primary', background && 'text-3xl md:text-5xl')}>
          {title}
        </h2>
        {description && <p className="type-body max-w-xl text-text-secondary">{description}</p>}
        {children ?? (
          <div
            className={cn(
              'flex flex-wrap items-center gap-3',
              background && 'md:justify-center',
            )}
          >
            {primary && primaryLabel && (
              <Button
                {...primary}
                variant="primary"
                size={background ? 'lg' : 'md'}
                icon={primaryIcon}
                trailingIcon={primaryTrailingIcon}
              >
                {primaryLabel}
              </Button>
            )}
            {secondary && secondaryLabel && (
              <Button
                {...secondary}
                variant="secondary"
                size={background ? 'lg' : 'md'}
                icon={secondaryIcon}
                trailingIcon={secondaryTrailingIcon}
              >
                {secondaryLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <div className="wc-cta w-full" data-theme-persist={background ? 'dark' : undefined}>
      {card}
    </div>
  );
};

export default FinalCtaCard;
