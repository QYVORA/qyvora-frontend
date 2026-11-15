import { z } from 'zod';

export const skillAchievementSchema = z.object({
  skill: z.string(),
  label: z.string(),
  color: z.string(),
  scenariosCompleted: z.number().default(0),
  rarity: z.enum(['common', 'uncommon', 'rare', 'epic', 'legendary']),
});

export const skillAchievementsResponseSchema = z.object({
  success: z.boolean().optional(),
  achievements: z.array(skillAchievementSchema).default([]),
}).passthrough();

export const preferencesResponseSchema = z.object({
  preferences: z.record(z.string(), z.unknown()).optional(),
}).passthrough();
