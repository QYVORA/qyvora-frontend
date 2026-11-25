import React from 'react';

// ── Typography (centralised QYVORA grammar) ───────────────────────────────────
export const PARA_CLASS = 'mb-5 max-w-none font-sans text-[15px] leading-7 text-text-secondary md:text-base';
export const LIST_CLASS = 'mb-5 max-w-none list-outside space-y-2.5 pl-5 font-sans text-[15px] leading-7 text-text-secondary md:text-base';

export const headingClass = (level: number): string => {
  if (level === 1) {
    return 'mb-5 font-sans text-3xl font-bold leading-tight tracking-tight text-text-primary md:mb-6 md:text-4xl';
  }
  if (level === 2) {
    return 'mb-6 md:mb-8 font-sans text-2xl font-bold tracking-tight text-text-primary md:text-4xl';
  }
  if (level === 3) {
    return 'mb-5 md:mb-6 font-sans text-xl font-bold tracking-tight text-accent md:text-2xl';
  }
  return 'mt-4 mb-4 font-sans text-base font-bold tracking-tight text-text-primary md:text-lg';
};

export const Heading = ({ level = 2, children }: { level?: number; children?: React.ReactNode }) => {
  const Tag = (`h${Math.min(Math.max(1, level), 4)}`) as 'h1' | 'h2' | 'h3' | 'h4';
  return <Tag className={headingClass(level)}>{children}</Tag>;
};

export const SubHeading = ({ children }: { children?: React.ReactNode }) => (
  <Heading level={3}>{children}</Heading>
);