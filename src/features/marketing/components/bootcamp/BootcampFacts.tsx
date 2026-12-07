import React from 'react';
import type { Bootcamp, BootcampFact } from '@/features/marketing/content/bootcampData';

/**
 * Documented programme facts (level, duration, delivery, prerequisite …).
 * Values come straight from the programme documentation — nothing here is
 * decorative copy.
 */
const BootcampFacts = ({ facts }: { facts: BootcampFact[] }) => {
  const lgCols = facts.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-6';

  return (
    <dl className={`grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border-subtle bg-border-subtle sm:grid-cols-2 ${lgCols}`}>
      {facts.map((fact) => (
        <div key={fact.label} className="flex min-w-0 flex-col gap-2 bg-surface px-4 py-5">
          <dt className="type-label uppercase tracking-[0.12em] text-accent">{fact.label}</dt>
          <dd className="text-sm font-bold leading-snug text-text-primary">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
};

/**
 * Official programme logo on a transparent surface. The supplied artwork is used
 * unmodified — no recolouring, filters, shadows or gradients.
 *
 * Sizes are deliberately small: the logo is an identity mark inside a
 * composition, never a showcase tile. `sm` is the inline hero lockup, `md` sits
 * in a CTA card and `lg` is the largest standalone placement.
 */
const BootcampLogo = ({
  bootcamp,
  size = 'md',
  className = '',
}: {
  bootcamp: Pick<Bootcamp, 'logo' | 'logoAlt' | 'logoWidth' | 'logoHeight' | 'acronym'>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) => {
  const frame = {
    sm: 'h-11 w-11',
    md: 'h-[52px] w-[52px]',
    lg: 'h-16 w-16',
  }[size];

  return (
    <img
      src={bootcamp.logo}
      alt={`${bootcamp.acronym} logo`}
      width={bootcamp.logoWidth}
      height={bootcamp.logoHeight}
      className={`shrink-0 object-contain ${frame} ${className}`}
    />
  );
};

export default BootcampFacts;
export { BootcampLogo };