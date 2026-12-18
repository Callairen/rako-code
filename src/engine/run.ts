import { countBlocks } from './count';
import { parseProgram } from './dsl';
import type {
  CanvasSpec,
  Cond,
  Dir,
  Expr,
  FailReason,
  FnName,
  GridSpec,
  Program,
  RunnableLevel,
  RunOptions,
  RunResult,
  RunStats,
  Segment,
  Stmt,
  TraceEvent,
  VarName,
  BubbleColor,
} from './types';
import {
  buildGrid,
  cellKey,
  DELTA,
  drawingsMatch,
  isPath,
  turnLeft,
  turnRight,
  type GridWorld,
} from './world';

export const DEFAULT_STEP_LIMIT = 2000;
const MAX_CALL_DEPTH = 40;

class Halt extends Error {
  constructor(
    readonly reason: FailReason,
    readonly atAction: number,
  ) {
    super(reason);
  }
}

interface Frame {
  param: number;
}

/**
 * Runs a program against a level and returns the outcome and a replayable trace.
 * Never uses eval; loops are bounded by `stepLimit` (default 2000).
 */
export function runProgram(level: RunnableLevel, program: Program, options: RunOptions = {}): RunResult {
  const seed = options.seed ?? 1;
  const stepLimit = options.stepLimit ?? DEFAULT_STEP_LIMIT;
  const trace: TraceEvent[] = [];
  const segments: Segment[] = [];
  const stats: RunStats = {
    blocks: countBlocks(program),
    steps: 0,
    maxLoop: 0,
    moves: 0,
    fishCollected: 0,
    fishTotal: 0,
  };
  const vars: Record<VarName, number> = { count: 0, size: 0, step: 0 };
  const fns = new Map<FnName, Extract<Stmt, { t: 'def' }>>();
  let actions = 0;
  let wrongFish = false;

  const grid: GridWorld | null = level.spec.mode === 'grid' ? buildGrid(level.spec as GridSpec, seed) : null;
  const canvasSpec = level.spec.mode === 'canvas' ? (level.spec as CanvasSpec) : null;
  const pos = grid
    ? { x: grid.start.x, y: grid.start.y, dir: grid.dir as Dir, heading: 0 }
    : { x: canvasSpec!.start.x, y: canvasSpec!.start.y, dir: 'N' as Dir, heading: canvasSpec!.start.heading };
  let pen = true;
  let color: BubbleColor = 'sky';
  if (grid) {
    stats.fishTotal = [...grid.fish.values()].filter((k) => grid.goalFish === 'all' || k === 'G').length;
  }

  const tick = () => {
    stats.steps++;
    if (stats.steps > stepLimit) throw new Halt('step_limit', actions);
  };
  const evalExpr = (e: Expr | undefined, frame: Frame): number => {
    if (!e) return 1;
    if (e.t === 'num') return e.v;
    if (e.t === 'var') return vars[e.name];
    return frame.param;
  };
  const evalCond = (c: Cond): boolean => {
    if (c.k === 'cmp') {
      const v = vars[c.v];
      return c.op === '=='
        ? v === c.n
        : c.op === '<'
          ? v < c.n
          : c.op === '>'
            ? v > c.n
            : c.op === '<='
              ? v <= c.n
              : v >= c.n;
    }
    if (!grid) return false;
    const [dx, dy] = DELTA[pos.dir];
    const ahead = isPath(grid, pos.x + dx, pos.y + dy);
    switch (c.name) {
      case 'pathAhead':
        return ahead;
      case 'noPathAhead':
        return !ahead;
      case 'pathLeft': {
        const [lx, ly] = DELTA[turnLeft(pos.dir)];
        return isPath(grid, pos.x + lx, pos.y + ly);
      }
      case 'pathRight': {
        const [rx, ry] = DELTA[turnRight(pos.dir)];
        return isPath(grid, pos.x + rx, pos.y + ry);
      }
      case 'fishHere':
        return grid.fish.has(cellKey(pos.x, pos.y));
      case 'glowFishHere':
        return grid.fish.get(cellKey(pos.x, pos.y)) === 'G';
    }
  };
  const atNest = () => !!grid && pos.x === grid.nest.x && pos.y === grid.nest.y;

  const stepForward = (times: number) => {
    for (let i = 0; i < times; i++) {
      actions++;
      stats.steps++;
      if (stats.steps > stepLimit) throw new Halt('step_limit', actions);
      const [dx, dy] = DELTA[pos.dir];
      const nx = pos.x + dx;
      const ny = pos.y + dy;
      if (nx < 0 || ny < 0 || nx >= grid!.w || ny >= grid!.h) {
        trace.push({ t: 'bump', x: pos.x, y: pos.y, dir: pos.dir, reason: 'fell_off' });
        throw new Halt('fell_off', actions);
      }
      if (grid!.walls[ny][nx]) {
        trace.push({ t: 'bump', x: pos.x, y: pos.y, dir: pos.dir, reason: 'hit_obstacle' });
        throw new Halt('hit_obstacle', actions);
      }
      pos.x = nx;
      pos.y = ny;
      stats.moves++;
      trace.push({ t: 'move', x: nx, y: ny, dir: pos.dir });
    }
  };

  const drawForward = (len: number) => {
    actions++;
    const rad = (pos.heading * Math.PI) / 180;
    const x2 = pos.x + Math.sin(rad) * len;
    const y2 = pos.y - Math.cos(rad) * len;
    trace.push({ t: 'draw_segment', x1: pos.x, y1: pos.y, x2, y2, color, pen, heading: pos.heading });
    if (pen && len !== 0) segments.push({ x1: pos.x, y1: pos.y, x2, y2, color });
    pos.x = x2;
    pos.y = y2;
    stats.moves++;
  };

  const exec = (list: Stmt[], frame: Frame, depth: number): void => {
    for (const s of list) {
      tick();
      if (s.b) trace.push({ t: 'highlight', b: s.b });
      switch (s.t) {
        case 'forward':
          if (grid) stepForward(1);
          break;
        case 'forwardN':
          if (grid) stepForward(Math.max(0, Math.floor(evalExpr(s.n, frame))));
          break;
        case 'left':
          actions++;
          pos.dir = turnLeft(pos.dir);
          trace.push({ t: 'turn', dir: pos.dir });
          break;
        case 'right':
          actions++;
          pos.dir = turnRight(pos.dir);
          trace.push({ t: 'turn', dir: pos.dir });
          break;
        case 'collect': {
          if (!grid) break;
          const k = cellKey(pos.x, pos.y);
          const kind = grid.fish.get(k);
          if (kind) {
            actions++;
            if (grid.goalFish === 'glow' && kind !== 'G') {
              wrongFish = true;
              trace.push({ t: 'say', key: 'run.wrongFish' });
              throw new Halt('wrong_fish', actions);
            }
            grid.fish.delete(k);
            stats.fishCollected++;
            trace.push({ t: 'collect', x: pos.x, y: pos.y, glow: kind === 'G' });
          } else {
            trace.push({ t: 'say', key: 'run.noFish' });
          }
          break;
        }
        case 'repeat': {
          const n = Math.max(0, Math.floor(evalExpr(s.n, frame)));
          stats.maxLoop = Math.max(stats.maxLoop, n);
          for (let i = 0; i < n; i++) {
            tick();
            exec(s.body, frame, depth);
          }
          break;
        }
        case 'untilNest': {
          let n = 0;
          while (!atNest()) {
            tick();
            exec(s.body, frame, depth);
            n++;
          }
          stats.maxLoop = Math.max(stats.maxLoop, n);
          break;
        }
        case 'if':
          if (evalCond(s.cond)) exec(s.then, frame, depth);
          else if (s.else) exec(s.else, frame, depth);
          break;
        case 'fd':
          if (!grid) drawForward(evalExpr(s.n, frame));
          break;
        case 'turn':
          if (!grid) {
            actions++;
            pos.heading = (((pos.heading + evalExpr(s.n, frame)) % 360) + 360) % 360;
            trace.push({ t: 'turn', heading: pos.heading });
          }
          break;
        case 'color':
          color = s.c;
          break;
        case 'pen':
          pen = s.down;
          break;
        case 'def':
          break; // hoisted
        case 'call': {
          const fn = fns.get(s.name);
          if (!fn) throw new Halt('missing_function', actions);
          if (depth >= MAX_CALL_DEPTH) throw new Halt('step_limit', actions);
          exec(fn.body, { param: fn.param ? evalExpr(s.arg, frame) : 0 }, depth + 1);
          break;
        }
        case 'set':
          vars[s.v] = evalExpr(s.e, frame);
          break;
        case 'change':
          vars[s.v] += evalExpr(s.e, frame);
          break;
      }
    }
  };

  const hoist = (list: Stmt[]) => {
    for (const s of list) if (s.t === 'def') fns.set(s.name, s);
  };

  let failReason: FailReason | undefined;
  let failStep: number | undefined;
  try {
    hoist(program);
    const runnable = program.filter((s) => s.t !== 'def');
    if (runnable.length === 0 && program.length === 0) throw new Halt('empty_program', 0);
    exec(program, { param: 0 }, 0);
    if (grid) {
      const remaining = [...grid.fish.values()].filter((k) => grid.goalFish === 'all' || k === 'G').length;
      if (!atNest()) failReason = 'goal_not_reached';
      else if (remaining > 0) failReason = 'fish_left';
    } else if (canvasSpec && canvasSpec.target !== '') {
      const target = runProgram(
        { spec: { ...canvasSpec, target: '' } as CanvasSpec },
        parseProgram(canvasSpec.target),
      ).segments;
      if (!drawingsMatch(segments, target, 6, canvasSpec.matchColor)) failReason = 'drawing_mismatch';
    }
  } catch (e) {
    if (e instanceof Halt) {
      failReason = e.reason;
      failStep = e.atAction;
    } else throw e;
  }
  if (wrongFish) failReason = 'wrong_fish';
  if (failReason && failStep === undefined) failStep = actions;

  return {
    outcome: failReason ? 'fail' : 'success',
    failReason,
    failStep,
    trace,
    stats,
    seed,
    final: grid ? { x: pos.x, y: pos.y, dir: pos.dir } : { x: pos.x, y: pos.y, heading: pos.heading },
    segments,
  };
}

/** Convenience: run a DSL program string. */
export const runDsl = (level: RunnableLevel, src: string, options?: RunOptions) =>
  runProgram(level, parseProgram(src), options);
