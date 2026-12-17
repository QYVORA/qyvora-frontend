import React from 'react';
import { cn } from '@/shared/utils/cn';

export const CARD_ART_LAYERS = [
  'right-[-8%] top-[-18%] h-[138%] -rotate-12 opacity-30',
  'right-[22%] bottom-[-22%] h-[96%] rotate-[14deg] opacity-20',
  'right-[-18%] bottom-[-30%] h-[78%] rotate-[28deg] opacity-[0.14]',
  'right-[36%] top-[4%] h-[62%] -rotate-[24deg] opacity-[0.10]',
];

export const SHOWCASE_ART_LAYERS = [
  'left-[-10%] top-[-14%] h-[84%] -rotate-12 opacity-50',
  'right-[-12%] top-[-6%] h-[74%] rotate-[14deg] opacity-40',
  'left-[0%] bottom-[-22%] h-[66%] rotate-[20deg] opacity-30',
  'right-[2%] bottom-[-24%] h-[70%] -rotate-[18deg] opacity-25',
  'left-[30%] top-[18%] h-[48%] -rotate-[6deg] opacity-20',
  'right-[32%] top-[24%] h-[44%] rotate-[8deg] opacity-[0.16]',
] as const;

const SHOWCASE_PAIR_ART_LAYERS = [
  'left-[5%] top-[6%] h-[84%] -rotate-12 opacity-[0.45]',
  'right-[5%] bottom-[6%] h-[84%] rotate-[14deg] opacity-[0.4]',
] as const;

const BACKGROUND_ART_LAYERS = [
  'right-[-8%] top-[-18%] h-[138%] -rotate-12 opacity-100',
  'right-[22%] bottom-[-22%] h-[96%] rotate-[14deg] opacity-100',
  'right-[-18%] bottom-[-30%] h-[78%] rotate-[28deg] opacity-100',
  'right-[36%] top-[4%] h-[62%] -rotate-[24deg] opacity-100',
];

export type CardArtworkLayout = 'card' | 'showcase';

export interface CardArtworkProps {
  images: string[];
  alt?: string;
  className?: string;
  backgroundOnly?: boolean;
  layout?: CardArtworkLayout;
}

export const CardArtwork: React.FC<CardArtworkProps> = ({
  images,
  alt = '',
  className,
  backgroundOnly = false,
  layout = 'card',
}) => {
  const artworkLayers =
    layout === 'showcase'
      ? images.length === 2
        ? SHOWCASE_PAIR_ART_LAYERS
        : SHOWCASE_ART_LAYERS
      : backgroundOnly
        ? BACKGROUND_ART_LAYERS
        : CARD_ART_LAYERS;

  return (
    <div className={cn('absolute inset-0 overflow-hidden bg-canvas', className)} aria-hidden={!alt}>
      {layout === 'card' && (
        <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-accent/28 via-accent/14 to-accent/5"
        />
      )}
      {images.slice(0, artworkLayers.length).map((src, index) => (
        <img
              key={`${src}-${index}`}
              src={src}
              alt={index === 0 ? alt : ''}
              loading="lazy"
              decoding="async"
              className={cn(
                'pointer-events-none absolute w-auto max-w-none select-none object-contain',
                artworkLayers[index],
              )}
        />
      ))}
      {layout === 'showcase' ? (
        <>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-canvas/70 via-transparent to-canvas/60"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-canvas/80 to-transparent"
              />
        </>
      ) : (
        <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-canvas/35 via-canvas/5 to-transparent"
        />
      )}
    </div>
  );
};

export default CardArtwork;
