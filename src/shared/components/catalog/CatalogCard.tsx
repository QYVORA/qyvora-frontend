import React from 'react';
import { IconArrowRight } from '@/shared/components/icons';
import Badge from '@/shared/components/ui/Badge';
import { MediaCard } from '@/shared/components/ui/card';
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
  <MediaCard
    to={href}
    title={title}
    description={description}
    image={logoSrc}
    imageAlt={logoAlt}
    mediaKind="logo"
    mediaBadge={
      tag ? (
        <Badge size="sm" className="uppercase">
          {tag}
        </Badge>
      ) : undefined
    }
    mediaContent={
      logoSrc ? (
        <img
          src={logoSrc}
          alt={logoAlt}
          loading="lazy"
          decoding="async"
          className="relative z-content-raised max-h-full w-[min(70%,16rem)] object-contain"
        />
      ) : icon ? (
        <span className="relative z-content-raised text-accent [&_svg]:h-14 [&_svg]:w-14">{icon}</span>
      ) : undefined
    }
    actions={
      <span className="flex min-h-[48px] items-center gap-1.5 text-sm font-bold text-accent">
        {ctaLabel}
        <IconArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    }
    className={cn('h-full min-h-[220px]', className)}
  />
);

export default CatalogCard;
