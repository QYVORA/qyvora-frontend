import { ArrowRight } from 'lucide-react';
import Button from '@/shared/components/ui/Button';
import DottedMapOverlay from '@/shared/components/ui/DottedMapOverlay';
import { BrandLogo } from '@/shared/components/brand/Logo';

interface DashboardHeroProps {
  title: string;
  body: string;
  ctaLabel: string;
  continuePath: string;
  username?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

/**
 * DashboardHero — the left-column promotional banner.
 *
 * One current objective, one primary action. The banner is the only visually
 * dominant surface on the overview, so it carries the mapped accent treatment
 * and the original QYVORA mark.
 */
const DashboardHero = ({
  title,
  body,
  ctaLabel,
  continuePath,
  username,
  secondaryLabel,
  secondaryTo,
}: DashboardHeroProps) => (
  <section className="relative min-h-[var(--app-hero-h,220px)] overflow-hidden rounded-2xl border border-border-subtle bg-gradient-hero p-[var(--app-card-pad)] sm:p-8">
    <DottedMapOverlay opacity={0.08} className="rounded-2xl" />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-accent/15"
    />
    <div className="relative flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="mb-2 text-[12px] font-medium text-accent">
          {username ? `Welcome back, @${username}` : 'QYVORA · Continue'}
        </p>
        <h2 className="type-h1 text-text-primary">{title}</h2>
        <p className="mt-2 type-body text-text-secondary">{body}</p>
      </div>
      <span className="hidden shrink-0 sm:block" aria-hidden="true">
        <BrandLogo markSize="md" fullSize="sm" />
      </span>
    </div>

    <div className="relative mt-5 flex flex-wrap items-center gap-3">
      <Button to={continuePath} trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
        {ctaLabel}
      </Button>
      {secondaryLabel && secondaryTo && (
        <Button to={secondaryTo} variant="ghost" size="sm">
          {secondaryLabel}
        </Button>
      )}
    </div>
  </section>
);

export default DashboardHero;
