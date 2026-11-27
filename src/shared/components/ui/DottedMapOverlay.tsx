import React from 'react';
import { getDottedMapBg } from '@/shared/utils/dottedMap';

interface DottedMapOverlayProps {
  /** Opacity of the dotted map. Default 0.24 — visible on both themes. */
  opacity?: number;
  /** Extra classes (e.g. border-radius). The overlay is inset to its parent. */
  className?: string;
}

/**
 * Subtle accent-colored dotted world-map background, part of the public design
 * language. Reuses the shared `getDottedMapBg` generator so the pattern stays
 * consistent and theme-adaptive (dots inherit `text-accent`).
 *
 * Renders a single map per card — no repetition — sized with `cover` so the
 * pattern fills the whole card instead of floating in the middle.
 *
 * Reserved for high-emphasis header surfaces and large public content cards on
 * plain backgrounds: profile banner, learning hero, dashboard hero, blog CTAs,
 * and certificate preview. Do not stack it on generated art or ordinary cards.
 */
const DottedMapOverlay: React.FC<DottedMapOverlayProps> = ({ opacity = 0.24, className = '' }) => (
  <div
    aria-hidden
    className={`absolute inset-0 pointer-events-none overflow-hidden text-accent ${className}`}
    style={{
      backgroundImage: getDottedMapBg(),
      backgroundSize: 'cover',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
      opacity,
    }}
  />
);

export default DottedMapOverlay;
