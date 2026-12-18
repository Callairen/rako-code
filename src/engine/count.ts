import type { Expr, Program, Stmt } from './types';

const exprBlocks = (e: Expr | undefined): number => (e && e.t !== 'num' ? 1 : 0);

/** Number of visible blocks. Literal numbers are shadow blocks and are not counted. */
export function countBlocks(program: Program): number {
  let n = 0;
  const walk = (list: Stmt[]) => {
    for (const s of list) {
      n += 1;
      switch (s.t) {
        case 'forwardN':
        case 'fd':
        case 'turn':
        case 'repeat':
          n += exprBlocks(s.n);
          break;
        case 'if':
          // a comparison is a real block; a sensor condition is a pre-filled shadow block
          n += s.cond.k === 'cmp' ? 1 : 0;
          break;
        case 'set':
        case 'change':
          n += exprBlocks(s.e);
          break;
        case 'call':
          n += exprBlocks(s.arg);
          break;
        default:
          break;
      }
      if ('body' in s) walk(s.body);
      if (s.t === 'if') {
        walk(s.then);
        if (s.else) walk(s.else);
      }
    }
  };
  walk(program);
  return n;
}

/** Set of statement types used by a program (for toolbox checks). */
export function usedBlockTypes(program: Program): Set<string> {
  const used = new Set<string>();
  const exprType = (e: Expr | undefined) => {
    if (e?.t === 'var') used.add('varGet');
    if (e?.t === 'param') used.add('paramGet');
  };
  const walk = (list: Stmt[]) => {
    for (const s of list) {
      if (s.t === 'if') used.add(s.else ? 'ifElse' : 'if');
      else if (s.t === 'def') used.add(s.param ? 'defP' : 'def');
      else if (s.t === 'call') used.add(s.arg ? 'callP' : 'call');
      else if (s.t === 'pen') used.add(s.down ? 'penDown' : 'penUp');
      else used.add(s.t);
      if ('n' in s) exprType(s.n);
      if ('e' in s) exprType(s.e);
      if (s.t === 'call') exprType(s.arg);
      if ('body' in s) walk(s.body);
      if (s.t === 'if') {
        walk(s.then);
        if (s.else) walk(s.else);
      }
    }
  };
  walk(program);
  return used;
}
