import type { Difficulty, Level } from '../curriculum/types';

export const MAX_LEVEL = 30;
export const XP_BASE: Record<Difficulty, number> = { easy: 10, medium: 20, hard: 35 };
export const QUIZ_XP = 30;
export const STAR_XP = 5;
export const FIRST_TRY_XP = 10;
export const LEVEL_SHELLS = 5;
export const STAR_SHELLS = 3;
export const HARD_SHELL_BONUS = 5;
export const QUIZ_SHELLS = 10;
export const FLOAT_PRICE = 30;
export const MAX_FLOATS = 2;

/** Cumulative XP needed to reach learner level n. */
export const xpForLevel = (n: number): number => 25 * n * (n + 1);

export function levelFromXp(xp: number): number {
  let n = 0;
  while (n < MAX_LEVEL && xp >= xpForLevel(n + 1)) n++;
  return n;
}

export const TITLE_KEYS = ['shellkid', 'swimmer', 'reefExplorer', 'diver', 'navigator', 'captain'] as const;
export const titleKeyForLevel = (level: number): (typeof TITLE_KEYS)[number] =>
  TITLE_KEYS[Math.min(TITLE_KEYS.length - 1, Math.floor(level / 5))];

/** Progress inside the current learner level, 0..1 (1 at max level). */
export function levelProgress(xp: number): { level: number; into: number; need: number; ratio: number } {
  const level = levelFromXp(xp);
  if (level >= MAX_LEVEL) return { level, into: 0, need: 0, ratio: 1 };
  const base = level === 0 ? 0 : xpForLevel(level);
  const need = xpForLevel(level + 1) - base;
  const into = xp - base;
  return { level, into, need, ratio: Math.min(1, into / need) };
}

export function computeStars(level: Level, blocksUsed: number, usedHint3: boolean, attempts: number): number {
  if (level.type === 'predict') return attempts <= 1 ? 3 : attempts === 2 ? 2 : 1;
  let stars = 1;
  const inBudget = level.blockBudget !== undefined ? blocksUsed <= level.blockBudget : !usedHint3;
  if (inBudget) stars = 2;
  if (stars === 2 && blocksUsed <= level.optimalBlocks && !usedHint3) stars = 3;
  return stars;
}
