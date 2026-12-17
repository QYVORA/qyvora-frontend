import React from 'react';
import { cn } from '@/shared/utils/cn';
import { CardArtwork, type CardArtworkLayout } from './CardArtwork';

export interface CardMediaProps {
  image?: string;
  images?: string[];
  alt?: string;
  kind?: 'photo' | 'artwork' | 'logo';
  aspect?: string;
  progress?: number;
  badge?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  imageClassName?: string;
  artworkLayout?: CardArtworkLayout;
}

export const CardMedia: React.FC<CardMediaProps> = ({
  image,
  images,
  alt = '',
  kind = 'photo',
  aspect = 'aspect-[16/9]',
  progress,
  badge,
  children,
  className,
  imageClassName,
  artworkLayout,
}) => {
  const artworkImages = React.useMemo(
    () => Array.from(new Set([...(images ?? []), ...(image && kind !== 'photo' ? [image] : [])])),
    [image, images, kind],
  );
  const layered = kind !== 'photo' && artworkImages.length > 0;
  const showCover = kind === 'photo' && Boolean(image);

  return (
    <div
      className={cn(
        'relative w-full shrink-0 overflow-hidden border-b border-border-subtle bg-canvas',
        aspect,
        className,
      )}
    >
      {layered ? (
        <CardArtwork
          images={artworkImages}
          alt={alt}
          backgroundOnly={!children}
          layout={artworkLayout}
        />
      ) : showCover ? (
        <img
          src={image}
          alt={alt}
          width={1200}
          height={675}
          loading="lazy"
          decoding="async"
          className={cn('h-full w-full object-cover', imageClassName)}
        />
      ) : null}

      {children && (
        <div className="absolute inset-0 z-content-raised flex items-center justify-center p-6">
          {children}
        </div>
      )}

      {badge && <div className="absolute right-3 top-3 z-raised">{badge}</div>}

      {typeof progress === 'number' && progress > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-bg/40">
          <div
            className="h-full bg-accent transition-[width] duration-[var(--dur-slow)] ease-[var(--ease-smooth)]"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default CardMedia;
