import { z } from 'zod';

/**
 * Runtime schemas for data persisted in browser storage.
 *
 * These values survive deploys and can be edited by users, so they are an
 * untrusted boundary just like an API response. Keep the schemas permissive
 * enough for forward-compatible fields (`.passthrough()`) but strict about
 * the properties the UI dereferences.
 */

export const courseProgressSchema = z.object({
  completedLessons: z.array(z.string()).default([]),
  lastLesson: z.number().int().nonnegative().default(0),
}).passthrough();

export type CourseProgress = z.infer<typeof courseProgressSchema>;

const labQuizAttemptSchema = z.object({
  score: z.number().finite().default(0),
  passed: z.boolean().default(false),
  attempts: z.number().int().nonnegative().default(0),
  completedAt: z.number().default(0),
}).passthrough();

const emptyLabProgressEntry = {
  completed: false,
  completedAt: 0,
  hintsUsed: 0,
  steps: [] as string[],
  quizzes: {} as Record<string, z.infer<typeof labQuizAttemptSchema>>,
  completedCommands: [] as string[],
};

export const labProgressEntrySchema = z.object({
  completed: z.boolean().default(false),
  completedAt: z.number().default(0),
  hintsUsed: z.number().int().nonnegative().default(0),
  steps: z.array(z.string()).default([]),
  quizzes: z.record(z.string(), labQuizAttemptSchema).default({}),
  completedCommands: z.array(z.string()).default([]),
}).passthrough().catch(emptyLabProgressEntry);

export type LabProgressEntry = z.infer<typeof labProgressEntrySchema>;
export type LabQuizAttempt = z.infer<typeof labQuizAttemptSchema>;

export const labProgressSchema = z.record(z.string(), labProgressEntrySchema);

export const savedLabsSchema = z.array(z.string());

export const discoveredIpsSchema = z.array(z.string());


export const stepIndexesSchema = z.array(z.number().int().nonnegative()).max(10_000);

export const deckPersistSchema = z.object({
  done: z.array(z.string()).default([]),
  xp: z.number().finite().nonnegative().default(0),
  combo: z.number().int().nonnegative().default(0),
  maxCombo: z.number().int().nonnegative().default(0),
}).passthrough();

export type DeckPersist = z.infer<typeof deckPersistSchema>;

export const lifetimeXpSchema = z.object({
  xp: z.number().finite().nonnegative().default(0),
}).passthrough();

export type LifetimeXp = z.infer<typeof lifetimeXpSchema>;

export const streakStateSchema = z.object({
  streak: z.number().int().nonnegative().default(0),
  lastDay: z.string().nullable().default(null),
  daily: z.record(z.string(), z.number().finite().nonnegative()).default({}),
}).passthrough();

export type StreakState = z.infer<typeof streakStateSchema>;


export const marketplaceProductSchema = z.object({
  id: z.union([z.string(), z.number()]),
  title: z.string(),
  coverUrl: z.string().optional(),
  description: z.string().optional(),
  cpPrice: z.number().finite().nonnegative().optional(),
  isFree: z.boolean().optional(),
  fileName: z.string().optional(),
}).passthrough();

export const marketplaceProductsSchema = z.array(marketplaceProductSchema);
