import React from 'react';
import { Card, type CardProps } from '../Card';
import { cn } from '@/shared/utils/cn';
import { CardMedia } from './CardMedia';
import {
  CardActions,
  CardBody,
  CardEyebrow,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from './CardSlots';

interface CardLinkProps {
  to?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  selected?: boolean;
  muted?: boolean;
  interactive?: boolean;
  className?: string;
  id?: string;
}

interface CardContent {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  children?: React.ReactNode;
}

const cardLinkProps = ({
  to,
  href,
  external,
  onClick,
  ariaLabel,
  selected,
  muted,
  interactive,
  className,
  id,
}: CardLinkProps): Omit<CardProps, 'children'> => ({
  to,
  href,
  external,
  onClick,
  ariaLabel,
  selected,
  muted,
  interactive,
  className,
  id,
});

export interface ContentCardProps extends CardLinkProps, CardContent {
  as?: CardProps['as'];
  titleClassName?: string;
  descriptionClassName?: string;
}

export const ContentCard: React.FC<ContentCardProps> = ({
  eyebrow,
  title,
  description,
  meta,
  actions,
  footer,
  icon,
  badge,
  children,
  as = 'article',
  titleClassName,
  descriptionClassName,
  className,
  ...link
}) => (
  <Card
    as={as}
    {...cardLinkProps({ ...link, className })}
    className={cn(
      'group flex h-full min-w-0 flex-col p-[var(--app-card-pad)]',
      link.onClick || link.to || link.href ? 'cursor-pointer' : '',
      className,
    )}
  >
    {(eyebrow || icon || badge) && (
      <CardHeader className="mb-3 justify-between">
        <div className="flex min-w-0 items-center gap-2">
          {icon && <span className="shrink-0 text-accent [&_svg]:h-5 [&_svg]:w-5">{icon}</span>}
          {eyebrow && <CardEyebrow>{eyebrow}</CardEyebrow>}
        </div>
        {badge}
      </CardHeader>
    )}
    <CardTitle className={cn('group-hover:text-accent', titleClassName)}>{title}</CardTitle>
    {description && (
      <p className={cn('type-body-sm mt-2 line-clamp-3 text-text-secondary', descriptionClassName)}>{description}</p>
    )}
    {children && <CardBody className="mt-3">{children}</CardBody>}
    {meta && <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-text-muted">{meta}</div>}
    {actions && <CardActions>{actions}</CardActions>}
    {footer && <CardFooter>{footer}</CardFooter>}
  </Card>
);

export interface MediaCardProps extends CardLinkProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  media?: React.ReactNode;
  image?: string;
  images?: string[];
  imageAlt?: string;
  mediaKind?: 'photo' | 'artwork' | 'logo';
  mediaAspect?: string;
  mediaProgress?: number;
  mediaBadge?: React.ReactNode;
  mediaContent?: React.ReactNode;
  mediaClassName?: string;
  imageClassName?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  badge?: React.ReactNode;
  children?: React.ReactNode;
  bodyClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  eyebrow,
  title,
  description,
  media,
  image,
  images,
  imageAlt = '',
  mediaKind = 'photo',
  mediaAspect,
  mediaProgress,
  mediaBadge,
  mediaContent,
  mediaClassName,
  imageClassName,
  meta,
  actions,
  footer,
  badge,
  children,
  bodyClassName,
  titleClassName,
  descriptionClassName,
  className,
  ...link
}) => (
  <Card
    as="article"
    {...cardLinkProps({ ...link, className })}
    className={cn('group flex h-full min-w-0 flex-col overflow-hidden', className)}
  >
    {media ?? (
      <CardMedia
        image={image}
        images={images}
        alt={imageAlt}
        kind={mediaKind}
        aspect={mediaAspect}
        progress={mediaProgress}
        badge={mediaBadge}
        className={mediaClassName}
        imageClassName={imageClassName}
      >
        {mediaContent}
      </CardMedia>
    )}
    <div className={cn('flex min-w-0 flex-1 flex-col gap-3 p-[var(--app-card-pad)]', bodyClassName)}>
      {(eyebrow || badge) && (
        <CardHeader className="justify-between">
          {eyebrow ? <CardEyebrow>{eyebrow}</CardEyebrow> : <span />}
          {badge}
        </CardHeader>
      )}
      <CardTitle className={cn('group-hover:text-accent', titleClassName)}>{title}</CardTitle>
      {description && (
        <p className={cn('type-body-sm line-clamp-3 text-text-secondary', descriptionClassName)}>{description}</p>
      )}
      {children}
      {meta && <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">{meta}</div>}
      {actions && <CardActions>{actions}</CardActions>}
      {footer && <CardFooter>{footer}</CardFooter>}
    </div>
  </Card>
);

export interface ProfileCardProps {
  media?: React.ReactNode;
  name: React.ReactNode;
  role?: React.ReactNode;
  handle?: React.ReactNode;
  location?: React.ReactNode;
  bio?: React.ReactNode;
  tags?: string[];
  action?: React.ReactNode;
  socials?: React.ReactNode;
  className?: string;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  media,
  name,
  role,
  handle,
  location,
  bio,
  tags,
  action,
  socials,
  className,
}) => (
  <Card as="article" className={cn('flex h-full min-w-0 flex-col overflow-hidden', className)}>
    {media}
    <div className="flex min-w-0 flex-1 flex-col p-[var(--app-card-pad)]">
      {(role || handle) && (
        <CardHeader className="justify-between">
          {role ? <CardEyebrow>{role}</CardEyebrow> : <span />}
          {handle && <span className="truncate font-mono text-tiny text-text-muted">{handle}</span>}
        </CardHeader>
      )}
      <CardTitle className="mt-3">{name}</CardTitle>
      {location && <p className="mt-1.5 text-xs text-text-muted">{location}</p>}
      {bio && <p className="mt-3 line-clamp-3 font-mono text-xs leading-relaxed text-text-secondary">{bio}</p>}
      {tags && tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border-subtle bg-surface-raised px-2 py-0.5 text-tiny text-text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      {(action || socials) && (
        <CardFooter className="border-t border-border-subtle pt-4">
          {action ?? <span />}
          {socials}
        </CardFooter>
      )}
    </div>
  </Card>
);

export interface PlanCardFeature {
  label: React.ReactNode;
  value?: React.ReactNode;
}

export interface PlanCardProps {
  eyebrow?: React.ReactNode;
  price: React.ReactNode;
  description?: React.ReactNode;
  features?: PlanCardFeature[];
  action?: React.ReactNode;
  icon?: React.ReactNode;
  selected?: boolean;
  className?: string;
}

export const PlanCard: React.FC<PlanCardProps> = ({
  eyebrow,
  price,
  description,
  features = [],
  action,
  icon,
  selected,
  className,
}) => (
  <Card selected={selected} className={cn('flex h-full min-w-0 flex-col gap-4 p-[var(--app-card-pad)]', className)}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <CardEyebrow>{eyebrow}</CardEyebrow>}
        <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary">{price}</p>
      </div>
      {icon && <span className="shrink-0 text-accent [&_svg]:h-5 [&_svg]:w-5">{icon}</span>}
    </div>
    {description && <p className="type-body-sm text-text-secondary">{description}</p>}
    {features.length > 0 && (
      <ul className="flex flex-col gap-2 border-t border-border-subtle pt-4">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center justify-between gap-3">
            <span className="type-body-sm text-text-secondary">{feature.label}</span>
            {feature.value && (
              <span className="font-mono text-sm font-bold text-text-primary">{feature.value}</span>
            )}
          </li>
        ))}
      </ul>
    )}
    {action && <div className="mt-auto pt-1">{action}</div>}
  </Card>
);

