import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Loader2 } from 'lucide-react';
import { IconArrowRight } from '@/shared/components/icons';
import CpLogo from '@/shared/components/CpLogo';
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
  price?: string | number;
  view?: ViewMode;
  className?: string;
  muted?: boolean;
  active?: boolean;
}

const DIFFICULTY_CLASSES: Record<string, string> = {
  beginner: 'badge-beginner',
  intermediate: 'badge-intermediate',
  advanced: 'badge-advanced',
};

export const DifficultyBadge: React.FC<{ difficulty: string }> = ({ difficulty }) => {
  const baseDiff = difficulty.split('-')[0].toLowerCase();
  const diffClass = DIFFICULTY_CLASSES[baseDiff] || 'badge-accent';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[12px] font-medium shrink-0 border ${diffClass}`}>
      <Star className="h-2.5 w-2.5" /> {baseDiff}
    </span>
  );
};

const hexToRgb = (hex?: string) => {
  if (!hex) return null;
  const normalized = hex.replace('#', '').trim();
  const full = normalized.length === 3
    ? normalized.split('').map((c) => c + c).join('')
    : normalized;
  if (full.length !== 6) return null;
  const value = Number.parseInt(full, 16);
  if (Number.isNaN(value)) return null;
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
};

const artworkStageStyle = (accentColor?: string): React.CSSProperties => {
  const rgb = hexToRgb(accentColor);
  const theme = rgb ? `${rgb.r}, ${rgb.g}, ${rgb.b}` : '6, 182, 111';
  return {
    backgroundImage: [
      `radial-gradient(ellipse 55% 50% at 50% 50%, rgba(0, 0, 0, 0.2), transparent 72%)`,
      `linear-gradient(145deg, rgba(${theme}, 0.16) 0%, rgba(${theme}, 0.06) 50%, rgba(${theme}, 0.02) 100%)`,
    ].join(', '),
  };
};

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
  accentColor,
  cpReward,
  duration,
  lessonsCount,
  modulesCount,
  progress,
  image,
  imageAlt = '',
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
  price,
  view = 'grid',
  className = '',
  muted = false,
  active = false,
}) => {
  const linkTarget = to || href;
  const isExpanded = view === 'expanded';
  const badgeAsset = id ? getLabBadgeAsset(id) : undefined;
  const artworkSrc = image || badgeAsset?.image;
  const artworkAlt = imageAlt || (artworkSrc ? `${title} artwork` : '');
  const isInteractiveEventTarget = (target: EventTarget | null) =>
    target instanceof Element &&
    Boolean(target.closest('button, a, input, textarea, select, [role="button"], label, [contenteditable="true"]'));

  const hasMeta =
    cpReward !== undefined ||
    Boolean(duration) ||
    Boolean(lessonsCount) ||
    Boolean(modulesCount) ||
    (price !== undefined && !isFree);

  const containerClasses = [
    'group/card relative rounded-2xl border border-border-subtle bg-surface transition-colors duration-[var(--dur-base)] ease-[var(--ease-smooth)] flex flex-col text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
    active ? 'border-accent/60' : '',
    isExpanded ? 'p-4 md:p-5 gap-3' : 'h-full min-h-[220px]',
    muted ? 'opacity-60 cursor-default' : 'hover:border-accent/40',
    className,
  ].join(' ');

  const renderDifficulty = () => {
    if (difficulty) {
      return <DifficultyBadge difficulty={difficulty} />;
    }
    if (badgeText) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[12px] font-medium shrink-0 border badge-accent">
          {badgeText}
        </span>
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
          className={compact ? 'h-full w-full object-contain' : 'h-full w-full object-contain p-6 sm:p-8 transition-transform duration-500 ease-[var(--ease-smooth)] group-hover/card:scale-[1.03]'}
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

  const hasArtwork = Boolean(badge || artworkSrc || icon);

  if (isExpanded) {
    const expandedContent = (
      <>
        <div className="flex items-start gap-4">
          {hasArtwork && (
            <div
              className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border-subtle bg-surface-raised sm:h-24 sm:w-24"
              style={artworkStageStyle(accentColor)}
            >
              {renderArtwork(true)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              {renderDifficulty()}
              {owned && (
                <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">
                  Owned
                </span>
              )}
              {isFree && !owned && (
                <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">
                  Free
                </span>
              )}
              {tags?.slice(0, 2).map((tag) => (
                <span key={tag} className="text-[12px] font-medium text-text-muted">
                  #{tag}
                </span>
              ))}
            </div>
            <h3 className="text-base font-medium text-text-primary group-hover/card:text-accent transition-colors leading-snug">
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-xs sm:text-sm text-text-muted leading-relaxed text-text-secondary line-clamp-2">
                {description}
              </p>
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
          <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
            <div className="flex items-center gap-3 text-[12px] tabular-nums text-text-muted">
              {cpReward !== undefined && (
                <span className="inline-flex items-center gap-1 font-medium text-accent">
                  <CpLogo className="h-3.5 w-3.5" alt="CyberPoints" />
                  {cpReward} CP
                </span>
              )}
              {duration && <span>{duration}</span>}
              {lessonsCount && <span>{lessonsCount} lessons</span>}
              {modulesCount && <span>{modulesCount} modules</span>}
              {price !== undefined && !isFree && (
                <span className="font-medium tabular-nums text-text-primary">{price}</span>
              )}
            </div>
            <div className="shrink-0">{renderAction()}</div>
          </div>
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
        <div
          className="relative aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-surface-raised"
          style={artworkStageStyle(accentColor)}
        >
          {renderArtwork(false)}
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
        <div className="flex items-center gap-1.5 flex-wrap mb-3">
          {renderDifficulty()}
          {!hasArtwork && owned && (
            <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">
              Owned
            </span>
          )}
          {!hasArtwork && isFree && !owned && (
            <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">
              Free
            </span>
          )}
          {tags?.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-md border border-border-subtle bg-surface-raised px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-text-muted"
            >
              {tag}
            </span>
          ))}
        </div>

        <h3 className="text-base font-medium text-text-primary group-hover/card:text-accent transition-colors leading-snug break-words mb-2">
          {title}
        </h3>

        {description && (
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed text-text-secondary line-clamp-3 mb-3">
            {description}
          </p>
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
          <div className={`flex items-center justify-between pt-3 border-t border-border-subtle ${typeof progress === 'number' ? '' : 'mt-auto'}`}>
            <div className="flex items-center gap-2 text-[12px] tabular-nums text-text-muted min-w-0">
              {cpReward !== undefined && (
                <span className="inline-flex items-center gap-1 font-medium text-accent">
                  <CpLogo className="h-3.5 w-3.5" alt="CyberPoints" />
                  {cpReward} CP
                </span>
              )}
              {duration && <span>{duration}</span>}
              {lessonsCount && <span>{lessonsCount} lessons</span>}
              {modulesCount && <span>{modulesCount} modules</span>}
              {price !== undefined && !isFree && (
                <span className="font-medium tabular-nums text-text-primary">{price}</span>
              )}
            </div>
            <div className="shrink-0 ml-3">{renderAction()}</div>
          </div>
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
