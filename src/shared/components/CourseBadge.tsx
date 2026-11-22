import type { FC } from 'react';
import LabBadge from '@/shared/components/LabBadge';

interface CourseBadgeProps {
  courseId: string;
  className?: string;
}

/** Compatibility wrapper for profile surfaces that still use the old name. */
const CourseBadge: FC<CourseBadgeProps> = ({ courseId, className = '' }) => (
  <LabBadge labId={courseId} className={className} />
);

export default CourseBadge;
