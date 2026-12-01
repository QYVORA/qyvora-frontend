/**
 * Unified learning catalogue — ONE learning entity: the Lab.
 *
 * QYVORA no longer separates Courses, Rooms and Labs into competing learning
 * destinations. Every learning experience is a Lab. The Lab `format` is internal
 * metadata that describes how the experience is delivered:
 *
 *   - `content`   — structured lessons, markdown, knowledge checks (former courses)
 *   - `hands-on`  — practical exercises, terminals, flags (former labs/rooms)
 *   - `hybrid`    — theory plus hands-on practice in the same Lab
 *
 * Existing routes are preserved: content Labs keep the `/dashboard/courses/:id`
 * learning page and hands-on Labs keep their `/dashboard/labs/*` walkthroughs.
 * The catalogue only unifies discovery, navigation and terminology.
 */
import { LABS, type LabDef } from '@/features/student/constants/labs';
import type { BootcampConfig } from '@/features/student/constants/learningStructure';
import { COURSES } from '@/features/student/data/courses/courseStructure';
import type { Course } from '@/features/student/data/courses/courseStructure';
import {
  getPremiumLabScenarioCount,
  getPremiumLabStartingPrice,
  isPremiumLab,
} from '@/core/services/labPricing';
import { LAB_CATALOGUE } from './lab-module-matrix';
export { HACKER_PROTOCOL_BOOTCAMP_ID } from '@/features/student/constants/bootcampIds';

export type LabFormat = 'content' | 'hands-on' | 'hybrid';
export type LabAccess = 'open' | 'enrolled' | 'paid' | 'restricted';

export interface LabBootcampAssociation {
  bootcampId: string;
  /** Visible label/tag (e.g. HPB, QOSE). */
  label: string;
  access: LabAccess;
}

export interface UnifiedLab {
  /** Stable id used by progress, saved items and routes. */
  id: string;
  title: string;
  description: string;
  format: LabFormat;
  difficulty?: string;
  route: string;
  accentColor?: string;
  cpReward?: string;
  estimatedMinutes?: number;
  lessonsCount?: number;
  /** Newly published practical Labs (from the lab ↔ module matrix). */
  isNew?: boolean;
  /** Where the underlying content comes from — kept for analytics only. */
  source: 'content' | 'practical' | 'bootcamp';
  tags: string[];
  /** Bootcamp associations for discovery and access messaging (one or more). */
  associations: LabBootcampAssociation[];
  /** Primary access classification for this lab in the unified catalogue. */
  access: LabAccess;
  /** Human-readable access requirement when access is restricted. */
  accessLabel?: string;
  /** Premium Labs contain CP-priced scenarios that must be unlocked. */
  isPremium?: boolean;
  /** Lowest CP unlock price across the Lab's premium scenarios. */
  unlockPrice?: number;
  /** Number of CP-priced scenarios in the Lab. */
  premiumScenarioCount?: number;
  bootcampId?: string;
  phaseId?: string;
  phaseTitle?: string;
  moduleId?: number;
  isLocked?: boolean;
  isCompleted?: boolean;
}

export interface BootcampCatalogueCourse {
  modules?: Array<{
    moduleId: number;
    locked?: boolean;
    rooms?: Array<{
      title: string;
      locked?: boolean;
      completed?: boolean;
      cpReward?: number;
    }>;
  }>;
}

export const LAB_FORMAT_LABELS: Record<LabFormat, string> = {
  content: 'Content Lab',
  'hands-on': 'Hands-on Lab',
  hybrid: 'Hybrid Lab',
};

export const LAB_FORMAT_SHORT_LABELS: Record<LabFormat, string> = {
  content: 'Content',
  'hands-on': 'Hands-on',
  hybrid: 'Hybrid',
};

export const QOSE_BOOTCAMP_ID = 'qose';

const labStatusById = new Map(LAB_CATALOGUE.map((entry) => [entry.labId, entry.status]));
const labModuleById = new Map(LAB_CATALOGUE.map((entry) => [entry.labId, entry.module]));

const formatForCourse = (course: Course): LabFormat =>
  course.lessons.some((lesson) => lesson.hasTerminal || lesson.hasCodePlayground)
    ? 'hybrid'
    : 'content';

export const INDEPENDENT_ASSOCIATION: LabBootcampAssociation = {
  bootcampId: 'independent',
  label: 'Independent',
  access: 'open',
};

export const QOSE_ASSOCIATION: LabBootcampAssociation = {
  bootcampId: QOSE_BOOTCAMP_ID,
  label: 'QOSE',
  access: 'paid',
};

export const CONTENT_LABS: UnifiedLab[] = COURSES.map((course) => ({
  id: course.id,
  title: course.title,
  description: course.overview || course.description,
  format: formatForCourse(course),
  difficulty: course.skillLevel,
  route: `/dashboard/courses/${course.id}`,
  estimatedMinutes: course.estimatedMinutes,
  lessonsCount: course.lessons.length,
  source: 'content',
  tags: ['Independent', course.categoryId].filter(Boolean),
  associations: [INDEPENDENT_ASSOCIATION],
  access: 'open',
}));

