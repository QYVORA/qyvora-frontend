import { describe, expect, it } from 'vitest';
import {
  ALL_LAB_REFS,
  CURRICULUM_LAB_REFS,
  PRACTICAL_LAB_REFS,
  getCurriculumLabRef,
  getCurriculumLabRefByBadgeSlug,
  getPracticalLabRef,
} from './labIdentity';

describe('lab identity', () => {
  it('derives 19 HPB and 47 QOSE curriculum labs', () => {
    const hpb = CURRICULUM_LAB_REFS.filter((ref) => ref.bootcampId === 'hpb');
    const qose = CURRICULUM_LAB_REFS.filter((ref) => ref.bootcampId === 'qose');
    expect(hpb).toHaveLength(19);
    expect(qose).toHaveLength(47);
  });

  it('keeps curriculum and practical lab ids unique', () => {
    const ids = ALL_LAB_REFS.map((ref) => ref.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps curriculum badge slugs unique', () => {
    const slugs = CURRICULUM_LAB_REFS.map((ref) => ref.badgeSlug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('preserves legacy room keys in curriculum lab refs', () => {
    expect(getCurriculumLabRef('hpb', 1, 101)).toMatchObject({
      kind: 'curriculum',
      legacyRoomId: '101',
      moduleId: '1',
      badgeSlug: 'hpb-phase1-room101',
    });
    expect(getCurriculumLabRef('qose', 1, 101)).toMatchObject({
      kind: 'curriculum',
      legacyRoomId: '101',
      moduleId: '1',
      badgeSlug: 'qose-m1-101',
    });
  });

  it('resolves badge slugs without changing source keys', () => {
    expect(getCurriculumLabRefByBadgeSlug('qose-m12-1203')?.legacyRoomId).toBe('1203');
  });

  it('maps practical lab aliases without changing canonical ids', () => {
    expect(PRACTICAL_LAB_REFS).toHaveLength(25);
    expect(getPracticalLabRef('sql-injection')?.id).toBe('practical:sqli');
    expect(getPracticalLabRef('kill-chain')?.id).toBe('practical:killchain');
  });
});
