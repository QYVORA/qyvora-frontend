import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { IconArrowRight } from '@/shared/components/icons';
import Badge from '@/shared/components/ui/Badge';
import { CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';
import { CpAmount, DifficultyBadge } from '@/shared/components/domain';

export { DifficultyBadge };
import { getLabBadgeAsset } from '@/shared/learning/labBadges';
import type { ViewMode } from '@/shared/components/card-collection';

export type LearningCardType = 'lab' | 'course' | 'bootcamp' | 'lesson' | 'product' | 'resource';

export interface LearningCardProps {
  id?: string;
  type?: LearningCardType;
  title: string;
  description?: string;
  to?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | string;
  badge?: React.ReactNode;
  badgeText?: string;
  accentColor?: string;
  cpReward?: string | number;
  duration?: string;
  lessonsCount?: number | string;
  modulesCount?: number | string;
  progress?: number;
  image?: string;
  imageAlt?: string;
  /** Official programme artwork used as the slanted background in card media. */
  heroArtSrc?: string;
  /** Additional official artwork rendered as layered, slanted card media. */
  backgroundArtworks?: string[];
  icon?: React.ReactNode;
  tags?: string[];
  accessLabel?: string;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
  /** Set false for informational cards with no destination (the action pill would be dead). */
  showAction?: boolean;
  isActionDisabled?: boolean;
  isActionLoading?: boolean;
  onActionClick?: (e: React.MouseEvent) => void;
  owned?: boolean;
  isFree?: boolean;
  isPremium?: boolean;
  price?: string | number;
  view?: ViewMode;
  className?: string;
  muted?: boolean;
  active?: boolean;
  /** Pricing information for bootcamps - shows paid badge and price details */
  bootcampPricing?: {
    isFree: boolean;
    label: string;
    amount?: string;
    installmentBreakdown?: string;
  };
}

const ART_LAYERS = [
  'right-[-8%] top-[-18%] h-[138%] -rotate-12 opacity-30',
  'right-[22%] bottom-[-22%] h-[96%] rotate-[14deg] opacity-20',
  'right-[-18%] bottom-[-30%] h-[78%] rotate-[28deg] opacity-[0.14]',
  'right-[36%] top-[4%] h-[62%] -rotate-[24deg] opacity-[0.10]',
];

const LearningCardArtwork: React.FC<{ images: string[]; label: string }> = ({ images, label }) => (
  <div className="absolute inset-0 overflow-hidden bg-canvas">
    {images.slice(0, ART_LAYERS.length).map((src, index) => (
      <img
        key={`${src}-${index}`}
        src={src}
        alt={index === 0 ? label : ''}
        loading="lazy"
        decoding="async"
        className={`pointer-events-none absolute w-auto max-w-none select-none object-contain ${ART_LAYERS[index]}`}
      />
    ))}
    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/45 to-transparent" />
  </div>
);

export const LearningCard: React.FC<LearningCardProps> = ({
  id,
  type = 'lab',
  title,
  description,
  to,
  href,
  external,
  onClick,
  difficulty,
  badge,
  badgeText,
  cpReward,
  duration,
  lessonsCount,
  modulesCount,
  progress,
  image,
  imageAlt = '',
  heroArtSrc,
  backgroundArtworks,
  icon,
  tags,
  accessLabel,
  actionLabel,
  actionIcon,
  showAction = true,
  isActionDisabled = false,
  isActionLoading = false,
  onActionClick,
  owned,
  isFree,
  isPremium = false,
  price,
  view = 'grid',
  className = '',
  muted = false,
  active = false,
  bootcampPricing,
}) => {
  const linkTarget = to || href;
  const isExpanded = view === 'expanded';
  const badgeAsset = id ? getLabBadgeAsset(id) : undefined;
  const artworkSrc = image || badgeAsset?.image;
  const mediaArtwork = Array.from(new Set([
    ...(artworkSrc ? [artworkSrc] : []),
    ...(heroArtSrc ? [heroArtSrc] : []),
    ...(backgroundArtworks ?? []),
  ]));
  const artworkAlt = imageAlt || (mediaArtwork.length > 0 ? `${title} artwork` : '');
  const isInteractiveEventTarget = (target: EventTarget | null) =>
    target instanceof Element &&
    Boolean(target.closest('button, a, input, textarea, select, [role="button"], label, [contenteditable="true"]'));

  const hasMeta =
    cpReward !== undefined ||
    Boolean(duration) ||
    Boolean(lessonsCount) ||
    Boolean(modulesCount) ||
    (price !== undefined && !isFree) ||
    Boolean(bootcampPricing?.installmentBreakdown);

  const containerClasses = [
    'group/card relative rounded-2xl border border-border-subtle bg-surface transition-colors duration-[var(--dur-base)] ease-[var(--ease-smooth)] flex flex-col text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
    isPremium && !active ? 'border-accent/30' : '',
    active ? 'border-accent/60' : '',
    isExpanded ? 'p-4 md:p-5 gap-3' : 'h-full min-h-[220px]',
    muted ? 'opacity-60 cursor-default' : 'hover:border-accent/40',
    className,
  ].join(' ');

  const showPremiumBadge = isPremium && !tags?.some((tag) => tag.toLowerCase() === 'premium');
  const showPaidBadge = bootcampPricing && !bootcampPricing.isFree;

  const renderDifficulty = () => {
    if (difficulty) {
      return <DifficultyBadge difficulty={difficulty} />;
    }
    if (badgeText) {
      return (
        <Badge variant="accent" size="sm" className="shrink-0 badge-accent">
          {badgeText}
        </Badge>
      );
    }
    return null;
  };

  const renderAction = () => {
    if (!showAction) return null;
    const defaultLabel = type === 'lab' ? 'Launch' : type === 'course' ? 'Start Lab' : 'View';
    const label = actionLabel || defaultLabel;

    const actionContent = (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-[13px] font-medium text-on-accent transition-colors hover:bg-accent/90 ${
          isActionDisabled ? 'opacity-50 pointer-events-none' : ''
        }`}
      >
        {isActionLoading ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <>
            {label} {actionIcon || <IconArrowRight size={12} className="inline-block" />}
          </>
        )}
      </span>
    );

    if (onActionClick) {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onActionClick(e);
          }}
          disabled={isActionDisabled || isActionLoading}
          className="shrink-0"
        >
          {actionContent}
        </button>
      );
    }

    return actionContent;
  };

  const renderArtwork = (compact = false) => {
    if (badge) {
      return (
        <div className={compact ? 'flex h-16 w-16 shrink-0 items-center justify-center' : 'flex h-full w-full items-center justify-center p-6 sm:p-8'}>
          {badge}
        </div>
      );
    }
    if (artworkSrc) {
      return (
        <img
          src={artworkSrc}
          alt={artworkAlt}
          width={compact ? 96 : 640}
          height={compact ? 96 : 400}
          loading="lazy"
          decoding="async"
          className={compact ? 'h-full w-full object-contain' : 'h-full w-full object-contain p-3 sm:p-4'}
        />
      );
    }
    if (mediaArtwork.length > 0) {
      return (
        <img
          src={mediaArtwork[0]}
          alt={artworkAlt}
          width={compact ? 96 : 640}
          height={compact ? 96 : 400}
          loading="lazy"
          decoding="async"
          className={compact ? 'h-full w-full object-contain' : 'h-full w-full object-contain p-6 sm:p-8'}
        />
      );
    }
    if (icon) {
      return (
        <div className={compact ? 'flex h-14 w-14 shrink-0 items-center justify-center text-accent' : 'flex h-full w-full items-center justify-center p-8 text-accent [&_svg]:h-20 [&_svg]:w-20'}>
          {icon}
        </div>
      );
    }
    return null;
  };

  const hasArtwork = Boolean(badge || artworkSrc || icon || heroArtSrc || backgroundArtworks?.length);

  if (isExpanded) {
    const expandedContent = (
      <>
        <div className="flex items-start gap-4">
          {hasArtwork && (
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border-subtle bg-canvas sm:h-24 sm:w-24">
              {renderArtwork(true)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <CardHeader className="mb-1.5 min-w-0 flex-wrap">
              {showPaidBadge && (
                <Badge variant="warning" size="sm" className="shrink-0">
                  {bootcampPricing.label}
                </Badge>
              )}
              {renderDifficulty()}
              {showPremiumBadge && (
                <Badge variant="accent" size="sm" className="shrink-0">
                  Premium
                </Badge>
              )}
              {owned && (
                <Badge variant="accent" size="sm" className="shrink-0">
                  Owned
                </Badge>
              )}
              {isFree && !owned && (
                <Badge variant="accent" size="sm" className="shrink-0">
                  Free
                </Badge>
              )}
              {tags?.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="default" size="sm" className="shrink-0">
                  #{tag}
                </Badge>
              ))}
            </CardHeader>
            <h3 className="text-base font-medium text-text-primary group-hover/card:text-accent transition-colors leading-snug">
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-xs sm:text-sm text-text-muted leading-relaxed text-text-secondary line-clamp-2">
                {description}
              </p>
            )}
            {bootcampPricing && bootcampPricing.installmentBreakdown && (
              <div className="mt-2 rounded-md border border-border-subtle bg-surface-raised px-3 py-2">
                <p className="text-sm font-medium text-text-primary">{bootcampPricing.installmentBreakdown}</p>
              </div>
            )}
            {accessLabel && (
              <p className="mt-1 text-[12px] font-medium text-warning">{accessLabel}</p>
            )}
          </div>
        </div>

        {typeof progress === 'number' && (
          <div className="w-full bg-surface-raised h-1 rounded-full overflow-hidden">
            <div className="bg-accent h-full rounded-full transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-smooth)]" style={{ width: `${progress}%` }} />
          </div>
        )}

        {showAction || hasMeta ? (
          <CardFooter className="min-w-0 border-t border-border-subtle pt-2">
            <div className="flex min-w-0 items-center gap-3 text-[12px] tabular-nums text-text-muted">
              {cpReward !== undefined && (
                <CardMeta><CpAmount value={cpReward} className="text-sm" /></CardMeta>
              )}
              {duration && <CardMeta>{duration}</CardMeta>}
              {lessonsCount && <CardMeta>{lessonsCount} lessons</CardMeta>}
              {modulesCount && <CardMeta>{modulesCount} modules</CardMeta>}
              {price !== undefined && !isFree && (
                <CardMeta className="font-medium text-text-primary">{price}</CardMeta>
              )}
            </div>
            <div className="shrink-0">{renderAction()}</div>
          </CardFooter>
        ) : null}
      </>
    );

    if (linkTarget && !external) {
      return (
        <Link to={linkTarget} className={containerClasses}>
          {expandedContent}
        </Link>
      );
    }
    if (linkTarget && external) {
      return (
        <a href={linkTarget} target="_blank" rel="noopener noreferrer" className={containerClasses}>
          {expandedContent}
        </a>
      );
    }
    if (onClick) {
      return (
        <div role="button" tabIndex={0} onClick={onClick} aria-label={title} onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          if (isInteractiveEventTarget(e.target)) return;
          e.preventDefault();
          onClick();
        }} className={containerClasses}>
          {expandedContent}
        </div>
      );
    }
    return <div className={containerClasses}>{expandedContent}</div>;
  }

  const gridContent = (
    <>
      {hasArtwork && (
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-canvas">
          {mediaArtwork.length > 0 ? (
            <LearningCardArtwork images={mediaArtwork} label={artworkAlt} />
          ) : (
            <div className="relative z-content-raised h-full w-full">
              {renderArtwork(false)}
            </div>
          )}
          {type === 'lab' && artworkSrc && (
            <div className="pointer-events-none absolute inset-0 z-content-raised flex items-center justify-center" aria-hidden="true">
              <img
                src={artworkSrc}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-[72%] w-auto max-w-[34%] object-contain"
              />
            </div>
          )}
          {owned && (
            <span className="absolute top-3 right-3 z-raised rounded-md bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">
              Owned
            </span>
          )}
          {isFree && !owned && (
            <span className="absolute top-3 right-3 z-raised rounded-md bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">
              Free
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-4 md:p-5">
        <CardHeader className="mb-3 min-w-0 flex-wrap gap-1.5">
          {showPaidBadge && (
            <Badge variant="warning" size="sm" className="shrink-0">
              {bootcampPricing.label}
            </Badge>
          )}
          {renderDifficulty()}
          {showPremiumBadge && (
            <Badge variant="accent" size="sm" className="shrink-0">
              Premium
            </Badge>
          )}
          {!hasArtwork && owned && (
            <Badge variant="accent" size="sm" className="shrink-0">
              Owned
            </Badge>
          )}
          {!hasArtwork && isFree && !owned && (
            <Badge variant="accent" size="sm" className="shrink-0">
              Free
            </Badge>
          )}
          {tags?.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="default" size="sm" className="shrink-0">
              {tag}
            </Badge>
          ))}
        </CardHeader>

        <h3 className="text-base font-medium text-text-primary group-hover/card:text-accent transition-colors leading-snug break-words mb-2">
          {title}
        </h3>

        {description && (
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed text-text-secondary line-clamp-3 mb-3">
            {description}
          </p>
        )}
        
        {bootcampPricing && bootcampPricing.installmentBreakdown && (
          <div className="mb-3 rounded-md border border-border-subtle bg-surface-raised px-3 py-2">
            <p className="text-sm font-medium text-text-primary">{bootcampPricing.installmentBreakdown}</p>
          </div>
        )}
        
        {accessLabel && (
          <p className="mb-3 text-[12px] font-medium text-warning">{accessLabel}</p>
        )}

        {typeof progress === 'number' && (
          <div className="w-full bg-surface-raised h-1 rounded-full overflow-hidden mt-auto mb-3">
            <div className="bg-accent h-full rounded-full transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-smooth)]" style={{ width: `${progress}%` }} />
          </div>
        )}

        {showAction || hasMeta ? (
          <CardFooter className={`min-w-0 border-t border-border-subtle pt-3 ${typeof progress === 'number' ? '!mt-0' : ''}`}>
            <div className="flex min-w-0 items-center gap-2 text-[12px] tabular-nums text-text-muted">
              {cpReward !== undefined && (
                <CardMeta><CpAmount value={cpReward} className="text-sm" /></CardMeta>
              )}
              {duration && <CardMeta>{duration}</CardMeta>}
              {lessonsCount && <CardMeta>{lessonsCount} lessons</CardMeta>}
              {modulesCount && <CardMeta>{modulesCount} modules</CardMeta>}
              {price !== undefined && !isFree && (
                <CardMeta className="font-medium text-text-primary">{price}</CardMeta>
              )}
            </div>
            <div className="ml-3 shrink-0">{renderAction()}</div>
          </CardFooter>
        ) : null}
      </div>
    </>
  );

  if (linkTarget && !external) {
    return (
      <Link to={linkTarget} className={containerClasses}>
        {gridContent}
      </Link>
    );
  }
  if (linkTarget && external) {
    return (
      <a href={linkTarget} target="_blank" rel="noopener noreferrer" className={containerClasses}>
        {gridContent}
      </a>
    );
  }
  if (onClick) {
    return (
      <div role="button" tabIndex={0} onClick={onClick} aria-label={title} onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          if (isInteractiveEventTarget(e.target)) return;
          e.preventDefault();
          onClick();
        }} className={containerClasses}>
        {gridContent}
      </div>
    );
  }
  return <div className={containerClasses}>{gridContent}</div>;
};

export default LearningCard;
