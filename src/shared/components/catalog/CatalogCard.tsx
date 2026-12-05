import React from 'react';
import { IconArrowRight } from '@/shared/components/icons';
import { Card } from '@/shared/components/ui/Card';
import { cn } from '@/shared/utils/cn';

export interface CatalogCardProps {
  title: string;
  description: string;
  href: string;
  logoSrc?: string;
  logoAlt?: string;
  icon?: React.ReactNode;
  tag?: string;
  ctaLabel?: string;
  className?: string;
}

const CatalogCard: React.FC<CatalogCardProps> = ({
  title,
  description,
  href,
  logoSrc,
  logoAlt = '',
  icon,
  tag,
  ctaLabel = 'View',
  className,
}) => (
  <Card to={href} interactive className={cn('group/card flex h-full min-h-[220px] flex-col overflow-hidden p-0', className)}>
    <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden border-b border-border-subtle bg-surface-raised px-6 py-4">
      {logoSrc ? (
        <>
          <img
            src={logoSrc}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[-4%] top-1/2 h-[135%] w-auto max-w-none -translate-y-1/2 rotate-[-12deg] object-contain opacity-30"
          />
          <img src={logoSrc} alt={logoAlt} loading="lazy" decoding="async" className="relative z-content-raised max-h-full w-[min(70%,16rem)] object-contain" />
        </>
      ) : icon ? (
        <span className="relative z-content-raised text-accent [&_svg]:h-14 [&_svg]:w-14">{icon}</span>
      ) : null}
      {tag && (
        <span className="absolute right-3 top-3 z-raised rounded-full border border-border-subtle bg-canvas/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-text-secondary">
          {tag}
        </span>
      )}
    </div>
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-5">
      <h3 className="text-lg font-bold tracking-tight text-text-primary">{title}</h3>
      <p className="type-body-sm line-clamp-2 flex-1 text-text-secondary">{description}</p>
      <span className="mt-auto flex min-h-[48px] items-center gap-1.5 border-t border-border-subtle pt-3 text-sm font-bold text-accent">
        {ctaLabel}
        <IconArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/card:translate-x-0.5" aria-hidden="true" />
      </span>
    </div>
  </Card>
);

export default CatalogCard;