export interface ResourceCardProps extends CardLinkProps {
  logoSrc?: string;
  logoAlt?: string;
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  tone?: CardProps['tone'];
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  logoSrc,
  logoAlt = '',
  icon,
  title,
  description,
  meta,
  actions,
  className,
  tone,
  ...link
}) => (
  <Card
    as="article"
    tone={tone}
    {...cardLinkProps({ ...link, className })}
    className={cn('flex h-full min-w-0 flex-col gap-3 p-[var(--app-card-pad)]', className)}
  >
    <div className="flex items-start gap-3">
      {(logoSrc || icon) && (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center text-accent">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={logoAlt}
              width={32}
              height={32}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="[&_svg]:h-5 [&_svg]:w-5">{icon}</span>
          )}
        </span>
      )}
      <div className="min-w-0">
        <CardTitle className="text-sm">{title}</CardTitle>
        {description && <p className="type-body-sm mt-1 text-text-secondary">{description}</p>}
      </div>
    </div>
    {meta && <div className="text-xs text-text-muted">{meta}</div>}
    {actions && <CardActions>{actions}</CardActions>}
  </Card>
);

export interface CtaCardProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  layout?: 'row' | 'stack';
  className?: string;
}

export const CtaCard: React.FC<CtaCardProps> = ({
  eyebrow,
  title,
  description,
  action,
  secondaryAction,
  layout = 'row',
  className,
}) => (
  <Card
    as="section"
    className={cn(
      'flex flex-col gap-4 p-[var(--app-card-pad)]',
      layout === 'row' ? 'md:flex-row md:items-center md:justify-between' : '',
      className,
    )}
  >
    <div className="min-w-0">
      {eyebrow && <CardEyebrow>{eyebrow}</CardEyebrow>}
      <CardTitle as="h2" className="type-h3">{title}</CardTitle>
      {description && (
        <p className="type-body-sm mt-1 max-w-xl text-text-secondary">{description}</p>
      )}
    </div>
    {(action || secondaryAction) && (
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {secondaryAction}
        {action}
      </div>
    )}
  </Card>
);

