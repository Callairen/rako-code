import { z } from 'zod';
import { SCHEMA_VERSION } from '../progression/types';

const levelRecord = z.object({
  stars: z.number().int().min(0).max(3),
  bestBlocks: z.number().int().min(0),
  attempts: z.number().int().min(0),
  completions: z.number().int().min(0),
  firstTry: z.boolean(),
  cleanRun: z.boolean(),
  hintsUsed: z.number().int().min(0),
  seconds: z.number().min(0),
  completedAt: z.string(),
});

export const profileSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(24),
  avatar: z.object({
    base: z.enum(['otter', 'seal', 'penguin', 'cat']),
    color: z.number().int().min(0).max(11),
    face: z.number().int().min(0).max(11),
    hat: z.string().nullable(),
    goggles: z.string().nullable(),
    accessory: z.string().nullable(),
    bg: z.number().int().min(0).max(11),
  }),
  dailyGoal: z.union([z.literal(1), z.literal(3), z.literal(5)]),
  createdAt: z.string(),
  lock: z.object({ salt: z.string(), hash: z.string() }).optional(),
  xp: z.number().int().min(0),
  shells: z.number().int().min(0),
  floats: z.number().int().min(0).max(2),
  levels: z.record(z.string(), levelRecord),
  quizzes: z.record(
    z.string(),
    z.object({ best: z.number().int(), passed: z.boolean(), attempts: z.number().int() }),
  ),
  jumped: z.array(z.number().int()),
  streak: z.object({
    count: z.number().int().min(0),
    best: z.number().int().min(0),
    lastDay: z.string().nullable(),
  }),
  daily: z.object({
    day: z.string(),
    completed: z.number().int().min(0),
    goalMet: z.boolean(),
    seconds: z.number().min(0),
    missions: z.array(
      z.object({ id: z.string(), target: z.number(), progress: z.number(), done: z.boolean() }),
    ),
  }),
  fish: z.array(z.string()),
  decor: z.array(z.string()),
  owned: z.array(z.string()),
  badges: z.record(z.string(), z.string()),
  stats: z.object({
    hints: z.number().int().min(0),
    attempts: z.number().int().min(0),
    firstTries: z.number().int().min(0),
    seconds: z.number().min(0),
    purchases: z.number().int().min(0),
    missionsDone: z.number().int().min(0),
    freeCanvases: z.number().int().min(0),
  }),
  seen: z.array(z.string()),
});

export const settingsSchema = z.object({
  lang: z.enum(['id', 'en']).default('id'),
  sfx: z.boolean().default(true),
  music: z.boolean().default(false),
  speech: z.boolean().default(false),
  currentProfileId: z.string().nullable().default(null),
  adultPin: z.object({ salt: z.string(), hash: z.string() }).nullable().default(null),
  classroom: z.boolean().default(false),
  dailyLimitMin: z.number().int().min(0).max(240).default(0),
  leaderboard: z.boolean().default(true),
  onboarded: z.boolean().default(false),
  reduceMotion: z.boolean().default(false),
  largeText: z.boolean().default(false),
  highContrast: z.boolean().default(false),
});
export type Settings = z.infer<typeof settingsSchema>;
export const defaultSettings = (): Settings => settingsSchema.parse({});
