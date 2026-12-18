import type { BubbleColor, Cond, CmpOp, Expr, FnName, Program, SensorName, Stmt, VarName } from './types';
import { BUBBLE_COLORS, FN_NAMES, SENSOR_NAMES, VAR_NAMES } from './types';

/**
 * Tiny text DSL used to author reference solutions and start programs in level data.
 *
 *   F  FN <e>  L  R  C                      grid commands
 *   fd <e>  turn <e>  color <c>  pen up|down  canvas commands
 *   rep <e> { ... }   until { ... }   if <cond> { ... } [else { ... }]
 *   def A [p] { ... }   call A [<e>]   set <v> <e>   add <v> <e>
 *   <e> := 12 | $count | @p        <cond> := pathAhead | count<3 | ...
 */
export function parseProgram(src: string): Program {
  const tokens = src.replace(/\{/g, ' { ').replace(/\}/g, ' } ').split(/\s+/).filter(Boolean);
  let i = 0;

  const fail = (msg: string): never => {
    throw new Error(`DSL: ${msg} (token ${i}: "${tokens[i] ?? '<end>'}") in "${src}"`);
  };
  const next = (): string => tokens[i++] ?? fail('unexpected end');

  const expr = (): Expr => {
    const tk = next();
    if (tk === '@p') return { t: 'param' };
    if (tk.startsWith('$')) {
      const name = tk.slice(1) as VarName;
      if (!VAR_NAMES.includes(name)) fail(`unknown variable ${tk}`);
      return { t: 'var', name };
    }
    const v = Number(tk);
    if (Number.isNaN(v)) fail(`bad number ${tk}`);
    return { t: 'num', v };
  };

  const cond = (): Cond => {
    const tk = next();
    const m = /^(\w+)(==|<=|>=|<|>)(-?\d+)$/.exec(tk);
    if (m) {
      const v = m[1] as VarName;
      if (!VAR_NAMES.includes(v)) fail(`unknown variable ${v}`);
      return { k: 'cmp', v, op: m[2] as CmpOp, n: Number(m[3]) };
    }
    if (!SENSOR_NAMES.includes(tk as SensorName)) fail(`unknown sensor ${tk}`);
    return { k: 'sensor', name: tk as SensorName };
  };

  const block = (): Stmt[] => {
    if (next() !== '{') fail('expected {');
    const out: Stmt[] = [];
    while (tokens[i] !== '}') {
      if (i >= tokens.length) fail('missing }');
      out.push(stmt());
    }
    i++;
    return out;
  };

  const stmt = (): Stmt => {
    const tk = next();
    switch (tk) {
      case 'F':
        return { t: 'forward' };
      case 'FN':
        return { t: 'forwardN', n: expr() };
      case 'L':
        return { t: 'left' };
      case 'R':
        return { t: 'right' };
      case 'C':
        return { t: 'collect' };
      case 'fd':
        return { t: 'fd', n: expr() };
      case 'turn':
        return { t: 'turn', n: expr() };
      case 'color': {
        const c = next() as BubbleColor;
        if (!BUBBLE_COLORS.includes(c)) fail(`unknown color ${c}`);
        return { t: 'color', c };
      }
      case 'pen': {
        const d = next();
        if (d !== 'up' && d !== 'down') fail('pen up|down');
        return { t: 'pen', down: d === 'down' };
      }
      case 'rep': {
        const n = expr();
        return { t: 'repeat', n, body: block() };
      }
      case 'until':
        return { t: 'untilNest', body: block() };
      case 'if': {
        const c = cond();
        const then = block();
        if (tokens[i] === 'else') {
          i++;
          return { t: 'if', cond: c, then, else: block() };
        }
        return { t: 'if', cond: c, then };
      }
      case 'def': {
        const name = next() as FnName;
        if (!FN_NAMES.includes(name)) fail(`unknown function ${name}`);
        let param = false;
        if (tokens[i] === 'p') {
          i++;
          param = true;
        }
        return param ? { t: 'def', name, param, body: block() } : { t: 'def', name, body: block() };
      }
      case 'call': {
        const name = next() as FnName;
        if (!FN_NAMES.includes(name)) fail(`unknown function ${name}`);
        if (tokens[i] !== undefined && tokens[i] !== '}' && /^(@p|\$|-?\d)/.test(tokens[i])) {
          return { t: 'call', name, arg: expr() };
        }
        return { t: 'call', name };
      }
      case 'set':
      case 'add': {
        const v = next().replace(/^\$/, '') as VarName;
        if (!VAR_NAMES.includes(v)) fail(`unknown variable ${v}`);
        return { t: tk === 'set' ? 'set' : 'change', v, e: expr() };
      }
      default:
        return fail(`unknown command ${tk}`);
    }
  };

  const out: Program = [];
  while (i < tokens.length) out.push(stmt());
  return out;
}
