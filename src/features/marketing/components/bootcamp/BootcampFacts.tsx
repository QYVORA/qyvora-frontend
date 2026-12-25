import React from 'react';
import type { BootcampFact } from '@/features/marketing/content/bootcampData';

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

export default BootcampFacts;