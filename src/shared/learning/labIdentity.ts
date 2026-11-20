import { BOOTCAMP_CONFIG as HPB_BOOTCAMP_CONFIG } from '@/features/student/constants/bootcampStructure';
import { QOSE_BOOTCAMP_CONFIG } from '@/features/student/constants/qoseBootcampConfig';
import { LAB_BADGES } from './labBadges';

export type LabKind = 'curriculum' | 'practical';

export interface LabRef {
  kind: LabKind;
  id: string;
  title: string;
  displayLabel: string;
  badgeSlug: string;
  legacyRoomId?: string;
  bootcampId?: string;
  phaseId?: string;
  moduleId?: string;
  labId?: string;
  scenarioId?: string;
}

interface CurriculumSource {
  id: string;
  phases: Array<{
    id: string;
    rooms: Array<{
      id: string;
      title: string;
      moduleId?: number;
    }>;
  }>;
}

export const PRACTICAL_LAB_ALIASES: Record<string, string> = {
  'sql-injection': 'sqli',
  'kill-chain': 'killchain',
};

const CURRICULUM_SOURCES: CurriculumSource[] = [HPB_BOOTCAMP_CONFIG, QOSE_BOOTCAMP_CONFIG];

const buildCurriculumLabRef = (
  source: CurriculumSource,
  moduleId: number,
  roomId: number,
  title: string,
  phaseId: string,
): LabRef => {
  const module = String(moduleId);
  const room = String(roomId);
  const badgeSlug = source.id === 'qose'
    ? `qose-m${module}-${room}`
    : `hpb-phase${module}-room${room}`;

  return {
    kind: 'curriculum',
    id: `${source.id}:${module}:${room}`,
    title,
    displayLabel: `Lab ${room} — ${title}`,
    badgeSlug,
    legacyRoomId: room,
    bootcampId: source.id,
    phaseId,
    moduleId: module,
  };
};

export const CURRICULUM_LAB_REFS: LabRef[] = CURRICULUM_SOURCES.flatMap((source) =>
  source.phases.flatMap((phase, phaseIndex) =>
    phase.rooms.map((room, roomIndex) => {
      const moduleId = room.moduleId ?? phaseIndex + 1;
      const roomId = source.id === 'qose'
        ? Number(room.id)
        : moduleId * 100 + roomIndex + 1;

      return buildCurriculumLabRef(source, moduleId, roomId, room.title, phase.id);
    }),
  ),
);

export const PRACTICAL_LAB_REFS: LabRef[] = LAB_BADGES.map((badge) => ({
  kind: 'practical',
  id: `practical:${badge.id}`,
  title: badge.title,
  displayLabel: badge.title,
  badgeSlug: badge.id,
  labId: badge.id,
}));

export const ALL_LAB_REFS: LabRef[] = [...CURRICULUM_LAB_REFS, ...PRACTICAL_LAB_REFS];

const normalizeBootcampId = (bootcampId: string): string => {
  const value = String(bootcampId || '').trim().toLowerCase();
  if (value === 'bc_1775270338500' || value === 'hacker-protocol-bootcamp') return 'hpb';
  return value;
};

const resolvePracticalLabAlias = (labId: string): string => {
  const value = String(labId || '').trim().toLowerCase();
  return PRACTICAL_LAB_ALIASES[value] ?? value;
};

const curriculumByKey = new Map(
  CURRICULUM_LAB_REFS.map((ref) => [`${ref.bootcampId}:${ref.moduleId}:${ref.legacyRoomId}`, ref]),
);
const curriculumByBadgeSlug = new Map(
  CURRICULUM_LAB_REFS.map((ref) => [ref.badgeSlug, ref]),
);
const practicalById = new Map(
  PRACTICAL_LAB_REFS.map((ref) => [ref.labId as string, ref]),
);

export const getCurriculumLabRef = (
  bootcampId: string,
  moduleId: string | number,
  roomId: string | number,
): LabRef | undefined =>
  curriculumByKey.get(`${normalizeBootcampId(bootcampId)}:${String(moduleId)}:${String(roomId)}`);

export const getCurriculumLabRefByBadgeSlug = (badgeSlug: string): LabRef | undefined =>
  curriculumByBadgeSlug.get(String(badgeSlug || '').trim().toLowerCase());

export const getPracticalLabRef = (labId: string): LabRef | undefined =>
  practicalById.get(resolvePracticalLabAlias(labId));
