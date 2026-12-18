import type { BlockKey, Concept, Difficulty, LevelDef, LevelType, PredictDef } from '../types';
import type { CanvasSpec, Dir, GridSpec } from '../../engine/types';

export const grid = (rows: string[], dir: Dir = 'E', extra: Partial<GridSpec> = {}): GridSpec => ({
  mode: 'grid',
  rows,
  dir,
  ...extra,
});

export const canvas = (target: string, matchColor = false): CanvasSpec => ({
  mode: 'canvas',
  start: { x: 200, y: 300, heading: 0 },
  target,
  ...(matchColor ? { matchColor } : {}),
});

const difficultyOf = (index: number): Difficulty => (index <= 3 ? 'easy' : index <= 6 ? 'medium' : 'hard');

interface Input {
  world: number;
  index: number;
  type: LevelType;
  concepts: Concept[];
  spec: GridSpec | CanvasSpec;
  toolbox: BlockKey[];
  solution: string;
  optimal: number;
  budget?: number;
  start?: string;
  locked?: boolean;
  seeds?: number[];
  predict?: PredictDef;
  codeView?: 'js' | 'python';
}

export function level(i: Input): LevelDef {
  return {
    id: `w${i.world}l${i.index}`,
    world: i.world,
    index: i.index,
    difficulty: difficultyOf(i.index),
    type: i.type,
    concepts: i.concepts,
    spec: i.spec,
    toolbox: i.toolbox,
    ...(i.start !== undefined ? { startProgram: i.start } : {}),
    ...(i.locked ? { lockedBlocks: true } : {}),
    ...(i.budget !== undefined ? { blockBudget: i.budget } : {}),
    optimalBlocks: i.optimal,
    referenceSolution: i.solution,
    ...(i.seeds ? { seeds: i.seeds } : {}),
    ...(i.predict ? { predict: i.predict } : {}),
    ...(i.codeView ? { codeView: i.codeView } : {}),
  };
}

export const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
