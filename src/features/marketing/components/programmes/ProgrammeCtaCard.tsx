import React from 'react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import { Card, CardFooter, CardHeader } from '@/shared/components/ui/Card';
import { cn } from '@/shared/utils/cn';

export interface ProgrammeCtaCardProps {
  kicker: string;
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  background?: string;
  className?: string;
}

const ProgrammeCtaCard: React.FC<ProgrammeCtaCardProps> = ({
  kicker,
  title,
  description,
  children,
  background = finalCtaDobia,
  className,
}) => (
  <div data-theme-persist="dark" className="w-full">
    <Card className={cn('wc-cta relative w-full overflow-hidden border-border-subtle', className)}>
      <img
        src={background}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-canvas/70" aria-hidden="true" />
      <div className="relative flex min-h-[360px] flex-col items-start justify-center gap-5 px-6 py-12 md:min-h-[400px] md:items-center md:px-10 md:py-14 md:text-center">
        <CardHeader className="flex-col items-start gap-1 md:items-center">
          <span className="block text-kicker font-bold uppercase tracking-[0.3em] text-accent">
            {kicker}
          </span>
          <h2 className="type-h2 max-w-2xl text-2xl font-bold tracking-tight text-text-primary md:text-3xl">
            {title}
          </h2>
        </CardHeader>
        <p className="type-body max-w-xl">{description}</p>
        {children && (
          <CardFooter className="mt-0 justify-center pt-1">
            {children}
          </CardFooter>
        )}
      </div>
    </Card>
  </div>
);

export default ProgrammeCtaCard;