export const PRACTICAL_LABS: UnifiedLab[] = LABS.map((lab: LabDef) => {
  const qoseModule = labModuleById.get(lab.id);
  const isQoseLab = Boolean(qoseModule);
  const premium = isPremiumLab(lab.id);
  const unlockPrice = getPremiumLabStartingPrice(lab.id);
  const associations = isQoseLab ? [QOSE_ASSOCIATION] : [INDEPENDENT_ASSOCIATION];
  const accessRequirements = [
    isQoseLab ? 'QOSE registration required' : '',
    premium && unlockPrice !== null ? `Premium · ${unlockPrice} CP to unlock` : '',
  ].filter(Boolean);

  return {
    id: lab.id,
    title: lab.title,
    description: lab.desc,
    format: 'hands-on',
    difficulty: lab.difficulty,
    route: lab.route,
    accentColor: lab.accentColor,
    cpReward: lab.cpReward,
    isNew: labStatusById.get(lab.id) === 'new',
    source: 'practical',
    tags: [
      isQoseLab ? 'QOSE' : 'Independent',
      'Hands-on',
      ...(premium ? ['Premium'] : []),
    ],
    associations,
    access: isQoseLab || premium ? 'paid' : 'open',
    accessLabel: accessRequirements.length > 0 ? accessRequirements.join(' · ') : undefined,
    isPremium: premium,
    unlockPrice: unlockPrice ?? undefined,
    premiumScenarioCount: premium ? getPremiumLabScenarioCount(lab.id) : 0,
    bootcampId: isQoseLab ? QOSE_BOOTCAMP_ID : undefined,
  };
});

export const UNIFIED_LABS: UnifiedLab[] = [...PRACTICAL_LABS, ...CONTENT_LABS];

export const buildBootcampRoomLabs = (
  config: BootcampConfig,
  bootcampId: string,
  course?: BootcampCatalogueCourse,
): UnifiedLab[] => {
  const isQose = bootcampId === QOSE_BOOTCAMP_ID || config.id === QOSE_BOOTCAMP_ID;
  const association: LabBootcampAssociation = isQose
    ? QOSE_ASSOCIATION
    : { bootcampId, label: 'HPB', access: 'enrolled' };
  const accessLabel = isQose
    ? 'QOSE registration required'
    : 'Bootcamp enrollment required';

  return (config.phases).flatMap((phase, phaseIndex) => {
    const modules = Array.isArray(course?.modules) ? course.modules : [];

    return (phase.rooms).map((room) => {
      const moduleId = room.moduleId ?? phaseIndex + 1;
      const module = modules.find((item) => item.moduleId === moduleId);
      const rooms = Array.isArray(module?.rooms) ? module.rooms : [];
      const apiRoom = (rooms).find(
        (item) => item.title.trim().toLowerCase() === room.title.trim().toLowerCase(),
      );
      const isLocked = !module || !apiRoom || Boolean(module.locked || apiRoom.locked);

      return {
        id: `${config.id}:${phase.id}:${room.id}`,
        title: room.title,
        description: room.overview ?? '',
        format: 'hybrid',
        route: `/dashboard/bootcamps/${bootcampId}/phases/${phase.id}/rooms/${room.id}`,
        cpReward: apiRoom?.cpReward === undefined ? undefined : String(apiRoom.cpReward),
        estimatedMinutes: room.estimatedMinutes,
        lessonsCount: (room.steps).length,
        source: 'bootcamp',
        tags: [association.label, phase.codename, phase.title].filter(Boolean),
        associations: [association],
        access: association.access,
        accessLabel: isLocked ? accessLabel : undefined,
        bootcampId,
        phaseId: phase.id,
        phaseTitle: phase.title,
        moduleId,
        isLocked,
        isCompleted: Boolean(apiRoom?.completed),
      };
    });
  });
};

export const getUnifiedLabById = (id: string): UnifiedLab | undefined =>
  UNIFIED_LABS.find((lab) => lab.id === id);

/** Recommended = foundational content/hybrid Labs that teach a topic end to end. */
export const getRecommendedLabs = (limit?: number): UnifiedLab[] => {
  const recommended = CONTENT_LABS.filter((lab) => lab.format !== 'hands-on');
  return typeof limit === 'number' ? recommended.slice(0, limit) : recommended;
};

/** New = recently published practical Labs from the QOSE lab matrix. */
export const getNewLabs = (limit?: number): UnifiedLab[] => {
  const fresh = PRACTICAL_LABS.filter((lab) => lab.isNew);
  return typeof limit === 'number' ? fresh.slice(0, limit) : fresh;
};

export const getLabsByFormat = (format: LabFormat): UnifiedLab[] =>
  UNIFIED_LABS.filter((lab) => lab.format === format);
