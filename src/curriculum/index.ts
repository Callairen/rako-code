import { parseProgram } from '../engine';
import { fishForOrder } from './fish';
import { levelSchema, quizSchema } from './schema';
import { QUIZZES } from './quizzes';
import { world1 } from './levels/w1';
import { world2 } from './levels/w2';
import { world3 } from './levels/w3';
import { world4 } from './levels/w4';
import { world5 } from './levels/w5';
import { world6 } from './levels/w6';
import type { Level, LevelDef, QuizDef, WorldMeta } from './types';

export * from './types';
export * from './fish';
export { levelSchema, quizSchema } from './schema';

export const WORLDS: WorldMeta[] = [
  { id: 1, slug: 'shallows', concepts: ['sequence'], csta: ['1A-AP-10', '1A-AP-08'], minutes: 90 },
  { id: 2, slug: 'coral', concepts: ['loops'], csta: ['1A-AP-10', '1B-AP-10'], minutes: 90 },
  { id: 3, slug: 'kelp', concepts: ['conditionals'], csta: ['1B-AP-08', '1B-AP-10'], minutes: 100 },
  { id: 4, slug: 'bubbles', concepts: ['drawing', 'nesting'], csta: ['1B-AP-10', '1B-AP-11'], minutes: 100 },
  { id: 5, slug: 'deep', concepts: ['functions', 'variables'], csta: ['1B-AP-09', '1B-AP-11'], minutes: 110 },
  { id: 6, slug: 'trench', concepts: ['debugging'], csta: ['1B-AP-15', '1B-AP-12'], minutes: 120 },
];

export const RAW_LEVELS: LevelDef[] = [...world1, ...world2, ...world3, ...world4, ...world5, ...world6];

const VALIDATE = import.meta.env.MODE !== 'production';

function build(def: LevelDef, order: number): Level {
  // Schema validation runs in dev and tests (the curriculum suite); production ships pre-validated data.
  const parsed = VALIDATE ? (levelSchema.parse(def) as unknown as LevelDef) : def;
  return {
    ...parsed,
    startProgram: parsed.startProgram !== undefined ? parseProgram(parsed.startProgram) : undefined,
    referenceSolution: parseProgram(parsed.referenceSolution),
    reward: fishForOrder(order).id,
    hints: [{ key: `level.${def.id}.hint` }, { key: `world.${def.world}.hint2` }, { ghost: true }],
    order,
  };
}

export const LEVELS: Level[] = RAW_LEVELS.map((d, i) => build(d, i));
export const LEVEL_BY_ID: Record<string, Level> = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
export const levelsOfWorld = (world: number): Level[] => LEVELS.filter((l) => l.world === world);
export const quizOfWorld = (world: number): QuizDef =>
  (VALIDATE
    ? quizSchema.parse(QUIZZES.find((q) => q.world === world))
    : QUIZZES.find((q) => q.world === world)) as unknown as QuizDef;
export { QUIZZES };

export const QUIZ_PASS_SCORE = 4;
export const FREE_CANVAS_ID = 'freecanvas';

export function nextLevelId(id: string): string | null {
  const l = LEVEL_BY_ID[id];
  if (!l) return null;
  return LEVELS[l.order + 1]?.id ?? null;
}
