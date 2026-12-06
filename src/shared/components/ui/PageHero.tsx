import React from 'react';
import { cn } from '@/shared/utils/cn';

interface PageHeroProps {
  /** Tiny uppercase eyebrow rendered above the title. */
  kicker?: React.ReactNode;
  title: React.ReactNode;
  /** One short sentence. The only child constrained by `max-w-prose`. */
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Full-width public page hero. No card surface, gradient, glow, or width
 * wrapper beyond the `max-w-prose` description.
 */
const PageHero: React.FC<PageHeroProps> = ({
  kicker,
  title,
  description,
  actions,
  children,
  className,
}) => {
  const titleId = React.useId();

  return (
    <section
      aria-labelledby={titleId}
      className={cn('flex w-full min-w-0 flex-col gap-3 sm:gap-4', className)}
    >
      {kicker && (
        <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">
          {kicker}
        </p>
      )}
      <h1 id={titleId} className="type-h1 break-words text-balance text-text-primary">
        {title}
      </h1>
      {description && (
        <p className="max-w-prose type-body text-text-secondary">{description}</p>
      )}
      {actions && (
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">{actions}</div>
      )}
      {children}
    </section>
  );
};

export default PageHero;
