/**
 * Shared Card components — three variants used across the whole site.
 *
 * CardBase   — plain surface card (no image). Used for stats, steps, text content.
 * CardMedia  — card with a top cover image. Used for bootcamps, products, services.
 * CardStat   — compact horizontal stat card. Used for metrics, leaderboard rows.
 *
 * All variants share the same border, radius, background, and shimmer token so
 * every card on the site looks like it belongs to the same family.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import hpbCoverImg from '@/assets/bootcamp/hpb-cover.webp';
import { cn } from '@/shared/utils/cn';

// ─────────────────────────────────────────────────────────────────────────────
// CARD BASE — no image, just a padded surface
// ─────────────────────────────────────────────────────────────────────────────
interface CardBaseProps {
  children: React.ReactNode;
  className?: string;
  /** If provided the whole card becomes a link */
  href?: string;
  to?: string;
  /** Use for external links */
  external?: boolean;
  onClick?: () => void;
  /** Accessible name for the interactive card (role="button" branch). */
  ariaLabel?: string;
  /** Highlight the border with accent colour */
  active?: boolean;
  /** Dim the card (locked / disabled state) */
  muted?: boolean;
}

export const CardBase: React.FC<CardBaseProps> = ({
  children,
  className = '',
  href,
  to,
  external,
  onClick,
  ariaLabel,
  active,
  muted,
}) => {
  const linkTarget = to || href;
  const base = [
    'terminal-card group relative flex flex-col overflow-hidden rounded-2xl border bg-bg-card transition-[border-color,box-shadow,background-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
    active  ? 'border-accent/60'                         : 'border-accent/50',
    muted   ? 'opacity-60 cursor-default'                : 'hover:border-accent/60',
    className,
  ].join(' ');

  const style = { boxShadow: 'var(--card-shimmer)' };

  if (linkTarget && !external) {
    return <Link to={linkTarget} className={base} style={style}>{children}</Link>;
  }
  if (linkTarget && external) {
    return <a href={linkTarget} target="_blank" rel="noopener noreferrer" className={base} style={style}>{children}</a>;
  }
  if (onClick) {
    return (
        <div role="button" tabIndex={0} onClick={onClick} aria-label={ariaLabel}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select, [role="button"], label, [contenteditable="true"]')) return;
            e.preventDefault();
            onClick();
          }}
          className={base} style={style}
        >
        {children}
      </div>
    );
  }
  return <div className={base} style={style}>{children}</div>;
};

// ─────────────────────────────────────────────────────────────────────────────
// CARD MEDIA — cover image on top, body below
// ─────────────────────────────────────────────────────────────────────────────
export type CardMediaAspect = 'aspect-[16/9]';

interface CardMediaProps {
  /** Image src */
  image: string;
  /** Alt text */
  imageAlt?: string;
  /** Stable visual ratio. Square media is not permitted. */
  imageAspect?: CardMediaAspect;
  /** Badges rendered inside the image area (absolute positioned) */
  imageBadges?: React.ReactNode;
  /** Thin progress bar at the very bottom edge of the image */
  imageProgress?: number;
  /** Card body content */
  children: React.ReactNode;
  className?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  active?: boolean;
  muted?: boolean;
  /** Extra classes for the image element */
  imageClassName?: string;
}

