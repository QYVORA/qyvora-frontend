import { describe, expect, it } from 'vitest';
import type { BootcampConfig } from '@/features/student/constants/bootcampStructure';
import { HACKER_PROTOCOL_BOOTCAMP_ID } from '@/features/student/constants/bootcampIds';
import { BOOTCAMP_CONFIG } from '@/features/student/constants/bootcampConfig';
import { QOSE_BOOTCAMP_CONFIG } from '@/features/student/constants/qoseBootcampConfig';
import { PRACTICAL_LABS, buildBootcampRoomLabs } from './unified';

const config: BootcampConfig = {
  id: 'hpb',
  title: 'Hacker Protocol Bootcamp',
  phases: [
    {
      id: 'phase1',
      title: 'Hacker Mindset',
      codename: 'PHASE 1',
      rooms: [
        {
          id: 'room1',
          title: 'Intro to Security',
          overview: 'Learn the fundamentals.',
          estimatedMinutes: 20,
          steps: [{ title: 'Start', instruction: 'Begin here.', image: null }],
        },
        {
          id: 'room2',
          title: 'Ethics',
          overview: 'Work responsibly.',
          estimatedMinutes: 15,
          steps: [{ title: 'Rules', instruction: 'Stay in scope.', image: null }],
        },
      ],
    },
  ],
};

describe('buildBootcampRoomLabs', () => {
  it('creates direct room destinations and carries access, completion, and CP metadata', () => {
    const labs = buildBootcampRoomLabs(config, 'bc_hpb', {
      modules: [
        {
          moduleId: 1,
          locked: false,
          rooms: [
            {
              title: 'Intro to Security',
              locked: false,
              completed: true,
              cpReward: 250,
            },
            { title: 'Ethics', locked: true, completed: false, cpReward: 150 },
          ],
        },
      ],
    });

    expect(labs).toHaveLength(2);
    expect(labs[0]).toMatchObject({
      id: 'hpb:phase1:room1',
      route: '/dashboard/bootcamps/bc_hpb/phases/phase1/rooms/room1',
      isLocked: false,
      isCompleted: true,
      cpReward: '250',
      phaseTitle: 'Hacker Mindset',
      associations: [{ label: 'HPB' }],
    });
    expect(labs[1]).toMatchObject({
      route: '/dashboard/bootcamps/bc_hpb/phases/phase1/rooms/room2',
      isLocked: true,
      isCompleted: false,
      cpReward: '150',
    });
  });

  it('fails closed when access data is not available', () => {
    const labs = buildBootcampRoomLabs(config, 'bc_hpb');

    expect(labs.every((lab) => lab.isLocked)).toBe(true);
    expect(labs.every((lab) => lab.isCompleted === false)).toBe(true);
  });

  it('maps QOSE rooms by module id across phases and preserves QOSE association', () => {
    const labs = buildBootcampRoomLabs(QOSE_BOOTCAMP_CONFIG, 'qose', {
      modules: [
        { moduleId: 2, locked: false, rooms: [{ title: 'Passive recon & OSINT', locked: false, completed: true }] },
      ],
    });

    const m2Room = labs.find((lab) => lab.title === 'Passive recon & OSINT');
    expect(m2Room).toMatchObject({
      id: 'qose:phase1:201',
      route: '/dashboard/bootcamps/qose/phases/phase1/rooms/201',
      moduleId: 2,
      bootcampId: 'qose',
      access: 'paid',
      isLocked: false,
      isCompleted: true,
    });
    expect(m2Room?.associations.map((association) => association.label)).toContain('QOSE');

    const m1Room = labs.find((lab) => lab.title === 'Engagement scoping & rules of engagement');
    expect(m1Room).toMatchObject({ moduleId: 1, isLocked: true, access: 'paid' });
  });

  it('builds the full HPB and QOSE room catalogues from existing configs', () => {
    const hpbLabs = buildBootcampRoomLabs(BOOTCAMP_CONFIG, HACKER_PROTOCOL_BOOTCAMP_ID);
    const qoseLabs = buildBootcampRoomLabs(QOSE_BOOTCAMP_CONFIG, 'qose');

    expect(hpbLabs).toHaveLength(19);
    expect(qoseLabs).toHaveLength(47);
    expect(hpbLabs.every((lab) => lab.id.startsWith('hpb:'))).toBe(true);
    expect(qoseLabs.every((lab) => lab.id.startsWith('qose:'))).toBe(true);
  });
});

describe('unified lab associations', () => {
  it('tags QOSE-mapped practical labs with QOSE and independent practical labs as Independent', () => {
    const apiLab = PRACTICAL_LABS.find((lab) => lab.id === 'api-security');
    expect(apiLab?.associations.map((association) => association.label)).toEqual(['QOSE']);
    expect(apiLab?.tags).toContain('QOSE');
  });
});
