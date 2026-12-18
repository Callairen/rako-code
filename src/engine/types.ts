/** Program AST and engine result types. The engine is pure: no DOM, no eval. */

export type VarName = 'count' | 'size' | 'step';
export const VAR_NAMES: readonly VarName[] = ['count', 'size', 'step'];
export type FnName = 'A' | 'B' | 'C';
export const FN_NAMES: readonly FnName[] = ['A', 'B', 'C'];
export type SensorName = 'pathAhead' | 'noPathAhead' | 'pathLeft' | 'pathRight' | 'fishHere' | 'glowFishHere';
export const SENSOR_NAMES: readonly SensorName[] = [
  'pathAhead',
  'noPathAhead',
  'pathLeft',
  'pathRight',
  'fishHere',
  'glowFishHere',
];
export type CmpOp = '==' | '<' | '>' | '<=' | '>=';
export const BUBBLE_COLORS = ['sky', 'coral', 'sun', 'mint', 'berry'] as const;
export type BubbleColor = (typeof BUBBLE_COLORS)[number];

export type Cond = { k: 'sensor'; name: SensorName } | { k: 'cmp'; v: VarName; op: CmpOp; n: number };
export type Expr = { t: 'num'; v: number } | { t: 'var'; name: VarName } | { t: 'param' };

interface Base {
  /** Blockly block id, used for highlighting while running. */
  b?: string;
}
export type Stmt = Base &
  (
    | { t: 'forward' }
    | { t: 'forwardN'; n: Expr }
    | { t: 'left' }
    | { t: 'right' }
    | { t: 'collect' }
    | { t: 'repeat'; n: Expr; body: Stmt[] }
    | { t: 'untilNest'; body: Stmt[] }
    | { t: 'if'; cond: Cond; then: Stmt[]; else?: Stmt[] }
    | { t: 'fd'; n: Expr }
    | { t: 'turn'; n: Expr }
    | { t: 'color'; c: BubbleColor }
    | { t: 'pen'; down: boolean }
    | { t: 'def'; name: FnName; param?: boolean; body: Stmt[] }
    | { t: 'call'; name: FnName; arg?: Expr }
    | { t: 'set'; v: VarName; e: Expr }
    | { t: 'change'; v: VarName; e: Expr }
  );
export type Program = Stmt[];
export type StmtType = Stmt['t'];

export type Dir = 'N' | 'E' | 'S' | 'W';

/** Grid world ("Laguna"): '#' coral, '.' water path, 'S' start, 'N' nest, 'F' fish, 'G' glowing fish. */
export interface GridSpec {
  mode: 'grid';
  rows: string[];
  dir: Dir;
  /** Scatter extra fish with the run seed so the program has to be general. */
  randomFish?: { count: number; on: 'route' | 'path'; kind?: 'F' | 'G' };
  /** Only glowing fish count (and plain fish must be left alone). */
  goalFish?: 'all' | 'glow';
  /** Dark maze: the stage hides cells that are not next to Rako. */
  dark?: boolean;
}
export interface CanvasSpec {
  mode: 'canvas';
  start: { x: number; y: number; heading: number };
  /** Hidden DSL program whose drawing must be reproduced. */
  target: string;
  matchColor?: boolean;
}
export type WorldSpec = GridSpec | CanvasSpec;

/** Minimal level view the engine needs. Engine does not know the curriculum. */
export interface RunnableLevel {
  spec: WorldSpec;
}

export interface RunOptions {
  seed?: number;
  stepLimit?: number;
}

export type FailReason =
  | 'hit_obstacle'
  | 'fell_off'
  | 'goal_not_reached'
  | 'fish_left'
  | 'wrong_fish'
  | 'drawing_mismatch'
  | 'step_limit'
  | 'missing_function'
  | 'empty_program';

export type TraceEvent =
  | { t: 'highlight'; b: string }
  | { t: 'move'; x: number; y: number; dir: Dir }
  | { t: 'turn'; dir?: Dir; heading?: number }
  | { t: 'collect'; x: number; y: number; glow: boolean }
  | {
      t: 'draw_segment';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: BubbleColor;
      pen: boolean;
      heading: number;
    }
  | { t: 'bump'; x: number; y: number; dir: Dir; reason: 'hit_obstacle' | 'fell_off' }
  | { t: 'say'; key: string; params?: Record<string, string | number> };

export interface RunStats {
  blocks: number;
  steps: number;
  maxLoop: number;
  moves: number;
  fishCollected: number;
  fishTotal: number;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: BubbleColor;
}

export interface RunResult {
  outcome: 'success' | 'fail';
  failReason?: FailReason;
  /** 1-based number of the action (move/turn/draw) at which the run failed. */
  failStep?: number;
  trace: TraceEvent[];
  stats: RunStats;
  seed: number;
  final: { x: number; y: number; dir?: Dir; heading?: number };
  segments: Segment[];
}
