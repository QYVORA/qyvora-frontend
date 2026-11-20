import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

import api from '@/core/services/api';
import { verifyLabCommand } from '@/core/services/labCommand';

const apiPost = vi.mocked(api.post);

beforeEach(() => {
  apiPost.mockReset();
});

describe('lab command verification service', () => {
  it.each([{}, null])('returns a safe fallback for malformed response (%s)', async (payload) => {
    apiPost.mockResolvedValue({ data: payload });

    await expect(verifyLabCommand({
      labId: 'privesc',
      scenarioId: 'privesc-001',
      challengeId: 'linux-current-user',
      command: 'whoami',
    })).resolves.toEqual({ correct: false, message: '' });
  });

  it('posts the command to the validating endpoint', async () => {
    apiPost.mockResolvedValue({ data: { correct: true, message: 'Accepted.' } });

    await expect(verifyLabCommand({
      labId: 'privesc',
      challengeId: 'linux-current-user',
      command: 'whoami',
    })).resolves.toEqual({ correct: true, message: 'Accepted.' });

    expect(apiPost).toHaveBeenCalledWith('/student/labs/command-challenges/verify', {
      labId: 'privesc',
      scenarioId: '',
      challengeId: 'linux-current-user',
      command: 'whoami',
    });
  });
});
