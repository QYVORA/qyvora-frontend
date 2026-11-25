/**
 * LAB PROGRESS TRACKING
 * =====================
 * Persists lab scenario completion to localStorage.
 * Key: qyvora_lab_progress → Record<string, LabProgressEntry>
 */

import {
  labProgressSchema,
  type LabProgressEntry,
  type LabQuizAttempt,
} from '@/shared/utils/storageSchemas';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';

export type { LabProgressEntry };

const STORAGE_KEY = 'qyvora_lab_progress';

function readAll(): Record<string, LabProgressEntry> {
  return readStoredJson(STORAGE_KEY, labProgressSchema, {});
}

function writeAll(data: Record<string, LabProgressEntry>): void {
  writeStoredJson(STORAGE_KEY, data);
}

export function markLabCompleted(scenarioId: string, hintsUsed = 0): void {
  const data = readAll();
  const existing = data[scenarioId] as LabProgressEntry | undefined;
  if (existing?.completed) return; // already completed
  data[scenarioId] = {
    completed: true,
    completedAt: Date.now(),
    hintsUsed,
    steps: existing?.steps ?? [],
    quizzes: existing?.quizzes ?? {},
    completedCommands: existing?.completedCommands ?? [],
  };
  writeAll(data);
}

/**
 * Persist a single step as completed. A scenario is only considered fully
 * complete (via markLabCompleted) once every step has been checked off.
 */
export function markStepCompleted(scenarioId: string, stepId: string): void {
  const data = readAll();
  const entry = data[scenarioId] ?? {
    completed: false,
    completedAt: 0,
    hintsUsed: 0,
    steps: [],
    quizzes: {},
    completedCommands: [],
  };
  const storedSteps = entry.steps as string[] | undefined;
  const steps = new Set(storedSteps ?? []);
  if (steps.has(stepId)) return;
  steps.add(stepId);
  data[scenarioId] = { ...entry, steps: [...steps] };
  writeAll(data);
}

export function getCompletedSteps(scenarioId: string): Set<string> {
  const entry = readAll()[scenarioId] as LabProgressEntry | undefined;
  const storedSteps = entry?.steps as string[] | undefined;
  return new Set(storedSteps ?? []);
}

export function getLabProgress(scenarioId: string): LabProgressEntry | null {
  const data = readAll();
  return data[scenarioId] ?? null;
}

export function recordQuizAttempt(
  scenarioId: string,
  quizId: string,
  passed: boolean,
  score: number,
): void {
  const data = readAll();
  const entry = data[scenarioId] ?? {
    completed: false,
    completedAt: 0,
    hintsUsed: 0,
    steps: [],
    quizzes: {},
    completedCommands: [],
  };
  const previous = Reflect.get(entry.quizzes, quizId) as LabQuizAttempt | undefined;
  data[scenarioId] = {
    ...entry,
    quizzes: {
      ...entry.quizzes,
      [quizId]: {
        score,
        passed: passed || previous?.passed === true,
        attempts: (previous?.attempts ?? 0) + 1,
        completedAt: Date.now(),
      },
    },
  };
  writeAll(data);
}

export function getQuizAttempts(scenarioId: string): LabProgressEntry['quizzes'] {
  return readAll()[scenarioId].quizzes;
}

export function recordCommandChallenge(scenarioId: string, challengeId: string): void {
  const data = readAll();
  const entry = data[scenarioId] ?? {
    completed: false,
    completedAt: 0,
    hintsUsed: 0,
    steps: [],
    quizzes: {},
    completedCommands: [],
  };
  if (entry.completedCommands.includes(challengeId)) return;
  data[scenarioId] = {
    ...entry,
    completedCommands: [...entry.completedCommands, challengeId],
  };
  writeAll(data);
}

export function getCompletedCommandChallenges(scenarioId: string): Set<string> {
  return new Set(readAll()[scenarioId].completedCommands);
}

export function getAllCompletedLabIds(): Set<string> {
  const data = readAll();
  const ids = new Set<string>();
  for (const [id, entry] of Object.entries(data)) {
    if (entry.completed) ids.add(id);
  }
  return ids;
}

export function isLabCompleted(scenarioId: string): boolean {
  const data = readAll();
  const entry = data[scenarioId] as LabProgressEntry | undefined;
  return !!entry?.completed;
}

export function getResumeLabScenario<T>(
  scenarios: readonly T[],
  getScenarioId: (scenario: T) => string,
): T | null {
  return (
    scenarios.find((scenario) => {
      const id = getScenarioId(scenario);
      return !isLabCompleted(id) && getCompletedSteps(id).size > 0;
    }) ??
    scenarios.find((scenario) => !isLabCompleted(getScenarioId(scenario))) ??
    scenarios[0] ??
    null
  );
}
