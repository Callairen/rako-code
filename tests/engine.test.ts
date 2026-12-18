import { describe, expect, it } from 'vitest';
import {
  countBlocks,
  parseProgram,
  runDsl,
  runProgram,
  toJavaScript,
  toPython,
  type CanvasSpec,
  type GridSpec,
} from '../src/engine';

const grid = (rows: string[], extra: Partial<GridSpec> = {}) => ({
  spec: { mode: 'grid', rows, dir: 'E', ...extra } as GridSpec,
});
const canvas = (target: string, matchColor = false) => ({
  spec: { mode: 'canvas', start: { x: 200, y: 300, heading: 0 }, target, matchColor } as CanvasSpec,
});

describe('grid engine', () => {
  const corridor = grid(['S..N']);
  it('moves to the nest', () => {
    const r = runDsl(corridor, 'F F F');
    expect(r.outcome).toBe('success');
    expect(r.final).toMatchObject({ x: 3, y: 0 });
    expect(r.stats.moves).toBe(3);
  });
  it('turns left/right relative to Rako', () => {
    const r = runDsl(grid(['S.', '#N']), 'F R F');
    expect(r.outcome).toBe('success');
    expect(r.final.dir).toBe('S');
    expect(runDsl(grid(['.N', 'S.'], { dir: 'N' }), 'F R F').outcome).toBe('success');
    expect(runDsl(grid(['N.', 'S.'], { dir: 'N' }), 'F L').final.dir).toBe('W');
  });
  it('fails on obstacles and reports the action number', () => {
    const r = runDsl(grid(['S#N']), 'F F');
    expect(r.outcome).toBe('fail');
    expect(r.failReason).toBe('hit_obstacle');
    expect(r.failStep).toBe(1);
    expect(r.trace.at(-1)).toMatchObject({ t: 'bump', reason: 'hit_obstacle' });
  });
  it('fails when leaving the map', () => {
    const r = runDsl(corridor, 'F F F F');
    expect(r.failReason).toBe('fell_off');
  });
  it('reports goal_not_reached and fish_left', () => {
    expect(runDsl(corridor, 'F').failReason).toBe('goal_not_reached');
    expect(runDsl(grid(['SFFN']), 'F F F').failReason).toBe('fish_left');
    expect(runDsl(grid(['SFFN']), 'F C F C F').outcome).toBe('success');
  });
  it('supports sensors, nested loops and until-nest', () => {
    const r = runDsl(grid(['S.F.N']), 'until { if fishHere { C } F }');
    expect(r.outcome).toBe('success');
    expect(r.stats.fishCollected).toBe(1);
    const nested = runDsl(grid(['S.....N']), 'rep 3 { rep 2 { F } }');
    expect(nested.outcome).toBe('success');
    expect(nested.stats.maxLoop).toBe(3);
  });
  it('uses if/else and path sensors', () => {
    const maze = grid(['S.#', '#.N'], { dir: 'E' });
    const r = runDsl(maze, 'F R F L F');
    expect(r.outcome).toBe('success');
    const prog = 'until { if pathAhead { F } else { R } }';
    expect(runDsl(grid(['S.N']), prog).outcome).toBe('success');
  });
  it('supports functions with parameters and variables', () => {
    const r = runDsl(grid(['S....N']), 'def A p { FN @p } call A 5');
    expect(r.outcome).toBe('success');
    expect(runDsl(grid(['S..N']), 'set count 3 FN $count').outcome).toBe('success');
    expect(runDsl(grid(['S..N']), 'rep 3 { add count 1 } if count==3 { FN $count }').outcome).toBe('success');
  });
  it('protects against infinite loops', () => {
    const r = runDsl(corridor, 'until { R }');
    expect(r.failReason).toBe('step_limit');
    expect(r.stats.steps).toBeGreaterThan(2000);
    expect(runDsl(corridor, 'rep 99999 { L }', { stepLimit: 50 }).failReason).toBe('step_limit');
  });
  it('limits recursion depth', () => {
    expect(runDsl(corridor, 'def A { call A } call A').failReason).toBe('step_limit');
    expect(runDsl(corridor, 'call B').failReason).toBe('missing_function');
  });
  it('rejects empty programs', () => {
    expect(runProgram(corridor, []).failReason).toBe('empty_program');
  });
  it('randomises fish per seed deterministically', () => {
    const lvl = grid(['S.....N'], { randomFish: { count: 2, on: 'route' } });
    const a = runDsl(lvl, 'until { if fishHere { C } F }', { seed: 3 });
    const b = runDsl(lvl, 'until { if fishHere { C } F }', { seed: 3 });
    expect(a.trace).toEqual(b.trace);
    expect(a.outcome).toBe('success');
    expect(a.stats.fishCollected).toBe(2);
  });
  it('only counts glow fish when the goal asks for it', () => {
    const lvl = grid(['SGFN'], { goalFish: 'glow' });
    expect(runDsl(lvl, 'F C F F').outcome).toBe('success');
    expect(runDsl(lvl, 'F C F C F').failReason).toBe('wrong_fish');
  });
});

