import { describe, expect, it } from 'vitest';
import { resolveNextRoomPath } from '@/features/student/utils/studentExperience';
import { QOSE_BOOTCAMP_CONFIG } from '@/features/student/constants/qoseBootcampConfig';
import { buildBootcampBreadcrumbs } from '../breadcrumbBuilders';
import { buildBootcampCurriculum } from '../curriculumBuilders';

describe('QOSE bootcamp helpers', () => {
  it('resolves the first QOSE room instead of the legacy HPB room', () => {
    expect(resolveNextRoomPath('qose')).toBe(
      `/dashboard/bootcamps/qose/phases/${QOSE_BOOTCAMP_CONFIG.phases[0].id}/rooms/${QOSE_BOOTCAMP_CONFIG.phases[0].rooms[0].id}`,
    );
  });

  it('builds a QOSE curriculum from the QOSE phase config', () => {
    const curriculum = buildBootcampCurriculum('qose', 'phase1', QOSE_BOOTCAMP_CONFIG.phases[0].rooms[0].id);

    expect(curriculum).toHaveLength(QOSE_BOOTCAMP_CONFIG.phases.length);
    expect(curriculum[0].title).toBe(QOSE_BOOTCAMP_CONFIG.phases[0].title);
    expect(curriculum[0].children).toHaveLength(QOSE_BOOTCAMP_CONFIG.phases[0].rooms.length);
  });

  it('builds QOSE breadcrumbs from the QOSE phase config', () => {
    const breadcrumbs = buildBootcampBreadcrumbs({
      type: 'bootcamp',
      title: 'QOSE room',
      curriculum: [],
      exitPath: '/dashboard/bootcamps/qose',
      bootcampId: 'qose',
      phaseId: QOSE_BOOTCAMP_CONFIG.phases[0].id,
      roomId: QOSE_BOOTCAMP_CONFIG.phases[0].rooms[0].id,
    });

    expect(breadcrumbs[0].label).toBe('QOSE');
    expect(breadcrumbs[1].label).toBe(QOSE_BOOTCAMP_CONFIG.phases[0].title);
    expect(breadcrumbs[2].label).toBe(QOSE_BOOTCAMP_CONFIG.phases[0].rooms[0].title);
  });
});