export interface StatCardProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  accent?: boolean;
  layout?: 'stack' | 'row';
  to?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  icon,
  label,
  value,
  hint,
  accent,
  layout = 'stack',
  to,
  className,
}) => (
  <Card
    to={to}
    className={cn(
      'flex w-full min-w-0 flex-col gap-3 p-[var(--app-card-pad)]',
      layout === 'row' && 'flex-row items-center',
      className,
    )}
  >
    <div className="flex min-w-0 items-center gap-2">
      {icon && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center text-text-muted [&_svg]:h-4 [&_svg]:w-4">
          {icon}
        </span>
      )}
      <span className="type-label uppercase text-text-muted">{label}</span>
    </div>
    <div className="min-w-0">
      <div className={cn('truncate font-mono text-lg font-bold leading-none tabular-nums', accent ? 'text-accent' : 'text-text-primary')}>
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-text-muted">{hint}</div>}
    </div>
  </Card>
);

export interface StatGroupCardItem {
  key?: string;
  icon?: React.ReactNode;
  label: React.ReactNode;
  value: React.ReactNode;
  accent?: boolean;
}

export interface StatGroupCardProps {
  stats: StatGroupCardItem[];
  label?: string;
  className?: string;
}

export const StatGroupCard: React.FC<StatGroupCardProps> = ({ stats, label, className }) => (
  <Card className={cn('overflow-hidden', className)}>
    <dl className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]" aria-label={label}>
      {stats.map((stat, index) => (
        <div
          key={stat.key ?? index}
          className={cn(
            'flex min-w-0 flex-col items-center justify-center gap-1 border-border-subtle px-4 py-[var(--app-card-pad)] text-center',
            index > 0 && 'border-t sm:border-t-0',
            index % 2 === 1 && 'border-l',
            index > 0 && 'sm:border-l',
          )}
        >
          {stat.icon && <span className="text-accent [&_svg]:h-4 [&_svg]:w-4">{stat.icon}</span>}
          <dd className={cn('w-full truncate type-h2 leading-none tabular-nums', stat.accent ? 'text-accent' : 'text-text-primary')}>
            {stat.value}
          </dd>
          <dt className="w-full truncate text-sm text-text-muted">{stat.label}</dt>
        </div>
      ))}
    </dl>
  </Card>
);
