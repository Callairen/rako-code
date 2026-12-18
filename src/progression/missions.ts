import { LEVEL_BY_ID } from '../curriculum';
import type { Concept, Level, LevelType } from '../curriculum/types';
import type { DailyState, MissionState } from './types';

export type MissionKind = 'levels' | 'concept' | 'type' | 'threeStars' | 'noHint' | 'hard' | 'quiz';
export interface MissionDef {
  id: string;
  kind: MissionKind;
  target: number;
  concept?: Concept;
  levelType?: LevelType;
}

export const MISSION_POOL: MissionDef[] = [
  { id: 'levels2', kind: 'levels', target: 2 },
  { id: 'levels3', kind: 'levels', target: 3 },
  { id: 'loops2', kind: 'concept', concept: 'loops', target: 2 },
  { id: 'cond1', kind: 'concept', concept: 'conditionals', target: 1 },
  { id: 'draw1', kind: 'concept', concept: 'drawing', target: 1 },
  { id: 'fn1', kind: 'concept', concept: 'functions', target: 1 },
  { id: 'seq2', kind: 'concept', concept: 'sequence', target: 2 },
  { id: 'debug1', kind: 'type', levelType: 'debug', target: 1 },
  { id: 'stars3', kind: 'threeStars', target: 1 },
  { id: 'nohint2', kind: 'noHint', target: 2 },
  { id: 'hard1', kind: 'hard', target: 1 },
  { id: 'quiz1', kind: 'quiz', target: 1 },
];
export const MISSION_BY_ID: Record<string, MissionDef> = Object.fromEntries(
  MISSION_POOL.map((m) => [m.id, m]),
);
export const MISSION_XP = 10;
export const MISSION_SHELLS = 5;

/** Stable 32-bit string hash (FNV-1a). */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Three distinct missions, chosen deterministically from the date and profile id. */
export function pickDailyMissions(day: string, profileId: string): MissionState[] {
  let seed = hashString(`${day}|${profileId}`);
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pool = [...MISSION_POOL];
  const out: MissionState[] = [];
  while (out.length < 3) {
    const [m] = pool.splice(Math.floor(rand() * pool.length), 1);
    out.push({ id: m.id, target: m.target, progress: 0, done: false });
  }
  return out;
}

export const freshDaily = (day: string, profileId: string): DailyState => ({
  day,
  completed: 0,
  goalMet: false,
  seconds: 0,
  missions: pickDailyMissions(day, profileId),
});

export interface MissionEvent {
  kind: 'level' | 'quiz';
  level?: Level;
  stars?: number;
  clean?: boolean;
}

/** Advances missions; returns the ids that were just completed. */
export function advanceMissions(daily: DailyState, ev: MissionEvent): string[] {
  const finished: string[] = [];
  for (const m of daily.missions) {
    if (m.done) continue;
    const def = MISSION_BY_ID[m.id];
    if (!def) continue;
    let hit = false;
    if (ev.kind === 'quiz') hit = def.kind === 'quiz';
    else if (ev.level) {
      const l = ev.level;
      hit =
        def.kind === 'levels' ||
        (def.kind === 'concept' && !!def.concept && l.concepts.includes(def.concept)) ||
        (def.kind === 'type' && l.type === def.levelType) ||
        (def.kind === 'threeStars' && ev.stars === 3) ||
        (def.kind === 'noHint' && !!ev.clean) ||
        (def.kind === 'hard' && l.difficulty === 'hard');
    }
    if (!hit) continue;
    m.progress = Math.min(m.target, m.progress + 1);
    if (m.progress >= m.target) {
      m.done = true;
      finished.push(m.id);
    }
  }
  return finished;
}

export const levelOf = (id: string): Level | undefined => LEVEL_BY_ID[id];
