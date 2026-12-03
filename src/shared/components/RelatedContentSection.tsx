/**
 * RelatedContentSection.tsx
 * Location: src/shared/components/RelatedContentSection.tsx
 *
 * Sibling-content listing for content-specific public pages (simulation
 * details, service tiers). Renders the canonical LearningCard so every detail
 * page ends with the same wayfinding block before the final CTA. When an item
 * carries artwork it is rendered through the shared slanted card-media
 * treatment rather than a bespoke cover box.
 *
 * The section owns no horizontal or vertical padding: it is always placed
 * inside a PublicContainer or a `space-y-*` stack that sets the rhythm.
 */

import React from 'react';
import LearningCard from '@/shared/components/learning/LearningCard';

export interface RelatedItem {
  to: string;
  title: string;
  subtitle?: string;
  badge?: string;
  /** Cover artwork — rendered through the shared slanted card media. */
  image?: string;
  /** Icon fallback for items without imagery (tool marks, phase glyphs). */
  icon?: React.ReactNode;
}

interface RelatedContentSectionProps {
  /** Optional heading override; defaults to "Keep Reading". */
  title?: string;
  items: RelatedItem[];
}

const RelatedContentSection: React.FC<RelatedContentSectionProps> = ({ title, items }) => {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="related-content-heading">
      <h2
        id="related-content-heading"
        className="type-h2 mb-6 text-text-primary md:mb-10"
      >
        {title ?? 'Keep Reading'}
      </h2>
      <div className={`grid grid-cols-1 gap-4 ${items.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {items.map((item) => (
          <LearningCard
            key={`${item.to}-${item.title}`}
            type="resource"
            title={item.title}
            description={item.subtitle}
            to={item.to}
            badgeText={item.badge}
            image={item.image}
            icon={item.icon}
            actionLabel="View"
          />
        ))}
      </div>
    </section>
  );
};

export default RelatedContentSection;