export const CardMedia: React.FC<CardMediaProps> = ({
  image,
  imageAlt = '',
  imageAspect = 'aspect-[16/9]',
  imageBadges,
  imageProgress,
  children,
  className = '',
  href,
  external,
  onClick,
  active,
  muted,
  imageClassName = '',
}) => {
  const body = (
    <>
      {/* Image area */}
      <div className={`relative overflow-hidden ${imageAspect}`}>
        <img
          src={image}
          alt={imageAlt}
          width={1200}
          height={675}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
            muted ? 'grayscale brightness-50' : ''
          } ${imageClassName}`}
          onError={(e) => {
            const el = e.currentTarget;
            if (!el.dataset.fallbackApplied) {
              el.dataset.fallbackApplied = '1';
              el.src = hpbCoverImg;
            }
          }}
        />
        {imageBadges}
        {typeof imageProgress === 'number' && imageProgress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-bg/40">
            <div
              className="h-full bg-accent transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-smooth)]"
              style={{ width: `${imageProgress}%` }}
            />
          </div>
        )}
      </div>
      {/* Body */}
      <div className="flex flex-1 flex-col p-4">{children}</div>
    </>
  );

  return (
    <CardBase
      href={href}
      external={external}
      onClick={onClick}
      active={active}
      muted={muted}
      className={`flex-col ${className}`}
    >
      {body}
    </CardBase>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// CARD STAT — compact horizontal layout: icon | value | optional label
// ─────────────────────────────────────────────────────────────────────────────
interface CardStatProps {
  icon?: React.ReactNode;
  value: React.ReactNode;
  label?: React.ReactNode;
  className?: string;
  href?: string;
  accent?: boolean;
}

export const CardStat: React.FC<CardStatProps> = ({
  icon,
  value,
  label,
  className = '',
  href,
  accent,
}) => {
  const inner = (
    <div className={`flex items-center gap-4 p-5 md:p-4 ${className}`}>
      {icon && (
        <div className={`flex h-12 w-12 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-md ${
          accent ? 'bg-accent-dim text-accent' : 'bg-bg text-text-muted'
        }`}>
          {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'w-6 h-6 md:w-5 md:h-5' }) : icon}
        </div>
      )}
      <div className="min-w-0">
        <div className={`truncate text-[clamp(14px,4.4vw,18px)] font-bold leading-none tabular-nums md:text-xl ${accent ? 'text-accent' : 'text-text-primary'}`}>
          {value}
        </div>
        {label && (
          <div className="mt-1 truncate text-[12px] text-text-muted">
            {label}
          </div>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        to={href}
        className="group block overflow-hidden card-accent bg-bg-card transition-colors hover:shadow-[var(--card-shadow)]"
        style={{ boxShadow: 'var(--card-shimmer)' }}
      >
        {inner}
      </Link>
    );
  }

  return (
    <div
      className="overflow-hidden card-accent bg-bg-card"
      style={{ boxShadow: 'var(--card-shimmer)' }}
    >
      {inner}
    </div>
  );
};

export { default as LearningCard, DifficultyBadge } from '../learning/LearningCard';
export type { LearningCardProps, LearningCardType } from '../learning/LearningCard';

// ─────────────────────────────────────────────────────────────────────────────
// CALM CARD — composable surface for migrated UI (Product UI Redesign Audit).
// Quiet by default: canvas step (surface), 12px radius, subtle border, no glow,
// no shimmer, no hover-transform. Accent border ONLY signals selection.
// ─────────────────────────────────────────────────────────────────────────────
export interface CardProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'section' | 'li';
  /** Anchor target — for `scrollIntoView` / in-page deep links. */
  id?: string;
  /** Accent border — reserved for the single selected/active surface. */
  selected?: boolean;
  /** Link behaviour (router or external). */
  to?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  /** Accessible name for the interactive card (role="button" branch). */
  ariaLabel?: string;
  /** Dim the card for locked/unavailable states. */
  muted?: boolean;
  /** Visibly indicate the whole card is the interactive target. */
  interactive?: boolean;
  /**
   * default — card on the page (bg-surface, 1px border)
   * nested  — panel inside a card (bg-canvas, same border)
   * raised  — menus / collapsed accordion rows (bg-surface-raised, no border)
   */
  variant?: 'default' | 'nested' | 'raised';
  /** Quiet accent gradient for featured surfaces only. */
  tone?: 'feature' | 'hero' | 'strip' | 'header';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  as = 'div',
  id,
  selected,
  to,
  href,
  external,
  onClick,
  ariaLabel,
  muted,
  interactive,
  variant = 'default',
  tone,
}) => {
  const Tag = as as React.ElementType;
  const surface =
    variant === 'nested'
      ? 'bg-canvas border border-border-subtle'
      : variant === 'raised'
        ? 'bg-surface-raised'
        : 'bg-surface border border-border-subtle';
  const toneClass = tone
    ? {
        feature: 'bg-gradient-feature border border-border-subtle',
        hero: 'bg-gradient-hero border border-border-subtle',
        strip: 'bg-gradient-strip border border-border-subtle',
        header: 'bg-gradient-header border border-border-subtle',
      }[tone]
    : surface;
  const classes = [
    'rounded-2xl',
    toneClass,
    selected ? 'border-accent/60 bg-accent/[0.06]' : '',
    interactive || onClick || to || href ? 'hover:border-text-muted/30' : '',
    muted ? 'opacity-55 cursor-default' : '',
    onClick || to || href ? 'transition-colors duration-[var(--dur-fast)] ease-[var(--ease-smooth)]' : '',
    className,
  ].join(' ');

  if (to) {
    return (
      <Link to={to} id={id} aria-label={ariaLabel} className={`${classes} block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a
        href={href}
        id={id}
        aria-label={ariaLabel}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className={`${classes} block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
      >
        {children}
      </a>
    );
  }
  if (onClick) {
    return (
      <div
        id={id}
        role="button"
        tabIndex={0}
        onClick={onClick}
        aria-label={ariaLabel}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick())}
        className={`${classes} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
      >
        {children}
      </div>
    );
  }
  return <Tag id={id} aria-label={ariaLabel} className={classes}>{children}</Tag>;
};

// ─────────────────────────────────────────────────────────────────────────────
// METRIC — compact stat without a mandatory card shell. Composes with dividers
// or a Card when grouping is needed.
// ─────────────────────────────────────────────────────────────────────────────
export interface MetricProps {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  to?: string;
  className?: string;
  /** Green for progress/success semantics only. */
  accent?: boolean;
}

export const Metric: React.FC<MetricProps> = ({
  label,
  value,
  hint,
  icon,
  to,
  className = '',
  accent,
}) => {
  const inner = (
    <div className={`flex items-start gap-3 ${className}`}>
      {icon && (
        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center ${accent ? 'text-accent' : 'text-text-secondary'}`}>
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <div className={`font-mono text-lg font-bold leading-tight tabular-nums ${accent ? 'text-accent' : 'text-text-primary'}`}>
          {value}
        </div>
        <div className="mt-0.5 type-label text-text-tertiary leading-tight">{label}</div>
        {hint && <div className="mt-1 type-meta leading-snug">{hint}</div>}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        {inner}
      </Link>
    );
  }
  return inner;
};

interface CardSlotProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardHeader: React.FC<CardSlotProps> = ({ children, className, ...props }) => (
  <div className={cn('flex min-w-0 items-center gap-2', className)} {...props}>{children}</div>
);

export const CardFooter: React.FC<CardSlotProps> = ({ children, className, ...props }) => (
  <div className={cn('mt-auto flex min-w-0 flex-wrap items-center justify-between gap-2 pt-3', className)} {...props}>
    {children}
  </div>
);

interface CardMetaProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const CardMeta: React.FC<CardMetaProps> = ({ children, icon, className, ...props }) => (
  <span className={cn('inline-flex min-w-0 items-center gap-1.5', className)} {...props}>
    {icon && <span className="shrink-0 [&_svg]:h-3.5 [&_svg]:w-3.5">{icon}</span>}
    <span className="min-w-0 truncate">{children}</span>
  </span>
);

export default {
  Base: CardBase,
  Media: CardMedia,
  Stat: CardStat,
};
