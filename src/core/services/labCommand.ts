import request from './request';
import type { LabCommandChallengeResponse } from './responseSchemas';

export interface VerifyLabCommandInput {
  labId: string;
  scenarioId?: string;
  challengeId: string;
  command: string;
}

export async function verifyLabCommand(
  input: VerifyLabCommandInput,
): Promise<LabCommandChallengeResponse> {
  const { data } = await request.post<LabCommandChallengeResponse>('/student/labs/command-challenges/verify', {
    labId: input.labId,
    scenarioId: input.scenarioId ?? '',
    challengeId: input.challengeId,
    command: input.command,
  });
  return data;
}
