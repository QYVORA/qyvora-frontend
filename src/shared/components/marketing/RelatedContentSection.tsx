/**
 * RelatedContentSection.tsx
 * Location: src/shared/components/marketing/RelatedContentSection.tsx
 *
 * Sibling-content listing for public pages (simulation details, service tiers,
 * bootcamps, blog articles). Renders canonical LearningCard items inside a
 * responsive grid with optional SectionHeader kicker/description.
 *
 * The section owns no horizontal or vertical padding: it sits inside a
 * PublicContainer or `space-y-*` stack that controls page rhythm.
 */

import React from 'react';
import LearningCard from '@/shared/components/learning/LearningCard';
import SectionHeader from '@/shared/components/ui/SectionHeader';

export interface RelatedItem {
  to: string;
  title: string;
  subtitle?: string;
  badge?: string;
  /** Cover artwork rendered through the shared slanted card media. */
  image?: string;
  /** Layered slanted artworks when representing a multi-item collection. */
  artworks?: string[];
  /** Tags shown when no badge is specified. */
  tags?: string[];
  /** Icon fallback for items without imagery. */
  icon?: React.ReactNode;
  actionLabel?: string;
}

interface RelatedContentSectionProps {
  id?: string;
  kicker?: string;
  /** Optional heading override; defaults to "Keep Reading". */
  title?: string;
  description?: string;
  items: RelatedItem[];
  columns?: 2 | 3;
}

const RelatedContentSection: React.FC<RelatedContentSectionProps> = ({
  id = 'related-products',
  kicker,
  title,
  description,
  items,
  columns = 2,
}) => {
  if (items.length === 0) return null;

  const headingId = `${id}-heading`;
  const gridCols =
    items.length === 1
      ? 'grid-cols-1'
      : columns === 3
        ? 'grid-cols-1 md:grid-cols-3'
        : 'grid-cols-1 md:grid-cols-2';

  return (
    <section id={id} aria-labelledby={headingId} className="space-y-6">
      <SectionHeader
        titleId={headingId}
        kicker={kicker}
        title={title ?? 'Keep Reading'}
        description={description}
      />
      <div className={`grid gap-4 ${gridCols}`}>
        {items.map((item) => (
          <LearningCard
            key={`${item.to}-${item.title}`}
            type={item.image || item.artworks?.length ? 'bootcamp' : 'resource'}
            title={item.title}
            description={item.subtitle}
            to={item.to}
            badgeText={item.badge}
            image={item.image}
            backgroundArtworks={item.artworks}
            tags={item.tags}
            icon={item.icon}
            actionLabel={item.actionLabel ?? 'View'}
          />
        ))}
      </div>
    </section>
  );
};

export default RelatedContentSection;
