import type { Cond, Expr, Program, Stmt } from './types';

/** Generates display-only JavaScript / Python from the Program AST. Never executed by the app. */

const LOOP_VARS = ['i', 'j', 'k', 'm', 'n'];
const SENSOR_JS: Record<string, string> = {
  pathAhead: 'pathAhead()',
  noPathAhead: '!pathAhead()',
  pathLeft: 'pathLeft()',
  pathRight: 'pathRight()',
  fishHere: 'fishHere()',
  glowFishHere: 'glowFishHere()',
};
const SENSOR_PY: Record<string, string> = {
  pathAhead: 'path_ahead()',
  noPathAhead: 'not path_ahead()',
  pathLeft: 'path_left()',
  pathRight: 'path_right()',
  fishHere: 'fish_here()',
  glowFishHere: 'glow_fish_here()',
};
const PY_FN: Record<string, string> = { A: 'fn_a', B: 'fn_b', C: 'fn_c' };
const JS_FN: Record<string, string> = { A: 'fnA', B: 'fnB', C: 'fnC' };

const expr = (e: Expr | undefined): string =>
  !e ? '1' : e.t === 'num' ? String(e.v) : e.t === 'var' ? e.name : 'p';

function cond(c: Cond, py: boolean): string {
  if (c.k === 'sensor') return (py ? SENSOR_PY : SENSOR_JS)[c.name];
  return `${c.v} ${c.op} ${c.n}`;
}

export function toJavaScript(program: Program): string {
  const lines: string[] = [];
  const emit = (list: Stmt[], ind: string, depth: number) => {
    for (const s of list) {
      switch (s.t) {
        case 'forward':
          lines.push(`${ind}forward();`);
          break;
        case 'forwardN':
          lines.push(`${ind}forward(${expr(s.n)});`);
          break;
        case 'left':
          lines.push(`${ind}turnLeft();`);
          break;
        case 'right':
          lines.push(`${ind}turnRight();`);
          break;
        case 'collect':
          lines.push(`${ind}collectFish();`);
          break;
        case 'fd':
          lines.push(`${ind}fd(${expr(s.n)});`);
          break;
        case 'turn':
          lines.push(`${ind}turn(${expr(s.n)});`);
          break;
        case 'color':
          lines.push(`${ind}setColor('${s.c}');`);
          break;
        case 'pen':
          lines.push(`${ind}${s.down ? 'penDown' : 'penUp'}();`);
          break;
        case 'repeat': {
          const v = LOOP_VARS[depth % LOOP_VARS.length];
          lines.push(`${ind}for (let ${v} = 0; ${v} < ${expr(s.n)}; ${v}++) {`);
          emit(s.body, ind + '  ', depth + 1);
          lines.push(`${ind}}`);
          break;
        }
        case 'untilNest':
          lines.push(`${ind}while (!atNest()) {`);
          emit(s.body, ind + '  ', depth + 1);
          lines.push(`${ind}}`);
          break;
        case 'if':
          lines.push(`${ind}if (${cond(s.cond, false)}) {`);
          emit(s.then, ind + '  ', depth);
          if (s.else) {
            lines.push(`${ind}} else {`);
            emit(s.else, ind + '  ', depth);
          }
          lines.push(`${ind}}`);
          break;
        case 'def':
          lines.push(`${ind}function ${JS_FN[s.name]}(${s.param ? 'p' : ''}) {`);
          emit(s.body, ind + '  ', depth);
          lines.push(`${ind}}`);
          break;
        case 'call':
          lines.push(`${ind}${JS_FN[s.name]}(${s.arg ? expr(s.arg) : ''});`);
          break;
        case 'set':
          lines.push(`${ind}${s.v} = ${expr(s.e)};`);
          break;
        case 'change':
          lines.push(`${ind}${s.v} += ${expr(s.e)};`);
          break;
      }
    }
  };
  emit(program, '', 0);
  return lines.join('\n');
}

export function toPython(program: Program): string {
  const lines: string[] = [];
  const emit = (list: Stmt[], ind: string, depth: number) => {
    if (list.length === 0) {
      lines.push(`${ind}pass`);
      return;
    }
    for (const s of list) {
      switch (s.t) {
        case 'forward':
          lines.push(`${ind}forward()`);
          break;
        case 'forwardN':
          lines.push(`${ind}forward(${expr(s.n)})`);
          break;
        case 'left':
          lines.push(`${ind}turn_left()`);
          break;
        case 'right':
          lines.push(`${ind}turn_right()`);
          break;
        case 'collect':
          lines.push(`${ind}collect_fish()`);
          break;
        case 'fd':
          lines.push(`${ind}fd(${expr(s.n)})`);
          break;
        case 'turn':
          lines.push(`${ind}turn(${expr(s.n)})`);
          break;
        case 'color':
          lines.push(`${ind}set_color("${s.c}")`);
          break;
        case 'pen':
          lines.push(`${ind}${s.down ? 'pen_down' : 'pen_up'}()`);
          break;
        case 'repeat': {
          const v = LOOP_VARS[depth % LOOP_VARS.length];
          lines.push(`${ind}for ${v} in range(${expr(s.n)}):`);
          emit(s.body, ind + '    ', depth + 1);
          break;
        }
        case 'untilNest':
          lines.push(`${ind}while not at_nest():`);
          emit(s.body, ind + '    ', depth + 1);
          break;
        case 'if':
          lines.push(`${ind}if ${cond(s.cond, true)}:`);
          emit(s.then, ind + '    ', depth);
          if (s.else) {
            lines.push(`${ind}else:`);
            emit(s.else, ind + '    ', depth);
          }
          break;
        case 'def':
          lines.push(`${ind}def ${PY_FN[s.name]}(${s.param ? 'p' : ''}):`);
          emit(s.body, ind + '    ', depth);
          break;
        case 'call':
          lines.push(`${ind}${PY_FN[s.name]}(${s.arg ? expr(s.arg) : ''})`);
          break;
        case 'set':
          lines.push(`${ind}${s.v} = ${expr(s.e)}`);
          break;
        case 'change':
          lines.push(`${ind}${s.v} += ${expr(s.e)}`);
          break;
      }
    }
  };
  emit(program, '', 0);
  return lines.join('\n');
}
