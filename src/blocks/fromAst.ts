import type { Cond, Expr, Program, Stmt } from '../engine/types';

type J = Record<string, unknown>;

function exprJson(e: Expr | undefined, fallback = 1): J {
  if (!e) return { shadow: { type: 'rk_num', fields: { NUM: fallback } } };
  if (e.t === 'num') return { shadow: { type: 'rk_num', fields: { NUM: e.v } } };
  if (e.t === 'var') return { block: { type: 'rk_var_get', fields: { VAR: e.name } } };
  return { block: { type: 'rk_param' } };
}
function condJson(c: Cond): J {
  if (c.k === 'sensor') return { shadow: { type: 'rk_cond_sensor', fields: { SENSOR: c.name } } };
  return { block: { type: 'rk_cond_cmp', fields: { VAR: c.v, OP: c.op, NUM: c.n } } };
}

function stmtJson(s: Stmt): J {
  switch (s.t) {
    case 'forward':
      return { type: 'rk_forward' };
    case 'forwardN':
      return { type: 'rk_forward_n', inputs: { N: exprJson(s.n) } };
    case 'left':
      return { type: 'rk_left' };
    case 'right':
      return { type: 'rk_right' };
    case 'collect':
      return { type: 'rk_collect' };
    case 'repeat':
      return { type: 'rk_repeat', inputs: { N: exprJson(s.n), DO: stackJson(s.body) } };
    case 'untilNest':
      return { type: 'rk_until_nest', inputs: { DO: stackJson(s.body) } };
    case 'if':
      return s.else
        ? {
            type: 'rk_if_else',
            inputs: { COND: condJson(s.cond), DO: stackJson(s.then), ELSE: stackJson(s.else) },
          }
        : { type: 'rk_if', inputs: { COND: condJson(s.cond), DO: stackJson(s.then) } };
    case 'fd':
      return { type: 'rk_fd', inputs: { N: exprJson(s.n) } };
    case 'turn':
      return { type: 'rk_turn', inputs: { N: exprJson(s.n) } };
    case 'color':
      return { type: 'rk_color', fields: { COLOR: s.c } };
    case 'pen':
      return { type: s.down ? 'rk_pen_down' : 'rk_pen_up' };
    case 'def':
      return {
        type: s.param ? 'rk_def_p' : 'rk_def',
        fields: { NAME: s.name },
        inputs: { STACK: stackJson(s.body) },
      };
    case 'call':
      return s.arg
        ? { type: 'rk_call_p', fields: { NAME: s.name }, inputs: { ARG: exprJson(s.arg) } }
        : { type: 'rk_call', fields: { NAME: s.name } };
    case 'set':
      return { type: 'rk_set_var', fields: { VAR: s.v }, inputs: { VALUE: exprJson(s.e, 0) } };
    case 'change':
      return { type: 'rk_change_var', fields: { VAR: s.v }, inputs: { VALUE: exprJson(s.e) } };
  }
}

/** Nested `{ block: ... next: ... }` chain for a statement list. */
function stackJson(list: Stmt[]): J {
  if (list.length === 0) return {};
  const chainFrom = (i: number): J => ({
    ...stmtJson(list[i]),
    ...(i + 1 < list.length ? { next: { block: chainFrom(i + 1) } } : {}),
  });
  return { block: chainFrom(0) };
}

/** Blockly serialization state for a program: definitions on the left, the main stack beside them. */
export function programToState(program: Program, opts: { locked?: boolean } = {}): J {
  const defs = program.filter((s) => s.t === 'def');
  const main = program.filter((s) => s.t !== 'def');
  const blocks: J[] = [];
  let y = 24;
  for (const d of defs) {
    blocks.push({ ...stmtJson(d), x: 24, y, deletable: !opts.locked, movable: true });
    y += 150;
  }
  if (main.length) {
    const first = (stackJson(main) as { block?: J }).block!;
    blocks.push({ ...first, x: defs.length ? 330 : 24, y: 24, ...(opts.locked ? { deletable: false } : {}) });
  }
  return { blocks: { languageVersion: 0, blocks } };
}
