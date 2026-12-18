import type * as BlocklyNS from 'blockly/core';
import type {
  BubbleColor,
  Cond,
  CmpOp,
  Expr,
  FnName,
  Program,
  SensorName,
  Stmt,
  VarName,
} from '../engine/types';

type Block = BlocklyNS.Block;

function expr(block: Block | null | undefined): Expr {
  if (!block) return { t: 'num', v: 0 };
  switch (block.type) {
    case 'rk_var_get':
      return { t: 'var', name: block.getFieldValue('VAR') as VarName };
    case 'rk_param':
      return { t: 'param' };
    default:
      return { t: 'num', v: Number(block.getFieldValue('NUM')) || 0 };
  }
}

function cond(block: Block | null | undefined): Cond {
  if (!block) return { k: 'cmp', v: 'count', op: '<', n: 0 }; // always false
  if (block.type === 'rk_cond_cmp') {
    return {
      k: 'cmp',
      v: block.getFieldValue('VAR') as VarName,
      op: block.getFieldValue('OP') as CmpOp,
      n: Number(block.getFieldValue('NUM')) || 0,
    };
  }
  return { k: 'sensor', name: block.getFieldValue('SENSOR') as SensorName };
}

function chain(first: Block | null | undefined): Stmt[] {
  const out: Stmt[] = [];
  for (let b = first ?? null; b; b = b.getNextBlock()) {
    const s = stmt(b);
    if (s) out.push(s);
  }
  return out;
}

function stmt(b: Block): Stmt | null {
  const id = b.id;
  const input = (n: string) => b.getInputTargetBlock(n);
  switch (b.type) {
    case 'rk_forward':
      return { t: 'forward', b: id };
    case 'rk_forward_n':
      return { t: 'forwardN', n: expr(input('N')), b: id };
    case 'rk_left':
      return { t: 'left', b: id };
    case 'rk_right':
      return { t: 'right', b: id };
    case 'rk_collect':
      return { t: 'collect', b: id };
    case 'rk_repeat':
      return { t: 'repeat', n: expr(input('N')), body: chain(input('DO')), b: id };
    case 'rk_until_nest':
      return { t: 'untilNest', body: chain(input('DO')), b: id };
    case 'rk_if':
      return { t: 'if', cond: cond(input('COND')), then: chain(input('DO')), b: id };
    case 'rk_if_else':
      return {
        t: 'if',
        cond: cond(input('COND')),
        then: chain(input('DO')),
        else: chain(input('ELSE')),
        b: id,
      };
    case 'rk_fd':
      return { t: 'fd', n: expr(input('N')), b: id };
    case 'rk_turn':
      return { t: 'turn', n: expr(input('N')), b: id };
    case 'rk_color':
      return { t: 'color', c: b.getFieldValue('COLOR') as BubbleColor, b: id };
    case 'rk_pen_up':
      return { t: 'pen', down: false, b: id };
    case 'rk_pen_down':
      return { t: 'pen', down: true, b: id };
    case 'rk_def':
      return { t: 'def', name: b.getFieldValue('NAME') as FnName, body: chain(input('STACK')), b: id };
    case 'rk_def_p':
      return {
        t: 'def',
        name: b.getFieldValue('NAME') as FnName,
        param: true,
        body: chain(input('STACK')),
        b: id,
      };
    case 'rk_call':
      return { t: 'call', name: b.getFieldValue('NAME') as FnName, b: id };
    case 'rk_call_p':
      return { t: 'call', name: b.getFieldValue('NAME') as FnName, arg: expr(input('ARG')), b: id };
    case 'rk_set_var':
      return { t: 'set', v: b.getFieldValue('VAR') as VarName, e: expr(input('VALUE')), b: id };
    case 'rk_change_var':
      return { t: 'change', v: b.getFieldValue('VAR') as VarName, e: expr(input('VALUE')), b: id };
    default:
      return null;
  }
}

/** Converts all top-level block stacks (top to bottom, then left to right) to a Program AST. */
export function workspaceToProgram(ws: BlocklyNS.Workspace): Program {
  return ws
    .getTopBlocks(true)
    .filter((b) => !b.isShadow() && stmtTypes.has(b.type))
    .flatMap((b) => chain(b));
}
const stmtTypes = new Set([
  'rk_forward',
  'rk_forward_n',
  'rk_left',
  'rk_right',
  'rk_collect',
  'rk_repeat',
  'rk_until_nest',
  'rk_if',
  'rk_if_else',
  'rk_fd',
  'rk_turn',
  'rk_color',
  'rk_pen_up',
  'rk_pen_down',
  'rk_def',
  'rk_def_p',
  'rk_call',
  'rk_call_p',
  'rk_set_var',
  'rk_change_var',
]);
