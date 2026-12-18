import { LEVELS, levelsOfWorld } from './index';
import type { Level } from './types';

/** Minimal progress view needed to decide what is unlocked (kept independent of the profile type). */
export interface UnlockView {
  completed: Set<string>;
  quizPassed: Set<number>;
  jumped: Set<number>;
  classroom?: boolean;
}

export const isWorldUnlocked = (world: number, v: UnlockView): boolean => {
  if (v.classroom || world === 1 || v.jumped.has(world)) return true;
  const prev = levelsOfWorld(world - 1);
  const required = prev.filter((l) => l.difficulty !== 'hard');
  return required.every((l) => v.completed.has(l.id)) && v.quizPassed.has(world - 1);
};

export type LevelStatus = 'locked' | 'available' | 'done';

export function levelStatus(level: Level, v: UnlockView): LevelStatus {
  if (v.completed.has(level.id)) return 'done';
  if (!isWorldUnlocked(level.world, v)) return 'locked';
  if (v.classroom) return 'available';
  const siblings = levelsOfWorld(level.world);
  const idx = siblings.findIndex((l) => l.id === level.id);
  if (idx === 0) return 'available';
  // Hard levels are optional and unlock once the six Easy/Medium levels are done.
  if (level.difficulty === 'hard') {
    const emDone = siblings.filter((l) => l.difficulty !== 'hard').every((l) => v.completed.has(l.id));
    if (!emDone) return 'locked';
    const prevHard = idx > 6 ? siblings[idx - 1] : undefined;
    return prevHard && !v.completed.has(prevHard.id) ? 'locked' : 'available';
  }
  return v.completed.has(siblings[idx - 1].id) ? 'available' : 'locked';
}

export const isQuizUnlocked = (world: number, v: UnlockView): boolean =>
  isWorldUnlocked(world, v) &&
  (v.classroom ||
    levelsOfWorld(world)
      .filter((l) => l.difficulty !== 'hard')
      .every((l) => v.completed.has(l.id)));

/** First available level the child should play next, or null if everything is done. */
export function nextRecommended(v: UnlockView): Level | null {
  return (
    LEVELS.find(
      (l) => !v.completed.has(l.id) && levelStatus(l, v) === 'available' && l.difficulty !== 'hard',
    ) ?? null
  );
}

export const isFreeCanvasUnlocked = (v: UnlockView): boolean => v.classroom || v.completed.has('w4l9');
