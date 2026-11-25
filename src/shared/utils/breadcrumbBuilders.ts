/**
 * Breadcrumb builders - Create breadcrumb trails for learning pages
 */

import type { BreadcrumbItem } from '@/shared/components/ui/Breadcrumb';
import type { LearningContext } from '@/shared/types/learning';
import { getBootcampConfig } from '@/features/student/constants/learningStructure';
import { getCourseById } from '@/features/student/data/courses/courseStructure';

/**
 * Build breadcrumbs for bootcamp room pages
 * Format: Bootcamp > Phase title > Room title
 */
export function buildBootcampBreadcrumbs(
  context: LearningContext & { type: 'bootcamp' }
): BreadcrumbItem[] {
  const { bootcampId, phaseId, roomId } = context;
  const config = getBootcampConfig(bootcampId);

  const phase = config.phases.find(p => p.id === phaseId);
  const room = (phase?.rooms ?? []).find(r => r.id === roomId);

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: String(bootcampId || '').trim().toLowerCase() === 'qose' ? 'QOSE' : 'HPB',
      href: `/dashboard/bootcamps/${bootcampId}`,
    },
  ];
  
  if (phase) {
    breadcrumbs.push({
      label: phase.title,
      href: `/dashboard/bootcamps/${bootcampId}#${phaseId}`,
    });
  }
  
  if (room) {
    breadcrumbs.push({
      label: room.title,
      // Current page - no href
    });
  }
  
  return breadcrumbs;
}

/**
 * Build breadcrumbs for course lesson pages
 * Format: Course Title > Lesson 3: Title
 */
export function buildCourseBreadcrumbs(
  context: LearningContext & { type: 'course' }
): BreadcrumbItem[] {
  const { courseId, currentLessonIdx = 0 } = context;
  
  const course = courseId ? getCourseById(courseId) : undefined;
  
  if (!course) {
    return [{ label: 'Lab' }];
  }
  
  const currentLesson = course.lessons.at(currentLessonIdx);
  
  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: course.title,
      href: '/dashboard/labs',
    },
  ];
  
  if (currentLesson) {
    breadcrumbs.push({
      label: currentLesson.title,
      // Current page - no href
    });
  }
  
  return breadcrumbs;
}

/**
 * Build breadcrumbs for lab pages
 * Format: Attack Labs > SQL Injection Lab
 */
export function buildLabBreadcrumbs(
  context: LearningContext & { type: 'lab' }
): BreadcrumbItem[] {
  return [
    {
      label: 'Attack Labs',
      href: '/dashboard/labs',
    },
    {
      label: context.title,
      // Current page - no href
    },
  ];
}

/**
 * Build breadcrumbs from learning context
 */
export function buildLearningBreadcrumbs(context: LearningContext): BreadcrumbItem[] {
  switch (context.type) {
    case 'bootcamp':
      return buildBootcampBreadcrumbs(context as LearningContext & { type: 'bootcamp' });
    case 'course':
      return buildCourseBreadcrumbs(context as LearningContext & { type: 'course' });
    case 'lab':
      return buildLabBreadcrumbs(context as LearningContext & { type: 'lab' });
    default:
      return [];
  }
}