describe('canvas engine', () => {
  it('draws and matches by segments with tolerance', () => {
    const lvl = canvas('rep 4 { fd 100 turn 90 }');
    expect(runDsl(lvl, 'fd 100 turn 90 fd 100 turn 90 fd 100 turn 90 fd 100 turn 90').outcome).toBe(
      'success',
    );
    expect(runDsl(lvl, 'rep 4 { fd 102 turn 90 }').outcome).toBe('success');
    expect(runDsl(lvl, 'rep 4 { fd 130 turn 90 }').failReason).toBe('drawing_mismatch');
    expect(runDsl(lvl, 'rep 3 { fd 100 turn 90 }').failReason).toBe('drawing_mismatch');
  });
  it('ignores pen-up movement and respects colour when asked', () => {
    const lvl = canvas('fd 50', true);
    expect(runDsl(lvl, 'pen up fd 20 pen down fd 50').outcome).toBe('fail');
    expect(runDsl(canvas('fd 50'), 'pen up fd 20 fd -20 pen down fd 50').outcome).toBe('success');
    expect(runDsl(lvl, 'color coral fd 50').outcome).toBe('fail');
    expect(runDsl(canvas('color coral fd 50', true), 'color coral fd 50').outcome).toBe('success');
  });
  it('supports variables for spirals', () => {
    const lvl = canvas('set size 10 rep 6 { fd $size turn 90 add size 10 }');
    expect(runDsl(lvl, 'set size 10 rep 6 { fd $size turn 90 add size 10 }').outcome).toBe('success');
  });
});

describe('block counting and DSL', () => {
  it('counts blocks without literal numbers', () => {
    expect(countBlocks(parseProgram('F F R'))).toBe(3);
    expect(countBlocks(parseProgram('rep 4 { F R }'))).toBe(3);
    expect(countBlocks(parseProgram('def A p { FN @p } call A 3'))).toBe(4);
    expect(countBlocks(parseProgram('set size 5 fd $size'))).toBe(3);
    expect(countBlocks(parseProgram('if count==2 { L }'))).toBe(3);
    expect(countBlocks(parseProgram('if fishHere { C }'))).toBe(2);
  });
  it('rejects bad DSL', () => {
    expect(() => parseProgram('jump')).toThrow();
    expect(() => parseProgram('rep 3 { F')).toThrow();
  });
});

describe('code generators', () => {
  const src = 'rep 4 { F if pathAhead { L } else { R } } def A p { fd @p }';
  const ast = parseProgram(src);
  it('produces JavaScript', () => {
    expect(toJavaScript(ast)).toMatchInlineSnapshot(`
      "for (let i = 0; i < 4; i++) {
        forward();
        if (pathAhead()) {
          turnLeft();
        } else {
          turnRight();
        }
      }
      function fnA(p) {
        fd(p);
      }"
    `);
  });
  it('produces Python', () => {
    expect(toPython(ast)).toMatchInlineSnapshot(`
      "for i in range(4):
          forward()
          if path_ahead():
              turn_left()
          else:
              turn_right()
      def fn_a(p):
          fd(p)"
    `);
  });
  it('JavaScript output is behaviourally equivalent to the AST', () => {
    const prog = 'set size 20 rep 5 { fd $size turn 72 add size 5 }';
    const ast2 = parseProgram(prog);
    const calls: string[] = [];
    const api = {
      fd: (n: number) => calls.push(`fd ${n}`),
      turn: (n: number) => calls.push(`turn ${n}`),
    };
    const js = toJavaScript(ast2);
    // test-only evaluation of the generated display code
    new Function('fd', 'turn', `let size = 0;${js}`)(api.fd, api.turn);
    const r = runProgram(canvas(''), ast2);
    const drawn = r.trace.filter((t) => t.t === 'draw_segment').length;
    expect(calls.filter((c) => c.startsWith('fd')).length).toBe(drawn);
    expect(calls[0]).toBe('fd 20');
    expect(calls.at(-2)).toBe('fd 40');
  });
});
