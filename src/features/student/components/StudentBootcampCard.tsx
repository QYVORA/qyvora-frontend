import React from 'react';
import {
  IconCheck,
  IconClock,
  IconLock,
  IconPlay,
} from '@/shared/components/icons';
import { AuthImage, Badge, Button } from '@/shared/components/ui';
import { Card, CardFooter, CardMeta } from '@/shared/components/ui/Card';
import BootcampBadge from '@/shared/components/BootcampBadge';
import { resolveBootcampBrand } from '@/shared/constants/bootcampBranding';
import ScrollReveal from '@/shared/components/ScrollReveal';
import { cn } from '@/shared/utils/cn';

export interface StudentBootcampCardData {
  id: string;
  title: string;
  description?: string;
  level?: string;
  duration?: string;
  priceLabel?: string;
  img: string;
  progress: number;
  isEnrolled?: boolean;
  isLocked?: boolean;
}

interface Props {
  data: StudentBootcampCardData;
  index?: number;
  onEnroll?: (data: StudentBootcampCardData) => void;
  onLocked?: (data: StudentBootcampCardData) => void;
}

const StudentBootcampCard: React.FC<Props> = ({ data, index = 0, onEnroll, onLocked }) => {
  const { id, title, description, level, duration, priceLabel, img, progress, isEnrolled, isLocked } = data;
  const brand = resolveBootcampBrand(id);
  const isComplete = progress === 100;
  const statusBadge = isLocked ? (
    <Badge variant="default" size="sm" icon={<IconLock className="h-2.5 w-2.5" />} className="shrink-0">
      Coming Soon
    </Badge>
  ) : isComplete ? (
    <Badge variant="accent" size="sm" icon={<IconCheck className="h-2.5 w-2.5" />} className="shrink-0">
      Completed
    </Badge>
  ) : isEnrolled ? (
    <Badge variant="accent" size="sm" icon={<IconPlay className="h-2.5 w-2.5" />} className="shrink-0">
      Active
    </Badge>
  ) : null;

  const cta = isLocked ? (
    <span className="inline-flex min-h-[48px] items-center rounded-md border border-border px-3 py-1.5 text-xs font-bold text-text-muted">
      Coming Soon
    </span>
  ) : isEnrolled ? (
    <Button to={`/dashboard/bootcamps/${id}`} size="sm" className="shrink-0">
      {isComplete ? 'Review Curriculum' : 'Continue Training'}
    </Button>
  ) : onEnroll ? (
    <Button size="sm" onClick={() => onEnroll(data)} className="shrink-0">
      Enroll Now
    </Button>
  ) : (
    <Button to={`/dashboard/bootcamps/${id}`} size="sm" className="shrink-0">
      Enroll Now
    </Button>
  );

  return (
    <ScrollReveal delay={index * 0.07} className="h-full">
      <Card
        className={cn(
          'relative flex h-full min-h-[220px] min-w-0 flex-col overflow-hidden',
          isLocked ? 'cursor-default opacity-40' : 'hover:border-accent/40',
        )}
        onClick={isLocked && onLocked ? () => onLocked(data) : undefined}
        ariaLabel={isLocked && onLocked ? `${title} (locked)` : undefined}
      >
        <div className="relative flex aspect-[16/9] w-full shrink-0 items-center justify-center overflow-hidden border-b border-border/50 bg-accent/[0.03]">
          {img ? (
            <AuthImage src={img} alt={title} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <img
              src={brand.logo}
              alt={brand.logoAlt}
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          )}
          {img && isComplete && (
            <span className="absolute left-3 top-3">
              <BootcampBadge bootcamp={id} decorative className="h-10 w-10" />
            </span>
          )}
          <div className="absolute right-3 top-3 flex flex-wrap justify-end gap-2">
            {level && (
              <Badge variant="default" size="sm" className="shrink-0">
                {level}
              </Badge>
            )}
            {statusBadge}
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 md:p-5">
          <h3 className={cn(
            'min-w-0 text-sm font-bold leading-snug sm:text-base md:text-lg',
            isLocked ? 'text-text-muted' : 'text-text-primary',
          )}
          >
            {title}
          </h3>
          {description && (
            <p className="line-clamp-3 text-xs leading-relaxed text-text-muted sm:text-sm">
              {description}
            </p>
          )}
          {progress > 0 && !isLocked && (
            <div className="min-w-0">
              <div className="mb-1 flex items-center justify-between gap-2 font-mono text-xs text-text-muted">
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-raised">
                <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <CardFooter className="min-w-0 flex-wrap gap-x-3 gap-y-1 pt-2">
            {duration && (
              <CardMeta icon={<IconClock className="h-3.5 w-3.5" />} className="text-xs text-text-muted">
                {duration}
              </CardMeta>
            )}
            {priceLabel && (
              <CardMeta className="text-xs text-accent">{priceLabel}</CardMeta>
            )}
            <span className="ml-auto shrink-0">{cta}</span>
          </CardFooter>
        </div>
      </Card>
    </ScrollReveal>
  );
};

export default React.memo(StudentBootcampCard);
