import React from 'react';
import { cn } from '@/shared/utils/cn';

export const CARD_ART_LAYERS = [
  'right-[-8%] top-[-18%] h-[138%] -rotate-12 opacity-30',
  'right-[22%] bottom-[-22%] h-[96%] rotate-[14deg] opacity-20',
  'right-[-18%] bottom-[-30%] h-[78%] rotate-[28deg] opacity-[0.14]',
  'right-[36%] top-[4%] h-[62%] -rotate-[24deg] opacity-[0.10]',
];

const BACKGROUND_ART_LAYERS = [
  'right-[-8%] top-[-18%] h-[138%] -rotate-12 opacity-100',
  'right-[22%] bottom-[-22%] h-[96%] rotate-[14deg] opacity-100',
  'right-[-18%] bottom-[-30%] h-[78%] rotate-[28deg] opacity-100',
  'right-[36%] top-[4%] h-[62%] -rotate-[24deg] opacity-100',
];

export interface CardArtworkProps {
  images: string[];
  alt?: string;
  className?: string;
  backgroundOnly?: boolean;
}

export const CardArtwork: React.FC<CardArtworkProps> = ({
  images,
  alt = '',
  className,
  backgroundOnly = false,
}) => (
  <div className={cn('absolute inset-0 overflow-hidden bg-canvas', className)} aria-hidden={!alt}>
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-gradient-to-br from-accent/35 via-accent/16 to-bg-elevated"
    />
    {images.slice(0, CARD_ART_LAYERS.length).map((src, index) => (
      <img
        key={`${src}-${index}`}
        src={src}
        alt={index === 0 ? alt : ''}
        loading="lazy"
        decoding="async"
        className={cn(
          'pointer-events-none absolute w-auto max-w-none select-none object-contain',
          backgroundOnly ? BACKGROUND_ART_LAYERS[index] : CARD_ART_LAYERS[index],
        )}
      />
    ))}
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-gradient-to-r from-canvas/45 via-canvas/10 to-transparent"
    />
  </div>
);

export default CardArtwork;
