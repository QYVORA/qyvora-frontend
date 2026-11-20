import { beforeEach, describe, expect, it } from 'vitest';
import {
  getCompletedCommandChallenges,
  getQuizAttempts,
  recordCommandChallenge,
  recordQuizAttempt,
} from '@/features/student/utils/labProgress';

beforeEach(() => {
  localStorage.clear();
});

describe('lab interaction progress', () => {
  it('stores quiz attempts without discarding a previous pass', () => {
    recordQuizAttempt('privesc-001', 'chapter-1-quiz', true, 100);
    recordQuizAttempt('privesc-001', 'chapter-1-quiz', false, 40);

    expect(getQuizAttempts('privesc-001')['chapter-1-quiz']).toMatchObject({
      passed: true,
      attempts: 2,
      score: 40,
    });
  });

  it('stores each completed command challenge once', () => {
    recordCommandChallenge('privesc-001', 'linux-current-user');
    recordCommandChallenge('privesc-001', 'linux-current-user');
    recordCommandChallenge('privesc-001', 'linux-list-hidden-files');

    expect(getCompletedCommandChallenges('privesc-001')).toEqual(new Set([
      'linux-current-user',
      'linux-list-hidden-files',
    ]));
  });
});
