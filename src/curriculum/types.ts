import type { Program, WorldSpec } from '../engine';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type LevelType = 'build' | 'debug' | 'predict' | 'optimize' | 'draw';
export type Concept =
  'sequence' | 'loops' | 'conditionals' | 'drawing' | 'functions' | 'variables' | 'debugging' | 'nesting';
export const CONCEPTS: readonly Concept[] = [
  'sequence',
  'loops',
  'conditionals',
  'drawing',
  'functions',
  'variables',
  'debugging',
  'nesting',
];

/** Keys of blocks that can appear in a toolbox (also used by the block library). */
export const BLOCK_KEYS = [
  'forward',
  'forwardN',
  'left',
  'right',
  'collect',
  'repeat',
  'untilNest',
  'if',
  'ifElse',
  'fd',
  'turn',
  'color',
  'penUp',
  'penDown',
  'def',
  'defP',
  'call',
  'callP',
  'set',
  'change',
  'varGet',
  'paramGet',
] as const;
export type BlockKey = (typeof BLOCK_KEYS)[number];

export type PredictOption =
  | { kind: 'cell'; x: number; y: number }
  | { kind: 'number'; n: number }
  | { kind: 'shape'; program: string }
  | { kind: 'program'; program: string };

export interface PredictDef {
  /** Program shown to the child (as blocks or as text code). */
  program: string;
  show: 'blocks' | 'js' | 'python';
  ask: 'where' | 'count' | 'shape' | 'program';
  options: PredictOption[];
  answer: number;
}

/** Raw (JSON-like) level definition: this is what level authors write. */
export interface LevelDef {
  id: string;
  world: number;
  index: number;
  difficulty: Difficulty;
  type: LevelType;
  concepts: Concept[];
  spec: WorldSpec;
  toolbox: BlockKey[];
  startProgram?: string;
  /** Blocks of the start program cannot be deleted (only edited). */
  lockedBlocks?: boolean;
  blockBudget?: number;
  optimalBlocks: number;
  referenceSolution: string;
  /** Seeds the curriculum test uses for random-map levels. */
  seeds?: number[];
  predict?: PredictDef;
  /** Side-by-side text code view while playing (world 6). */
  codeView?: 'js' | 'python';
}

export type HintRef = { key: string } | { ghost: true };

export interface Level extends Omit<LevelDef, 'startProgram' | 'referenceSolution'> {
  startProgram?: Program;
  referenceSolution: Program;
  /** Deterministic reward fish id. */
  reward: string;
  hints: [HintRef, HintRef, HintRef];
  /** Zero-based position in the whole curriculum (0..53). */
  order: number;
}

export type QuizQuestion =
  | { kind: 'predict'; spec: WorldSpec; predict: PredictDef }
  | { kind: 'mcq'; answer: number; options: number };

export interface QuizDef {
  world: number;
  questions: QuizQuestion[];
}

export interface WorldMeta {
  id: number;
  slug: string;
  concepts: Concept[];
  /** CSTA K-12 (2017) standard ids used on the Teacher page. */
  csta: string[];
  minutes: number;
}
