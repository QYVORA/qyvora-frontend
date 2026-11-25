import React from 'react';
import { Link } from 'react-router-dom';
import {
  IconPlay,
  IconCheck,
  IconLock,
  IconClock,
} from '@/shared/components/icons';
import HpbAvatar from '@/shared/components/HpbAvatar';
import ScrollReveal from '../../../shared/components/ScrollReveal';

export interface StudentBootcampCardData {
  id: string;
  title: string;
  description?: string;
  level?: string;
  duration?: string;
  priceLabel?: string;
  img: string;
  progress: number;        // 0–100
  isEnrolled?: boolean;
  isLocked?: boolean;
}

interface Props {
  data: StudentBootcampCardData;
  index?: number;
  /** Called when the user clicks "Enroll now" — if omitted the button links directly */
  onEnroll?: (data: StudentBootcampCardData) => void;
  /** Called when the user clicks a locked card */
  onLocked?: (data: StudentBootcampCardData) => void;
}

const StudentBootcampCard: React.FC<Props> = ({ data, index = 0, onEnroll, onLocked }) => {
  const { id, title, description, level, duration, priceLabel, progress, isEnrolled, isLocked } = data;
  const isComplete = progress === 100;

  // Matches the catalogue row geometry used by LearningCard so bootcamp, course
  // and lab cards share one height inside the same grid.
  const cardClasses = `relative h-full min-h-[220px] rounded-2xl border border-border-subtle bg-surface p-4 md:p-5 transition-[border-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
    isLocked
      ? 'opacity-40 cursor-default'
      : 'hover:border-accent/40'
  }`;

  const BtnBase = 'px-3 py-1.5 rounded-lg text-xs sm:text-xs md:text-xs font-black uppercase tracking-widest bg-accent text-on-accent transition-[filter,transform] duration-[var(--dur-fast)] ease-[var(--ease-smooth)] group-hover/card:brightness-110 group-active:scale-95';

  const inner = (
    <>
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="min-w-0"></div>
        <div className="flex items-center gap-2 shrink-0">
          {level && (
            <span className="px-2 py-0.5 rounded-lg text-xs font-black uppercase tracking-widest border border-accent/20 bg-accent/10 text-accent">
              {level}
            </span>
          )}
          {isLocked && (
            <span className="px-2 py-0.5 rounded-lg text-xs font-black uppercase tracking-widest bg-surface-raised text-text-muted border border-border-subtle flex items-center gap-1">
              <IconLock size={10} /> {"Coming Soon"}
            </span>
          )}
          {isComplete && !isLocked && (
            <span className="px-2 py-0.5 rounded-lg bg-accent text-on-accent text-xs font-black uppercase tracking-widest flex items-center gap-1">
              <IconCheck size={10} /> {"Completed"}
            </span>
          )}
          {isEnrolled && !isComplete && !isLocked && (
            <span className="px-2 py-0.5 rounded-lg bg-accent/20 text-accent text-xs font-black uppercase tracking-widest flex items-center gap-1">
              <IconPlay size={8} /> {"Active"}
            </span>
          )}
        </div>
      </div>

      <h3 className={`text-sm sm:text-base md:text-lg lg:text-xl font-black leading-snug break-words transition-colors mb-1 ${
        isLocked ? 'text-text-muted' : 'text-text-primary group-hover/card:text-accent'
      }`}>
        {title}
      </h3>

      <div className="flex-1 min-h-0 mb-2 flex flex-col">
        {description && (
          <p className="text-xs sm:text-sm text-text-muted line-clamp-3 leading-relaxed">{description}</p>
        )}
        <div className="flex-1 min-h-[64px] w-full flex items-center justify-center">
          <HpbAvatar variant="phase1" className="h-full w-auto max-h-full max-w-full" />
        </div>
      </div>

      {/* Progress bar */}
      {progress > 0 && !isLocked && (
        <div className="mb-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-mono text-text-muted">{progress}%</span>
          </div>
          <div className="h-1.5 bg-surface-raised rounded-full overflow-hidden">
            <div className="h-full bg-accent transition-[width] duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-auto pt-2">
        {duration && (
          <span className="flex items-center gap-1.5 text-xs sm:text-xs font-black uppercase tracking-widest text-text-muted">
            <IconClock size={12} /> {duration}
          </span>
        )}
        {priceLabel && (
          <span className="text-xs sm:text-xs font-black uppercase tracking-widest text-accent">{priceLabel}</span>
        )}
        <div className="ml-auto">
          {isLocked ? (
            <span className="px-3 py-1.5 rounded-lg text-xs sm:text-xs font-black uppercase tracking-widest bg-surface-raised text-text-muted border border-border-subtle">
              {"Coming Soon"}
            </span>
          ) : isEnrolled ? (
            <Link
              to={`/dashboard/bootcamps/${id}`}
              className={BtnBase}
            >
              {isComplete ? "Review Curriculum" : "Continue Training"}
            </Link>
          ) : onEnroll ? (
            <button
              onClick={() => onEnroll(data)}
              className={BtnBase}
            >
              {"Enroll Now"}
            </button>
          ) : (
            <Link
              to={`/dashboard/bootcamps/${id}`}
              className={BtnBase}
            >
              {"Enroll Now"}
            </Link>
          )}
        </div>
      </div>
    </>
  );

  return (
    <ScrollReveal delay={index * 0.07} className="h-full">
      {isLocked && onLocked ? (
        <div
          className={cardClasses}
          style={{ boxShadow: 'var(--card-shimmer)' }}
          onClick={() => onLocked(data)}
          role="button"
          tabIndex={0}
          aria-label={`${title} (locked)`}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select, [role="button"], label, [contenteditable="true"]')) return;
            e.preventDefault();
            onLocked(data);
          }}
        >
          {inner}
        </div>
      ) : (
        <div className={cardClasses} style={{ boxShadow: 'var(--card-shimmer)' }}>
          {inner}
        </div>
      )}
    </ScrollReveal>
  );
};

export default StudentBootcampCard;
